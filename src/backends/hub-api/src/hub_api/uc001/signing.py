"""Bind a browser-held analysis to its original evidence and OCR uncertainty."""

import asyncio
import hashlib
import hmac
import logging
import os
import re
import secrets
from collections.abc import AsyncIterator
from contextlib import asynccontextmanager
from functools import cache

from azure.core.exceptions import AzureError, ResourceNotFoundError
from azure.identity.aio import DefaultAzureCredential
from azure.keyvault.keys.aio import KeyClient
from azure.keyvault.keys.crypto import SignatureAlgorithm
from azure.keyvault.keys.crypto.aio import CryptographyClient
from pydantic import Field

from .checklist import Snapshot

_KEY_NAME = "uc-001-snapshot"
_ALGORITHM = SignatureAlgorithm.ps256


class SigningError(Exception):
    """The configured signing service is unavailable."""


class SignedSnapshot(Snapshot):
    proof: str = Field(pattern=r"^([0-9a-f]{64}|[0-9a-f]{32}\.[0-9a-f]{512})$")


def _digest(snapshot: Snapshot) -> bytes:
    return hashlib.sha256(snapshot.model_dump_json(exclude={"proof"}).encode()).digest()


@cache
def _local_key() -> bytes:
    return secrets.token_bytes(32)


@asynccontextmanager
async def _key(
    version: str | None = None,
) -> AsyncIterator[tuple[str, CryptographyClient]]:
    binding = re.fullmatch(
        rf"(https://kv-hub-([a-z0-9]{{13}})\.vault\.azure\.net)(?::443)?/keys/{_KEY_NAME}",
        os.getenv("UC001_SNAPSHOT_KEY_URI", ""),
    )
    if (
        not binding
        or os.getenv("CONTAINER_APP_NAME") != f"ca-hub-{binding[2]}"
        or os.getenv("AZURE_TOKEN_CREDENTIALS") != "ManagedIdentityCredential"
        or not os.getenv("AZURE_CLIENT_ID")
    ):
        raise SigningError("SIGNING_CONFIGURATION_INVALID")
    vault_url = binding[1]
    logging.getLogger("azure").setLevel(logging.CRITICAL)
    try:
        async with (
            asyncio.timeout(10),
            DefaultAzureCredential(require_envvar=True) as identity,
            KeyClient(vault_url, identity, retry_total=1) as vault,
        ):
            # Resolve once: a rotation between lookup and sign must not change the key.
            key = await vault.get_key(_KEY_NAME, version=version)
            actual = key.properties.version
            if (
                not actual
                or not re.fullmatch("[0-9a-f]{32}", actual)
                or key.id
                not in (
                    f"{vault_url}/keys/{_KEY_NAME}/{actual}",
                    f"{vault_url}:443/keys/{_KEY_NAME}/{actual}",
                )
                or (version is not None and actual != version)
                or not key.properties.enabled
            ):
                raise SigningError("SIGNING_UNAVAILABLE")
            async with CryptographyClient(key, identity, retry_total=1) as crypto:
                yield actual, crypto
    except ResourceNotFoundError:
        if version is not None:
            raise
        raise SigningError("SIGNING_UNAVAILABLE") from None
    except (AzureError, TimeoutError, ValueError, OSError):
        raise SigningError("SIGNING_UNAVAILABLE") from None


async def seal(snapshot: Snapshot) -> SignedSnapshot:
    digest = _digest(snapshot)
    if os.getenv("CONTAINER_APP_NAME"):
        async with _key() as (version, crypto):
            result = await crypto.sign(_ALGORITHM, digest)
            proof = f"{version}.{result.signature.hex()}"
            return SignedSnapshot(**snapshot.model_dump(), proof=proof)
    proof = hmac.digest(_local_key(), digest, "sha256").hex()
    return SignedSnapshot(**snapshot.model_dump(), proof=proof)


async def authentic(snapshot: SignedSnapshot) -> bool:
    digest = _digest(snapshot)
    if not os.getenv("CONTAINER_APP_NAME"):
        local = hmac.digest(_local_key(), digest, "sha256").hex()
        return hmac.compare_digest(snapshot.proof, local)
    version, _, signature = snapshot.proof.partition(".")
    if not signature:
        return False
    try:
        async with _key(version) as (_, crypto):
            result = await crypto.verify(_ALGORITHM, digest, bytes.fromhex(signature))
            return result.is_valid
    except ResourceNotFoundError:
        return False
