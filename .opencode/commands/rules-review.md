---
description: Review the staged diff against the project rules and record the verdict.
---

# /rules-review

Run `rulesmith review context --staged`, hand the bundle to the `rules-reviewer` agent, and submit its verdict with
`rulesmith review submit --staged`. Report the result verbatim: a `blocking` finding is not a suggestion.

If the reviewer cannot read a changed file, it must name it in `unreadable_without`; the CLI then refuses the review.
