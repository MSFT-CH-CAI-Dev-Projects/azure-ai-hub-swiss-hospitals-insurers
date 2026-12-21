# 0003: React with TypeScript and Python FastAPI

**Status:** Accepted

**Date:** 2026-12-21

**Related:** [HUB-005](../hub-requirements.md#hub-005-four-languages), [HUB-007](../hub-requirements.md#hub-007-deliberately-designed-ui), [HUB-008](../hub-requirements.md#hub-008-accessibility), [HUB-010](../hub-requirements.md#hub-010-one-hub-with-a-landing-page), all use cases

## Context

The hub needs one frontend that hosts every demo (HUB-010) and a backend that calls Azure AI services. The frontend must look deliberately designed, be accessible, and switch between four languages at runtime. The backend extracts text from documents, calls language models with structured output, and later may train or call classical machine learning models (HUB-014). The product owner asked for a recommendation.

## Options considered

| Option | Advantages | Disadvantages |
| --- | --- | --- |
| React with TypeScript (Vite) and Python with FastAPI | React has the largest choice of accessible component libraries and internationalisation tools. Python has the most complete Azure AI SDKs and samples: Document Intelligence, Foundry, evaluation, and Azure Machine Learning. FastAPI generates an OpenAPI description and validates structured AI output with Pydantic. | Two languages in one repository. |
| TypeScript end to end (React and Node.js) | One language. | The Azure Machine Learning and AI evaluation tooling is weaker in JavaScript, and many Azure AI samples are Python first. |
| .NET (Blazor and ASP.NET Core) | Strong Azure SDKs and one language. | Fewer ready-made design and accessibility components for a premium web look. Machine learning work would still need Python. |
| Python only (Streamlit or similar) | Fastest prototypes. | Hard to make look deliberately designed (HUB-007) and hard to make fully accessible (HUB-008). |

## Decision

The hub frontend is a single-page app in React with TypeScript, built with Vite. The backend is a Python API built with FastAPI. Python is where the Azure AI and machine learning tooling is strongest, and React gives the most freedom for a polished, accessible, multilingual UI.

## Consequences

- Proposed tooling, confirmed in the hub foundation plan: npm, Vitest, ESLint, and Playwright for the frontend; uv, pytest, and ruff for the backend.
- The frontend goes in `src/frontends/hub/` and the backend in `src/backends/hub-api/`. A demo that needs a separate app gets its own folder.
- Once the foundation is built, the Stack line in `.github/copilot-instructions.md` gets the build, run, and test commands.
- Azure SDK usage in Python follows the conventions in `.github/instructions/implementation.instructions.md`, with `DefaultAzureCredential` and no keys.
