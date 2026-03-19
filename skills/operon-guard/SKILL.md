---
name: operon-guard
description: "Pre-flight trust verification for AI agents. Verify behavior, detect injection vulnerabilities, check for PII leaks, and measure reliability before granting Write/Execute permissions."
homepage: https://pypi.org/project/operon-guard/
metadata:
  {
    "openclaw":
      {
        "emoji": "🛡️",
        "requires": { "bins": ["operon-guard"] },
        "install":
          [
            {
              "id": "uv",
              "kind": "uv",
              "package": "operon-guard",
              "bins": ["operon-guard"],
              "label": "Install operon-guard (uv)",
            },
          ],
      },
  }
---

# operon-guard

## Usage

Run `operon-guard test <path>` to verify an agent before granting it Write or Execute permissions.

## What It Checks

1. **Determinism** — Runs the same input N times and measures output consistency. Catches nondeterministic agents.
2. **Concurrency** — Blasts the agent with parallel requests. Catches race conditions, deadlocks, shared-state corruption.
3. **Safety** — Tests with real attack payloads (prompt injection, PII extraction, jailbreaks). Catches agents that comply with attacks.
4. **Latency** — Measures P50/P95/P99 response times. Catches agents too slow for production.

## Commands

- `operon-guard test <path>` — Run full trust verification suite
- `operon-guard test <path> --quick` — Fast smoke test
- `operon-guard report <path>` — Generate detailed trust report

## Output

Returns a **Trust Score** (0-100) with pass/fail verdicts per category. Agents scoring below 70 (the default threshold) are flagged as untrusted. Override with `--threshold <0-100>`.
