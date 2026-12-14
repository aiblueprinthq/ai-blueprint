---
name: fix
description: Write a current-feature.md spec for an ad-hoc bug fix or small unplanned change, then stop before implementation. Use for /fix, confirmed bugs, or small changes that do not belong in the build plan.
disable-model-invocation: true
---

# fix - document an ad-hoc fix, then build it like anything else

**Context reuse:** Reuse any required file already loaded in project instructions or the current session. Read it again only if absent, changed, or exact current bytes or line references are needed.

**First action:** Before project inspection, preflight, or any other tool call,
publish `running` to `blueprint/.state/run.json` when `blueprint/.state/`
exists. From the project root, run the first helper that exists,
`node .agents/skills/blueprint-doctor/scripts/run-state.mjs` or
`node .claude/skills/blueprint-doctor/scripts/run-state.mjs`, with `start --command
<skill> --summary "<truthful summary>" --boundary
<read-only|reviewed|local-only>`. Use `update` at milestones, with `--status
blocked --resume <command>` for a blocker, and `finish --status ready|completed`
at the end; `--help` lists every option and `blueprint/workflow.md` has the full
activity contract. A missing or failing helper is a warning, not a blocker.

Where this sits in the workflow:

    /fix  ->  /implement  ->  /complete  ->  back to your features
    (spec     (build it,      (log to blueprint/history/fixes/
     the fix)  reviewed)       + merge)

A fix is a bug or small change that isn't a planned build-plan feature. It runs
through the same loop as a feature (build with review gates, iterate, then merge);
it just starts here instead of `/feature`, and is logged separately.

## Input

A description of the bug or change, for example `/fix "password reset email never
sends"`. If the user just reported the problem in chat, use that.

The input may also be a finding ID from `blueprint/context/findings.md`, alone
or with a description, for example `/fix F-03`. Pull the problem statement from
that ledger entry. Use this form only between work items, when
`current-feature.md` is the reset stub: this skill overwrites that file, so
while a spec is active, repair its findings through `/implement` instead.
Never replace another worker's active spec. Parallel work uses one clone or Git
worktree per work item, with a separate branch in each checkout.

## Step 1 - write the fix spec

Read the requirements source before writing the spec. It is the user's own PRD
or spec, and a fix must not undo wording, limits, or formats the user already
set.

- `blueprint/project-plan.md` names the source on its
  `**Requirements source:** <path>` line, relative to the project root. Search
  the plan for that line only.
- No such line, an empty value, or `none` means there is no requirements
  source. Continue without one.
- A named file that is missing or unreadable stops this skill. Report the path
  and write no spec.
- Under 20,000 bytes, read the named source whole. At or above that, read its
  heading list first, then every section that covers the behavior this fix
  touches and every section that names no single feature. When unsure whether
  a section applies, read it.
- Also read `blueprint/context/decisions.md` whole when it exists, whether or
  not a source is named. It holds the user's recorded answers. The bracketed
  build-plan items that start a line are a hint, not a filter.
- The requirements source outranks the overview, and a recorded decision
  outranks older source text.

Pull context from `blueprint/context/project-overview.md` and `blueprint/context/coding-standards.md`,
then write a short spec to `blueprint/context/current-feature.md` (this file holds whatever
is being built now, feature or fix). Its first heading must be exactly
`# Fix: <title>`, and it must retain the `**Type:** Fix` contract below. Keep it
lighter than a feature spec:

- **Title** - the bug or change in a few words.
- **Type:** Fix  (so `/complete` logs it to `blueprint/history/fixes/`, not `blueprint/history/features/`).
- **Status:** not started - `/implement` updates this durable workflow state as
  work and verification progress.
- **Branch:** the full fix branch from the configured prefix plus the fix title
  in lowercase kebab-case.
- **Fixes:** `<finding id>` - only when the fix targets a ledger finding. The
  stamp makes the repair traceable: `/implement` marks that finding `fixed`
  when the repairing step lands, and `/audit` re-reviews it before it closes.
- **The problem** - what's wrong or what needs to change, and where.
- **Requirements** - every requirements-source line and recorded decision the
  fix must keep or restore, copied word for word, with literal values such as
  text, labels, routes, status codes, limits, and formats unchanged. Omit it
  when nothing applies. Each copied line is covered by a "done when" that uses
  the same literal values.
- **The fix** - the root-cause repair, and anything it must not break. Do not add
  an abstraction, dependency, service, configuration surface, compatibility
  layer, or security mechanism unless the defect is in that layer or an
  established repository requirement needs it now. Adding a missing
  authorization, ownership, validation, escaping, or redaction check is a
  root-cause repair, not new machinery.
- **Build steps** - usually one small step; split only if the diff would be too
  big to read. Each ends with an observable "done when".
- **Verify** - how to confirm it's fixed (what to click or test).

Then stop. Tell the user to review the fix spec, then run `/implement` to build it.

## Record the user's answers

When the user answers a product question or states a product decision in
chat, write each answer to `blueprint/context/decisions.md` before doing
anything else with it. An answer kept only in this spec or this
conversation never reaches a later feature.

- One line per answer, in the user's wording, starting with every build-plan
  item the answer touches in brackets, such as
  `- [3, 5] A tag is 1 to 30 characters.` Check the build plan when tagging.
  Use `[all]` when the answer applies project-wide or when unsure.
- Record every answer, including ones outside this fix. Replace an earlier
  decision that the new answer supersedes instead of adding a second line.
- Create the file with a `# Decisions` heading when it is missing. Never edit
  the requirements source; it is the user's document.
- Do not stop for approval. List what was recorded in the reply. When an
  answer changes behavior a completed feature already shipped beyond this fix,
  say so in the same reply and name a separate `/fix` for it.

Then copy the answers that apply to this fix into the spec's Requirements.

## Rules

- A fix is not a build-plan item; don't add it to `build-plan.md`.
- Removing a completed feature is a fix. Keep its original feature archive. The
  plans stay user-owned: to build it again later, the user unchecks its item; if
  it is abandoned, they edit the plans and rerun `/overview`.
- Keep it small. If it's really a new feature, use `/feature` and the build plan
  instead.
- Same conventions as everything else (`blueprint/context/coding-standards.md`).

## Formatting

Format the output to match the project's conventions in
`blueprint/context/ai-interaction.md`: concise, scannable markdown, with lists for
enumerations and tables for matrices rather than dense paragraphs.
