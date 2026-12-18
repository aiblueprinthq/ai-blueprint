# Blueprint Workflow Reference

> **Managed file.** Blueprint updates maintain this file. Agents and skills read
> it only when they need workflow detail, so it stays out of every session's
> startup context. Put project-specific rules in `AGENTS.md` instead.

## Project configuration

`blueprint/config.json` is the user-owned, machine-readable workflow policy for
this project. Workflow skills read the relevant settings before acting. A
missing file means built-in defaults. An invalid file falls back to defaults for
read-only status reporting, but mutating workflow commands stop and point to
`/blueprint-doctor` instead of guessing.

Configuration can make review or verification stricter and can tune local
branch names and automated-mode limits. It never grants permission to commit,
merge, push, deploy, publish, send, delete data, waive a failing check, or accept
a finding. Those approval and safety boundaries are not configurable.

`qualityGates.regular` controls automatic audit, independent-review, check, and
try-guide behavior for the normal workflow and Autopilot.
`qualityGates.continuous` controls the same per-feature gates for Continuous
Mode. The existing `tryGuide` keys select `/check guide`, which generates
instructions without performing verification or recording acceptance.
Independent review defaults to `when-sensitive` in both workflows, while
audit and check default to `manual`. Try guide defaults to `when-testable`,
which generates one small `## Try it now` demonstration only when the work has
a safe, meaningful direct observation path. Sensitive or unusually broad work
therefore selects independent review automatically; ordinary small work does
not. Setting a workflow's independent review to `manual` disables that automatic
selection, while an explicit `/audit independent current` remains available.
The other conditional modes are `when-sensitive` for audit, `when-behavioral`
for check, and `when-user-facing` for try guides. Existing `manual`, `always`,
and `when-user-facing` try-guide policies remain supported.

`demo` in each quality-gate set selects `/check demo`, a watched demo that runs
the Try It Now path live in a browser the user can see, narrating each step. It
defaults to `manual`, which runs a demo only on request. `when-available` runs
one in Complete before the commit and landing questions, and in Continuous at a
successful stop, whenever demo mode can run live: a web UI path, a browser the
user can see, a local development server, and nothing real at stake. Otherwise
it skips with one line. A demo is never verification evidence or the user's
acceptance.

`specCheck` in each quality-gate set controls the optional spec check: after
`/feature` writes a spec, a fresh reviewer reads it against the repository and
reports mismatches, finished or unneeded parts, missing needs, and risky
guesses. Feature fixes the clear gaps and lists real decisions as open
questions before the review stop. The default, `manual`, runs it only when a
run asks with `/feature <target> --check`; `always` runs it for every new
feature spec. It costs one extra reviewer run per spec and never blocks review.

`review.independentExecution` controls how a selected independent-review gate
runs. Its default, `automatic`, uses a fresh isolated reviewer child when the
active adapter can prove isolation and completion. Otherwise it preserves the
request and falls back to the manual handoff. A reviewer whose runtime does not
show its exact model records `unknown (runtime did not expose exact model)`
instead of guessing. This setting changes execution only; the quality-gate
policy still decides whether review is selected.
The automatic path spawns a generic child through the current runtime and gives
it the installed project-local Audit skill and review contract. It never requires
or discovers global agent roles, skills, or prompts.
The child runs on the runtime's default model and reasoning effort, and Audit
says which model will review before starting it. When you ask for a different
reviewer model or effort, Audit uses the manual handoff with your choice instead
of starting the child.
New review requests record requested execution and completed receipts record
actual execution. Manual uses `fresh session`; automatic uses `fresh subagent`;
an explicit automatic fallback records actual manual with `fresh session`.

`git.landing` controls only how `/complete` offers to land finished regular
work. Its default, `local-merge`, keeps the local squash-merge flow. Set it to
`pull-request` when completed branches should be pushed and opened as pull
requests for provider review and squash merge. Configuration never supplies the
required push, pull-request, or merge approvals. Continuous Mode remains
local-only and ignores this setting.

New projects default to one review packet after all small implementation steps
(`workflow.stepReview: "feature"`) with step checkpoint commits disabled. This
keeps the normal loop reviewable without repeating the full session context after
every step. Set `stepReview` to `every` when teaching, pairing closely, or working
on a high-risk change. That restores the per-step approval pauses. To fully
restore the previous workflow, including optional checkpoint prompts after an
approved step, also set `checkpointCommits` to `enabled`. Onboarding presents
these pairs as Efficient and Guided choices, but stores only the two low-level
settings. They can be changed at any time. Both styles end with an optional
read-only code walkthrough. Review cadence controls approval pauses, not whether
the user can ask for an explanation of the finished implementation.

## Workflow

Build one feature or fix at a time, behind review gates. Each step's instructions
are plain markdown skills any capable agent can read and follow. The workflow is
exposed through tool-specific adapters:

- Codex: `.agents/skills/<skill>/SKILL.md`
- Claude Code: `.claude/skills/<skill>/SKILL.md`
- GitHub Copilot: `AGENTS.md` plus `.agents/skills/<skill>/SKILL.md`
- Google Antigravity: `AGENTS.md` plus `.agents/skills/<skill>/SKILL.md`
- OpenCode: `AGENTS.md` plus the compatible `.agents/skills/` or
  `.claude/skills/` tree already installed for the selected tools

Unused adapters can be removed. Codex and GitHub Copilot share `.agents/`, and
Google Antigravity uses that tree too. OpenCode can reuse `.agents/` or
`.claude/`. Projects without Claude Code can delete `CLAUDE.md` and `.claude/`.
Claude Code-only projects can delete `.agents/`, but should keep `AGENTS.md`
because `CLAUDE.md` imports it. Do not create `.opencode/skills/` or an
Antigravity-specific skill tree. Both tools use the supported shared trees.

When changing shared workflow behavior, update the matching skill in both
adapter folders so every supported tool stays aligned.

### Parallel work

Blueprint supports parallel work through isolated Git checkouts, without a
separate team mode. Give each developer or agent its own clone or Git worktree
and one dedicated branch before starting `/feature` or `/fix`. The branch must
use the configured prefix and the work item's lowercase kebab-case title. Each
checkout keeps its own
`blueprint/context/current-feature.md`, findings, and review state. Never run two
active work items in the same working directory or replace another worker's
active spec.

Parallel branches may both update `blueprint/build-plan.md`, and both may
record decisions in `blueprint/context/decisions.md`; resolve any normal
Git conflict when the later branch lands. Use `git.landing: "pull-request"` when
the default branch is protected or several isolated checkouts are active. This
model intentionally does not add per-item state folders or automatic agent
coordination.

Learn the feature loop: `/feature` -> `/implement` -> `/check` -> `/audit current` ->
`/complete`. Approve the Feature spec before Implement. Check proves behavior;
Audit reviews code and records findings. Showing both in this path does not
change configured gates or make Audit mandatory. `/check guide` only generates
manual instructions and never performs verification or records acceptance.

If `AGENTS.md` declares a `Verify` command, run that exact command as the final
automated gate. It wraps only the checks the project actually has. If no Verify
command exists, run the documented build command and the test command when
configured. `/check` proves behavior from the agent side; Try It Now is a user
demonstration and never replaces tests, Verify, or Check. `/check demo` shows
that path running live; it is not verification and never stands in for the
user's acceptance.

Exact product detail lives in the requirements source: your own PRD or spec,
saved in the repository as a Markdown or text file. Name it on the
`**Requirements source:**` line of `blueprint/project-plan.md`, with its path
from the project root, then run `/overview`. `/feature` and `/fix` read the
source directly and copy the lines that apply into the spec's `Requirements`
section word for word. `/overview` points to the source and never restates it.
`/implement` and `/check` hold the build to the copied lines, with literal
values exactly as written. `none`, an empty value, or no line means the project
has no requirements source, and a named file that is missing stops `/feature`
and `/fix`. The build plan still decides what gets built: `/overview` proposes
a build-plan line for any feature the source describes that the plan lacks, and
adds it only after you approve.

When you start a new version, copy both plans into a folder such as
`blueprint/archive/v1/`, trim the project plan to what is still true, and name
that folder on the `**Earlier plans:**` line of `blueprint/project-plan.md`.
Keep completed build-plan items checked and keep their numbers, because
archived specs refer to them. `/overview` points to the earlier plans without
reading them. `/feature` searches them for each feature's subject, reads only
the matching sections, and names any earlier decision the feature reverses.

When you answer a product question during `/feature`, `/implement`, or `/fix`,
the answer is recorded in `blueprint/context/decisions.md`, in your words and
without an approval stop. The reply lists what was recorded. Each line starts
with the build-plan items it touches, or `all`, and later features read every
line. Blueprint creates the file on the first answer and commits each change
with the work. Edit or remove a line whenever a decision changes.

Progress lives in files, not the chat: `current-feature.md` holds the spec with
each step checked off as it's done, and Git holds the code. After a context
clear, a fresh `/implement` or `$implement` run continues from the first
unchecked step, so no separate save or load command is needed.

After the first successful `/overview`, Blueprint offers a reviewed local commit
for the initial workflow setup and plans before Feature 1. It shows the exact
candidate diff and asks first. It skips local-only installations and stops
rather than mixing app source or unrelated work into the baseline. When setup
work is on a dedicated branch, the same approval can finalize the local baseline
and fast-forward it into the unchanged default branch. It never pushes.

Core skills:

### Build

- `feature` - turn a build-plan item into a spec that copies exact wording from the requirements source, or propose a reviewed plan addition for a genuinely new feature
- `implement` - build the current spec one small, reviewed step at a time
- `check` - prove the current spec against the running app, use `check guide`
  for a read-only manual review guide: where to go, what to click, what to
  expect, or use `check demo` to watch the Try It Now path run live in a browser
- `complete` - run the final safety pass, log features or fixes under `blueprint/history/`, then request approval for the configured local merge or pull-request landing

### Understand and review

- `explore` - investigate an idea against the actual code without writing files or requiring plans
- `brief` - read-only briefing on an upcoming build-plan feature (scope, dependencies, size) before you spec it
- `blueprint-status` - read-only progress summary, workflow drift warning, and suggested next action
- `debug` - reproduce and isolate a failure without editing code, then hand the evidence to `fix` or `implement`
- `audit` - branch-aware or full-project review across all concerns or a focused quality, security, performance, or tests lens; `audit independent current` prepares an immutable checkpoint for a fresh reviewer session or configured isolated reviewer child; records findings in `blueprint/context/findings.md` and independent receipts in `blueprint/context/review.md`, where blocking findings or stale review state stop `complete`
- `blueprint-doctor` - Blueprint health check for setup, adapters, plans, overview freshness, dashboard state, and workflow drift; it may offer to reset only malformed generated dashboard state after approval

### Plan and set up

- `onboard` - tune commands, standards, visibility, ignore rules, and tool adapters after overlaying the Blueprint onto a freshly scaffolded or early project
- `adopt` - bootstrap the Blueprint into an existing brownfield app with shipped features
- `discovery` - optional deep, multi-turn planning conversation that drafts the two user-owned plans only after review and approval; direct plan writing remains fully supported
- `overview` - distill the two planning docs into
  `blueprint/context/project-overview.md`, then offer a reviewed initial planning
  baseline commit before Feature 1
- `prototype` - optional, pre-build static mockups to lock the look
- `tests` - set up unit testing by default, or a repeatable browser harness with `tests browser`
- `ci` - explicitly set up one project-specific Verify command and matching automatic GitHub checks

### Recover

- `fix` - document an ad-hoc bug or change into `blueprint/context/current-feature.md`, including removing a completed feature

In Codex, invoke these as skills (`$onboard`, `$discovery`, `$overview`, `$feature`,
`$implement`, and so on) or ask naturally, such as "run the overview." In Claude
Code and Google Antigravity, use slash commands such as `/onboard` or `/feature`.
These are AI chat commands, not terminal commands. In OpenCode or other tools
without a dedicated invocation syntax, ask the agent to run the matching skill
or follow its `SKILL.md` manually. The
conventions in `blueprint/context/` apply however a step is invoked. `/discovery`
is never required: users may write detailed plans directly or develop them
through any conversation before running `/overview`.

### Automation

Optional explicit-only skill: `autopilot` combines `feature` or `fix` with
`implement` in one bounded pass when directly invoked, including the configured
regular quality gates. The normal workflow stops for human approval of the spec
before implementation; Autopilot continues through that review point. It may
create checkpoint commits on the feature or fix branch after passing steps and
repair confirmed P0/P1 findings when its audit gate runs. It stops before
`/complete`, merge, push, deploy, or destructive actions.

Optional explicit-only skill: `continuous` can resume or select the next planned
feature and repeat the complete local feature lifecycle through the configured
limit or end of the build plan. It creates one branch and one local main commit
per feature, applies the Continuous quality gates, archives and merges serially,
and stops on decisions or failed safety gates. It never pushes, deploys,
publishes, sends, or performs destructive actions.

## Dashboard activity

The dashboard can show the active or most recent substantial Blueprint command
from `blueprint/.state/run.json`. This file is generated local state, ignored by
Git, and never part of a feature commit.

Commands with meaningful progress or a durable handoff should write it when the
state directory exists: `onboard`, `adopt`, `discovery`, `overview`, `feature`,
`fix`, `implement`, `debug`, `check`, `audit`, `tests`, `ci`, `prototype`,
`autopilot`, `continuous`, and `complete`. Short orientation commands such as
`explore`, `brief`, `blueprint-status`, and `blueprint-doctor` do not write
activity state. The
`check guide` and `check demo` modes also never write activity state; select
the Check mode before any activity call. Doctor's optional approved reset removes malformed
activity instead of recording another run.

Writing the initial activity record is the first action of a tracked command,
before project inspection, preflight, or other tool calls. This one generated
state write does not authorize product changes or bypass any safety check.

Never create or edit `run.json` directly. From the project root, use the first
helper that exists:

```text
node .agents/skills/blueprint-doctor/scripts/run-state.mjs <action> <options>
node .claude/skills/blueprint-doctor/scripts/run-state.mjs <action> <options>
```

Start with `start --command <skill> --summary <truthful-summary> --boundary
<boundary>`. Use `update` at meaningful milestones or for a blocker, with
`--status blocked` and `--resume <exact-command>` when recovery is needed. End
with `finish --status ready|completed --summary <truthful-summary>`. The helper
validates every field before atomically replacing the generated file. If it is
missing or fails, report the activity warning and continue the workflow without
writing a manual fallback.

The helper writes this schema:

```json
{
  "schemaVersion": 1,
  "command": "continuous",
  "status": "running",
  "summary": "Completing the remaining build plan",
  "detail": "Implementing feature 3.",
  "boundary": "local-only",
  "startedAt": "<ISO-8601 timestamp>",
  "updatedAt": "<ISO-8601 timestamp>",
  "resumeCommand": "/continuous resume",
  "progress": { "current": 2, "total": 5, "label": "features" },
  "feature": { "id": "3", "title": "Export reports" }
}
```

`status` must be `running`, `blocked`, `ready`, or `completed`. Use `ready` when
the command reached its intended review handoff, such as Autopilot waiting for
review before `/complete`. Use `blocked` with the exact recovery command when
work can resume. `boundary` must be `read-only`, `reviewed`, or `local-only`.
The progress, feature, detail, boundary, and resume fields are optional. Never
put secrets, raw logs, prompts, or user content in this file. Activity tracking
must not change a command's approval boundaries or turn a reporting failure into
a workflow failure.

## Automatic verification

Automatic GitHub checks are a separate explicit setup. `/onboard` and `/adopt`
only report existing checks and point to `/ci` or `$ci` when none exist. Running
`/ci` inspects the real project and defines one `Verify` command from checks that
already exist. Use this order when available: typecheck, tests, then build. Never
invent a test runner or another check just to fill the command.

For JavaScript and TypeScript projects, prefer a package script such as `verify`
and use the detected package manager. For other stacks, use the native task
runner or exact combined command. Record the exact command under Commands in `AGENTS.md`.

The optional `.github/workflows/verify.yml` must run that same command for pull
requests and pushes to the default branch. Preserve existing workflows, use the
project's real runtime and install command, and grant only `contents: read` by
default. This setup does not add coverage, browser tests, security scans, or
version matrices; those remain later project choices.

GitHub branch protection or a ruleset can require the check after the repository
is pushed, but that is a separate remote setting. Missing automatic GitHub
checks do not make the Blueprint unusable.
