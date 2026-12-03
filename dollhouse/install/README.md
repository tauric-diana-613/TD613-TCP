# 𝌋‌⟐ Dollhouse offline installer

Download **[TD613-Dollhouse-Installer.zip](TD613-Dollhouse-Installer.zip)** and its **[SHA-256 checksum](TD613-Dollhouse-Installer.zip.sha256)**. The **[activation prompt](HANDOFF-ACTIVATION.md)** is also inside the ZIP. Attach the actual binary to the receiving session or put it in that session’s workspace. Downloading from this repository is one delivery option. A recipient with the verified ZIP can install and run it without GitHub access.

## First run

Check the downloaded file against the originating checksum before running Python. Use `sha256sum TD613-Dollhouse-Installer.zip` on Linux, `shasum -a 256 TD613-Dollhouse-Installer.zip` on macOS, or `Get-FileHash TD613-Dollhouse-Installer.zip -Algorithm SHA256` in PowerShell. For a renamed ZIP, hash the received filename and compare the 64 hexadecimal characters to the trusted digest. The whole-ZIP checksum is generated after packaging. Embedding it would change the ZIP bytes.

Inside the archive, `SHA256SUMS` lists the payload hashes, including the nested estate and skill ZIPs. The installer verifies the payload, checksum list and manifest together on every run. For an independent payload check after verifying the outer ZIP, extract to a scratch directory and run `sha256sum -c SHA256SUMS` from the extracted archive root. Record the outer and inner results separately.

```sh
python3 TD613-Dollhouse-Installer.zip verify
python3 TD613-Dollhouse-Installer.zip verify --smoke --receipts ./dollhouse-smoke
python3 TD613-Dollhouse-Installer.zip profiles
```

Use `py -3` on Windows if the Python launcher is available. Archive verification, extraction and installation use Python 3. Native execution requires Node.js 22.5+ with `node:sqlite`; Node 24 is recommended. No npm install, service credential or network call is needed. Use `python3 … --help` for the command list.

For Antigravity, open the receiving workspace and run:

```sh
python3 /absolute/path/TD613-Dollhouse-Installer.zip plan --host antigravity --into .
python3 /absolute/path/TD613-Dollhouse-Installer.zip install --host antigravity --into .
```

Reopen or refresh that workspace’s skills and custom agents. Invoke each skill independently with a supplied fixture. Inspect the host’s actual agent list and direct a bounded dispatch to the Orchestrator if the host exposes it and the session authorizes it. The local receipt covers file placement. Record discovery and dispatch from the host separately.

`portable` places the offline kit and two guides under `vendor/td613-dollhouse/`. Other profiles add the two skills and, where listed, six host-formatted roles. Existing identical files are reused. Conflicting files are surfaced during planning. Root policy files, existing permissions, Git remotes, and workspace settings are untouched. A repeat install restores missing owned files. For removal, run `uninstall` with the same host and target. It checks the installation record and refuses to remove edited files. For a new installer edition in an existing workspace, use the old ZIP to remove its recorded files before installing the new edition, or use an isolated checkout.

## Host compatibility

These are project layout and import routes checked against documentation. Use the route for the actual surface. Verify discovery and invocation inside that host after installation.

| Host | Route | Role integration |
| --- | --- | --- |
| Google Antigravity App, IDE, CLI | `antigravity`, `.agents/skills/` | Six Markdown custom agents in `.agents/agents/`. [Skills](https://antigravity.google/docs/skills) · [Custom subagents](https://antigravity.google/docs/subagents) |
| Grok Build Agents Window | `grok-agents-window`, `.agents/skills/` | Six roles in `.cursor/agents/`. [Skills](https://docs.grok.com/build/agents-window/skills) · [Subagents](https://docs.grok.com/build/agents-window/subagents) |
| Grok Build Terminal UI | `grok-terminal`, `.grok/skills/` | Six roles in `.grok/agents/`. [Skills](https://docs.grok.com/build/features/skills-plugins-marketplaces) · [Subagents](https://docs.grok.com/build/features/subagents) |
| Codex CLI and Codex project workspaces | `codex`, `.agents/skills/` | Six TOML agents in `.codex/agents/` where custom agents are exposed. [Skills](https://developers.openai.com/codex/skills) · [Subagents](https://developers.openai.com/codex/subagents) |
| Claude Code | `claude-code`, `.claude/skills/` | Six Markdown agents in `.claude/agents/`. [Skills](https://code.claude.com/docs/en/skills) · [Subagents](https://code.claude.com/docs/en/sub-agents) |
| GitHub Copilot CLI, VS Code and repository agents | `github-copilot`, `.github/skills/` | Six `.agent.md` files in `.github/agents/`. Child-agent or custom agent selection varies by surface. [Skills](https://docs.github.com/en/copilot/how-tos/copilot-cli/customize-copilot/add-skills) · [Custom agents](https://docs.github.com/en/copilot/how-tos/copilot-cli/customize-copilot/create-custom-agents-for-cli) |
| Cursor | `cursor`, `.cursor/skills/` | Six Markdown agents in `.cursor/agents/`. [Agent](https://cursor.com/help/ai-features/agent) |
| Gemini CLI | `gemini-cli`, `.gemini/skills/` | Six local Markdown agents in `.gemini/agents/`. [Skills](https://geminicli.com/docs/cli/using-agent-skills/) · [Subagents](https://geminicli.com/docs/core/subagents/) |
| OpenCode | `opencode`, `.opencode/skills/` | Six Markdown subagents in `.opencode/agents/`. [Skills](https://opencode.ai/docs/skills/) · [Agents](https://opencode.ai/docs/agents/) |
| Kiro | `kiro`, `.kiro/skills/` | Six JSON agent profiles in `.kiro/agents/`. [Skills](https://kiro.dev/docs/cli/skills/) · [Custom agents](https://kiro.dev/docs/custom-agents/) |
| Junie | `junie`, `.junie/skills/` | Use the included role contracts with the execution workspace. [Skills](https://junie.jetbrains.com/docs/agent-skills.html) |
| Amp | `amp`, `.agents/skills/` | Use the included role contracts with the execution workspace. [Skills](https://ampcode.com/docs/customize/skills) |
| Roo Code | `roo-code`, `.roo/skills/` | Use the included role contracts. Host-specific mode registration remains separate. [Roo Code docs](https://roocodeinc.github.io/) |
| Cline, Windsurf or Devin Local, Replit Agent, Continue, Pi, Aider and other code hosts | Use `portable`, or `agent-skills` where the current host documents project-level `.agents/skills/`. For any other supported skill location, use the two extracted skill folders with the host’s own importer. | The canonical Node.js engines remain available in a workspace with a terminal. Record actual host discovery and agent capabilities. |
| Claude web | Extract both nested skill ZIPs with `skills`, then upload each through Customize → Skills. | Qualify Node availability and execution in the actual sandbox. [Custom skill upload](https://support.claude.com/en/articles/12512180-use-skills-in-claude) |
| ChatGPT | Use the supported Skills import or skill-creation flow available to the account with both nested skill packages. | Run in a verified Work/Codex workspace or external terminal where Node and Python are available. Record personal skill registration separately from custom agent discovery. [Skills](https://learn.chatgpt.com/docs/build-skills) |
| Grok web, mobile and Bot | Use the account’s Skill Creator where available. Start from the extracted skills and report whether it accepts supporting files and executes them. | Pair instruction-only registration with Grok Build or another terminal workspace. [Grok Skills](https://grok.com/news/grok-skills) |
| Gemini web/Gems, Claude Projects, Microsoft Copilot chat/agent builder, Perplexity Spaces, Meta AI, DeepSeek, Mistral Le Chat, Qwen and other hosted interfaces | Use an available custom-instruction or file import feature for the scoped workflow. Transfer the binary to a connected or local terminal workspace for executable qualification. | Report each actual capability independently. A chat upload or conversation attachment provides no evidence of persistent registration, shell execution or child-agent dispatch. |

```sh
python3 TD613-Dollhouse-Installer.zip skills --into ./skill-imports
python3 TD613-Dollhouse-Installer.zip unpack --into ./dollhouse-offline
python3 TD613-Dollhouse-Installer.zip run design --input /absolute/commission.json
python3 TD613-Dollhouse-Installer.zip run audit --input /absolute/audit.json
node ./dollhouse-offline/estate/scripts/export-dollhouse.mjs --verify ./dollhouse-offline/estate
```

The ZIP carries the full current operational profile, including both native CLIs, the six role definitions, formal and generative engines, the legacy Atlas and FADT runners, Portable AIA, the Pedagogue Design Gate, research cards, the Thinkers Bin and mathematical cradle, commission custody contracts, references and smoke fixtures. The two uploadable skill ZIPs carry their own executable closure. Platform wrappers retain the canonical definitions alongside their adaptations. The selected historical originals remain in [Dollhouse lineage](../lineage/README.md) and the `all` exporter profile. Exact Git-bound evidence requires a genuine checkout containing the cited revisions. Optional `--checkout` uses the installed edition’s commit and tree for that case. Standalone runtime and installation proceed with the carried bytes.

## Install into GitHub or a desktop repository

Open the receiving repository locally, or clone only that repository using an already authorized GitHub connection. Create an isolated integration branch from its current default branch, use `plan` and `install` above, and review the staged files. Preserve the receiving repository’s policies and run its applicable tests. Where publication is authorized, commit the reviewed paths, push the integration branch, and open a PR using the receiving account’s normal GitHub flow. No upstream TD613 connection is involved. The installer itself writes only local files. The handoff describes Hivemind’s additional proposal-bound authorization separately from local work.

## Refresh the distribution

The maintenance job in TD613 Consolidated Validation checks committed Dollhouse source and installer inputs after changes reach `main`. It rebuilds and smoke-tests changed installer content before committing the updated ZIP and checksum. Previous editions remain in Git history. Select the `dollhouse-installer` validation mode for a manual refresh.

```sh
python3 dollhouse/install/build.py --output /absolute/new/TD613-Dollhouse-Installer.zip
```

The builder validates current and native exporter inputs against committed Git. An unsigned platform receipt supplies evidence about local execution and file identity. It conveys no installation authority to a different host, empirical acquisition credit, or production release authority. Human closure is reserved. ⟐
