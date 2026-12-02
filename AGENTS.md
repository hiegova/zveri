<!-- BEGIN:nextjs-agent-rules -->
# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` before writing any code. Heed deprecation notices.
<!-- END:nextjs-agent-rules -->

# Instructions for coding agents

Long-lived development rules, repository-local rules, and quality gates are defined in
`.specify/memory/constitution.md`. This document is the canonical source of these rules for all Spec Kit
workflows and coding agents.

Before planning, implementation, or review, an agent MUST read the Constitution and follow its
current version.

This file contains only operational instructions for coding agents and does not duplicate the
Constitution's rules. If an agent instruction conflicts with the Constitution, the Constitution takes
precedence.

## Browser usage

- Use `orca-cli` instead of the system browser.
- Use MCP to access Jira and Notion.
