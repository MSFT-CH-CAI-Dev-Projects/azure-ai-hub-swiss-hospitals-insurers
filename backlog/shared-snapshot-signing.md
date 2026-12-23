# Shared signing for live analyses

**Revisit:** After the first hub release, especially if interrupted reviews or concurrent presentations become common.

## Idea

Consider a shared signing key in Azure Key Vault so any API instance can verify an unchanged live analysis after a restart or scale-to-zero. This would not save presenter sessions or replace the curated examples.

## Why it could be worth it

Presenters could resume a meeting without waiting for a new analysis or repeating a review. [Phase one](../docs/decisions/0010-single-api-process.md) accepts that interruption instead.

## Open questions

How often are meetings interrupted? Is continuity worth the private networking and hosting changes? How should rotation and retirement affect open reviews?
