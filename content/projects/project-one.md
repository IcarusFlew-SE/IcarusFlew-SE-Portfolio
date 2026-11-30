---
# Placeholder case study. Copy this file per project; the file name becomes the URL (/work/project-one/).
# Required: title, tag, summary, role, period, order, stack. Everything else is optional.

title: "[Project title]"
tag: "TAG" # 2-8 caps, shown on the workspace node, e.g. SYNC, SEARCH
summary: "[One sentence: the problem and the result.]"
role: "[Your role, e.g. Lead engineer, solo]"
period: "[2024]"
order: 1 # position in the list, 1 = first
stack: ["[Tech]", "[Tech]"]

links: [] # e.g. [{ label: Source, href: "https://github.com/..." }]

# The one number that hooks a visitor. Only real numbers; source is never shown.
# highlight:
#   value: "[4 hours]"
#   caption: "[to reconcile 2M transactions]"
#   source: "[Where this number comes from]"

constraints: ["[Constraint, e.g. No downtime window]"]

tradeoffs:
  - choice: "[What you chose]"
    cost: "[What it cost you]"

# metrics:
#   - label: "[What was measured]"
#     value: "[212 -> 38 ms]"
#     source: "[Report, dashboard or commit]"
---

## Problem & Constraints

[What was broken or missing, for whom, and why it mattered. The constraints list above shows as chips.]

## Architecture & Trade-offs

[The design you chose and the options you rejected. Add a diagram: put the file in `public/work/project-one/` and write `![Alt text describing the flow](/work/project-one/architecture.svg)`]

## Interactive Proof

[For now: a screenshot or diagram with one sentence on what it shows. The interactive version comes later.]

## Measured Outcome

[What changed. Real numbers go in `metrics` above; write "not measured" rather than guess.]
