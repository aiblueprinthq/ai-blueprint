---
name: feature
description: Turn the next, named, or numbered build-plan feature into a buildable current-feature.md spec with small steps and done-when criteria. Use for /feature, planning a feature, or starting planned work.
disable-model-invocation: true
---

# feature - create the active implementation spec

**Context reuse:** Reuse any required file already loaded in project instructions or the current session. Read it again only if absent, changed, or exact current bytes or line references are needed.

This skill plans one feature and stops before implementation. Its output is
`blueprint/context/current-feature.md`.

## Start

**First action:** Before project inspection, preflight, or any other tool call,
publish the `feature` activity as `running` when `blueprint/.state/` exists.
From the project root, run the first helper that exists,
`node .agents/skills/blueprint-doctor/scripts/run-state.mjs` or
`node .claude/skills/blueprint-doctor/scripts/run-state.mjs`, with `start --command
<skill> --summary "<truthful summary>" --boundary
<read-only|reviewed|local-only>`. Use `update` at milestones, with `--status
blocked --resume <command>` for a blocker, and `finish --status ready|completed`
at the end; `--help` lists every option and `blueprint/workflow.md` has the full
activity contract. A missing or failing helper is a warning, not a blocker.
Combine that write with the first context-gathering tool batch when the adapter
supports it.

Read `blueprint/config.json` only for settings that affect the spec. Invalid
configuration stops mutating work and points to `/blueprint-doctor`.

Confirm that `blueprint/context/current-feature.md` is the empty stub. If it
contains active work, stop and direct the user to resume or complete it. Never
replace another worker's active spec. Parallel work uses one clone or Git
worktree per work item, with a separate branch in each checkout.

Resolve the target from `blueprint/build-plan.md`:

- Use the requested number or name when it matches a checklist item.
- With no argument, use the first unchecked leaf item.
- Read only the matching checklist line, its parent, and nearby text needed to
  understand the hierarchy.
- If a plain list has no checkboxes, treat its first item as unchecked and offer
  to convert the plan after the spec review.
- If the requested item is already checked, stop. It was built. To build it
  again, the user first removes it through `/fix` and unchecks the item.

A `--check` argument requests the spec check for this run and is not part of
the target. State the selected feature in one sentence.

## Build one authoritative feature packet

Gather the smallest packet that can answer what must be built:

1. Search `blueprint/context/project-overview.md` for the feature number, title,
   and distinctive nouns from the target line. Read the matching feature
   passage plus only the usage-model, data-model, stack, UI, security, or
   deployment passages it directly depends on. Do not read the whole overview
   by default.
2. In the same batch as the target lookup, find the requirements source and
   earlier plans lines and read `blueprint/context/decisions.md`. Then read the named source. Both are
   described under Requirements source below.
3. Inspect the repository once, starting from paths named by those passages.
   Follow only relevant imports, callers, tests, schemas, and configuration.
   Batch related searches and reads when supported.
4. Use the Commands section already loaded from `AGENTS.md`. Read it from disk
   only when it is absent or changed. Read only applicable sections of
   `blueprint/context/coding-standards.md`.
5. Run the declared Verify command once when it exists. Record only observed
   results. Do not start a dev server.

Finish context gathering in at most four tool rounds after this skill starts:
target, overview matches, and requirements source; one batched repository
inspection; applicable standards only if needed; and Verify. Reading a named
requirements source may add one round, or two when it is 20,000 bytes or
larger. Never skip the source to save a round. Combine or
skip rounds when possible. Do
not inspect other skill directories, `ai-interaction.md`, findings, review records,
or templates during normal planned-feature work. The only history exception is
this skill's `reference/build-history.md` and the selected feature's archive metadata
needed to freeze its build attempt below; batch this with the target lookup,
without loading unrelated history. Do not create
scratch code or run implementation probes while writing a spec. Put a check in the
relevant build step when a repository detail cannot be confirmed from existing
evidence.

### Requirements source

The requirements source is the user's own PRD or spec. It holds exact product
detail, and the spec copies from it word for word, because each paraphrase
between the user's document and the build loses literal text the build must
match.

- `blueprint/project-plan.md` names the source on its
  `**Requirements source:** <path>` line, relative to the project root. Search
  the plan for that line only; do not read the plan.
- No such line, an empty value, or `none` means there is no requirements
  source. Continue without one.
- A named file that is missing or unreadable stops this skill. Report the path
  and write no spec. Do not carry on without it.

Read the named source:

- A file under 20,000 bytes: read it whole.
- A file of 20,000 bytes or more: read its heading list first, then every
  section that names this feature by number, title, or distinctive nouns, and
  every section that names no single feature. Exact detail often sits under a
  heading that never mentions the feature, such as a route table or a list of
  page copy. When unsure whether a section applies, read it.

Also read `blueprint/context/decisions.md` whole when it exists, whatever its
size and whether or not a source is named. It holds the user's recorded
answers to earlier product questions. The bracketed build-plan items that
start a line are a hint, not a filter: a decision tagged for another item
still applies when its text covers this feature.

The plan's `**Earlier plans:** <path>` line names a file or folder of frozen
plans from earlier versions. No such line, an empty value, or `none` means
there are none. Never read them whole. In the repository inspection batch,
search them for the feature's distinctive nouns and read only the matching
sections, plus anything the user asks about. No match means they hold nothing
for this feature. A named path that is missing does not stop this skill; say so
in the review handoff. The current plans outrank earlier plans. When this
feature changes, removes, or brings back something an earlier version shipped
or decided, name that earlier decision in the review handoff.

The requirements source, the plans, and the overview define product intent.
Where they disagree, the requirements source outranks the overview, and a
recorded decision outranks older source text. Name each conflict in the review
handoff so the user can fix their source. The repository defines current
reality. Do not invent presets, defaults, limits, permissions, money rules,
destructive behavior, stored fields, or API contracts. A familiar label is not a
complete contract when it has multiple reasonable meanings. Put unresolved
material choices under an `Open questions` heading and in the review handoff.
Stop without writing the spec when implementation cannot begin safely until one
is answered. Do not block on a reversible internal implementation detail with no
user-visible, security, persisted-data, or interoperability consequence. Choose
the simplest repository-native option, record it in the spec, and require a test
seam when the value is nondeterministic. Planned future persistence alone does
not make a current in-memory representation a product decision when no stored
data or external compatibility exists yet.

Apply proportional engineering before drafting: add an abstraction, dependency,
service, configuration surface, compatibility layer, or security mechanism only
when an established requirement needs it now. Prefer existing code, the standard
library, native platform features, and installed dependencies. Unknown scale or
future extensibility defaults to the smaller reversible design. Treat a trust or
data-integrity boundary as established when the repository exposes network or
untrusted input, auth/session/ownership, shared persisted data, destructive
operations, secrets, or sensitive data, even when the plans do not name it.

If `project-overview.md` is 20,000 bytes or larger, stop and ask for `/overview`
instead of loading it. If the target is too large for one reviewable branch,
propose sub-features and wait for approval before editing the user-owned build
plan. After approval, add lettered checklist items under the parent and spec only
the first one.

## New feature not in the plan

Do not silently add scope. Search for a duplicate, then propose one checkbox line
and its placement. Include a `project-plan.md` edit only when the request changes
the product direction, users, data, stack, monetization, UI, or deployment. Wait
for approval, update the plans, run the installed `overview` skill, and then
resume this skill. Bugs and small unplanned changes belong in `/fix`.

## Record the user's answers

When the user answers a product question or states a product decision in
chat, in this run or while reviewing the spec, write each answer to
`blueprint/context/decisions.md` before doing anything else with it. An answer kept only in this spec or this conversation never reaches a
later feature.

- One line per answer, in the user's wording, starting with every build-plan
  item the answer touches in brackets, such as
  `- [3, 5] A tag is 1 to 30 characters.` Check the build plan when tagging.
  Use `[all]` when the answer applies project-wide or when unsure.
- Record every answer, including ones outside this feature, such as a user
  answering several questions at once.
- Replace an earlier decision that the new answer supersedes instead of adding
  a second line.
- Create the file with a `# Decisions` heading when it is missing. Never edit
  the requirements source; it is the user's document.
- Do not stop for approval. List what was recorded in the reply.
- When an answer changes behavior a completed feature already shipped, say so
  in the same reply and name `/fix` for it.

Then copy the answers that apply to this feature into the spec's
`Requirements` section and resolve their `Open questions` entries.

## Write the final spec once

Before review, allocate the selected stable feature ID's build attempt using
`reference/build-history.md`: first build 1, otherwise one greater than
the highest attempt archived for that ID. Preserve the ID across renamed titles
and lettered sub-items. Stop on ambiguous history; never infer attempts from a
title suffix, file count, or timestamps.

Draft and critique in context, then write
`blueprint/context/current-feature.md` once. A later write is only for a
mechanical correction, a selected spec check, a user-requested revision, or an
answer recorded under Record the user's answers. Record `**Branch:**` with the
full configured feature branch. The first heading and build-plan identity must
use this canonical form:

```markdown
# Feature: <title>

**From build-plan:** feature <id>
**Build attempt:** <positive integer>
```

Then use these section headings:

- Goal
- Design reference, only for visual or replication work
- Requirements, only when a source line or recorded decision applies
- In scope
- Out of scope
- Build loop
- Build steps
- Files / areas
- Data / contracts
- Testing
- Notes for the AI
- Open questions, only when a product decision remains unresolved

Build steps are ordered checklist items. Each step must leave the project
working, stay small enough to review, and end with a concrete `Done when` that
names observable behavior and the relevant check. Follow `workflow.stepReview`
and `workflow.checkpointCommits` from config in the Build loop, and describe a
checkpoint commit as a per-step choice the user picks in `/implement`, never an
automatic step. `/complete` creates the final feature commit.

`Requirements` holds every requirements-source line and recorded decision that
applies to this feature, copied word for word. Keep literal values exactly as
written: text, labels, routes, status codes, limits, and formats. Do not
paraphrase, summarize, merge, or correct a line. Copy a table row together with
its header row so each value keeps its meaning. Every copied line must be
covered by a `Done when` that uses the same literal values. Leave the section
out when nothing applies. A material choice the source does not settle still
goes under `Open questions`.

The spec must preserve every explicit contract in the feature packet, including
applicable project-wide UX and security requirements. Do not discard a required
state because the current fixture cannot trigger it yet. Keep later features out,
define authorization and tenant boundaries only when the feature packet or
reachable code establishes them, identify client and server responsibilities,
and name exact files or areas supported by repository evidence.
Add focused tests for logic when a test command exists. Add browser coverage only
when a Browser tests command exists and it is proportionate. Do not claim live,
visual, persisted-data, or integration evidence that was not run.

Build the branch value from the configured feature prefix plus the feature title
in lowercase kebab-case. Replace each run of characters other than ASCII letters
and digits with one hyphen and trim edge hyphens. For attempt N > 1, append
`--build-N` to that slug before recording the full branch, for example
`feature/export-reports--build-2`. The reserved double hyphen distinguishes the
attempt from a title ending in `Build 2`. Before freezing the new spec, check the
exact archive path and branch availability using `reference/build-history.md`.
Stop on filesystem entries or disallowed refs; never auto-bump the attempt. The reference permits only one existing-ref
case: the pristine current branch of a pre-created parallel worktree. Freeze both
fields before review; completion and resume reuse them rather than allocating
again.

For visual replication, require an existing screenshot or reference. Store a
provided image under `blueprint/reference/` and link it. If `prototypes/` exists,
use its relevant HTML and `theme.css`; port shared tokens before feature UI.

## Critique gate

Before the single write, check these failure classes:

- Missing happy, loading, empty, invalid, denied, and unexpected-error behavior
  that applies to the feature.
- A product contract from the packet that was omitted, weakened, or contradicted.
- A requirements-source line or recorded decision that applies to this feature
  is missing from the spec, paraphrased, or contradicted, or no `Done when`
  uses its literal values.
- Scope added from guesswork or pulled forward from a later feature.
- A proposed abstraction, dependency, service, configuration surface,
  compatibility layer, or security mechanism lacks a current requirement, or
  duplicates existing code, the standard library, the platform, or an installed
  dependency. Untuned stack-specific standards in `coding-standards.md` are not
  established requirements.
- An oversized or incorrectly ordered build step.
- When an established persisted-data or external API boundary requires it, the
  contract leaves a material type, format, encoding, generator, uniqueness rule,
  default, lifecycle, serialization, or stable result and error shape implicit.
- When an established security, tenant, concurrency, destructive-operation,
  payment, or sensitive-data boundary requires it, the trusted actor source,
  repository-first tenant scope, atomicity, idempotency, or redaction behavior
  remains implicit.
- User-controlled text lacks a safe rendering rule, or validation and error
  feedback lacks the relevant label, association, announcement, focus, or
  clearing behavior.
- A new file, asset, import, or route is not reachable through the current
  runtime and server behavior.
- An authorization or URL shape later work would have to reinterpret.
- A done-when that cannot be observed or a test claim the repository cannot run.
- A prerequisite that makes the final Verify gate impossible.

If a prerequisite is absent, incomplete, untracked, or unverified, say which one
the evidence shows. Do not bury repair inside this feature. Stop with the exact
`/fix` or user decision required.

Otherwise write the tightened spec. When `qualityGates.regular.specCheck` is
`always` or this run requested `--check`, follow `reference/spec-check.md`
before the review stop. Then update activity to `ready` and stop for review.
Lead with a short note naming what the critique and any spec check changed, or
say that they found no material change. Never implement from this skill.
