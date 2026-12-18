<div align="center">

<img src="docs/assets/readme-hero.jpg" alt="A modern Swiss hospital in an alpine valley beneath a network of glowing AI connections" width="100%">

# <img src="docs/assets/swiss-flag.svg" alt="Swiss flag" height="32"> Azure AI Demo Hub for Swiss Healthcare 🏥🛡️🤖

**Hands-on demos that show Swiss hospital and health insurer teams how Azure AI could support their everyday work.**

![Azure AI](https://img.shields.io/badge/Azure%20AI-Foundry-0078D4?logo=microsoftazure&logoColor=white)
![Languages](https://img.shields.io/badge/languages-DE%20%7C%20FR%20%7C%20IT%20%7C%20EN-DA291C)
![Data](https://img.shields.io/badge/data-100%25%20synthetic-2E7D32)
![Status](https://img.shields.io/badge/use-demo%20only%2C%20not%20clinical-6E7781)

[Use cases](use-cases/README.md) · [Change requests](changes/README.md) · [Documentation](docs/README.md) · [Workshops](workshops/README.md)

</div>

> [!IMPORTANT]
> All demos use **synthetic data only** and are **not intended for clinical or production use**. AI output is decision support that a qualified person reviews.

Demos show the **hospital** perspective, the **insurer** perspective, or both. Every demo screen shows which perspective is active.

## 🗂️ Repository layout

| Location | What goes there |
| --- | --- |
| 📋 [use-cases/](use-cases/README.md) | One current business and demo specification per use case. |
| 🔄 [changes/](changes/README.md) | Proposed features, changes to existing demos, and new use case requests that need review or implementation. |
| 🗃️ [backlog/](backlog/README.md) | Ideas parked for a much later time. Not planned and not worked on until promoted to a change request or use case. |
| 🖥️ [src/frontends/](src/frontends/README.md) | The hub UI and any independently runnable demo frontends. |
| ⚙️ [src/backends/](src/backends/README.md) | APIs, workflows, and Azure AI integration code. |
| ☁️ [infra/](infra/README.md) | Azure infrastructure as code (Bicep, deployed with `azd`). |
| 🧪 [data/synthetic/](data/synthetic/README.md) | Synthetic fixtures and scenario inputs consumed by demos or tests. |
| 💡 [workshops/](workshops/README.md) | Envisioning sessions: sketches, brainstorms, draft diagrams, and disposable sample data. |
| 📚 [docs/](docs/README.md) | Hub-wide business and technical documentation, including architecture and diagrams. |

## 🔁 How to iterate

```mermaid
flowchart LR
    A["💡 Workshop idea"] --> B["📋 Use case spec"]
    A -. not now .-> F["🗃️ Backlog"]
    F -. promote later .-> B
    B --> D["🛠️ Implement & verify"]
    D --> E["✅ Update spec & docs"]
    E -. later change .-> C["🔄 Change request"]
    C --> D
```

1. **Capture an idea.** Put rough workshop material in [workshops/](workshops/README.md). When an idea is ready to scope, create a spec from the [use case template](use-cases/_template.md) and add it to the [catalog](use-cases/README.md). If an idea is worth keeping but not for now, park it as a short note in the [backlog](backlog/README.md). Nobody works on backlog ideas until they are promoted to a spec or change request.
2. **Describe the change.** Until a use case's implementation has started, edit its spec directly for any change, including new behavior. Once implementation has started, use the [change request template](changes/_template.md) for behavior changes. For example: “For `uc-001`, add a French demo scenario. Keep German as the default. Done when both scenarios run against synthetic inputs.”
3. **Implement and verify.** Link the relevant code, fixtures, and technical docs. Check the request's acceptance criteria against the demo.
4. **Update the baseline.** Once delivered, update the use case spec and relevant docs. Close or mark the request as implemented; it records why the change was made, not how the demo currently works.

Use the same `uc-NNN` ID across specs, changes, and related materials. For shared hub changes that don't belong to one demo, use `hub`. If the project moves to GitHub Issues, use an issue instead of a Markdown request for the same work, not both.

## 🤖 Working with GitHub Copilot

Copilot follows this workflow without being reminded:

- [.github/copilot-instructions.md](.github/copilot-instructions.md) applies to every request.
- [.github/instructions/](.github/instructions/) adds folder-specific rules, such as clinical UI and Bicep conventions, only when Copilot works on matching files.
- [.github/skills/](.github/skills/) guides Copilot through turning workshops into use cases without duplicates, adding a use case, handling change requests, and parking or promoting backlog ideas.

Update these files if the workflow changes.

**Recommended setup:**

- **VS Code:** Accept the recommended extensions when prompted. The Azure MCP extension also installs the [Azure Skills plugin](https://github.com/microsoft/azure-skills), which adds Azure and Foundry skills plus the Azure and Foundry MCP servers. Start the Microsoft Learn and Playwright MCP servers from [.vscode/mcp.json](.vscode/mcp.json) so Copilot can check current Azure documentation and test demos in a browser.
- **Copilot CLI:** Install the Azure Skills plugin with `/plugin marketplace add microsoft/azure-skills` and `/plugin install azure@azure-skills`. Add the Microsoft Learn and Playwright MCP servers with `/mcp add`, using the settings in [.vscode/mcp.json](.vscode/mcp.json).
- **Azure access:** Sign in with `az login` and `azd auth login`. The Azure MCP servers need Node.js 18 or later.

## 🔭 Future idea

Once several use cases are implemented, we may add an explorable 2D or 3D "AI healthcare enterprise of the future". Visitors walk through a hospital or insurer building as its IT officer and meet each use case where it would happen. It's parked in the [backlog](backlog/explorable-ai-enterprise.md).

## 📄 License and security

This project is licensed under the [MIT License](LICENSE). To report a security vulnerability, follow the [security policy](SECURITY.md) instead of opening a public issue.
