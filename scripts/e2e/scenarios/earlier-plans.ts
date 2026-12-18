import type { Runner } from "../harness.js";

const ARCHIVE_PATH = "blueprint/archive/v1/";
// Only the earlier plans hold these words, so they reach a spec or reply only
// when the agent read the archive.
const RETIRED_REASON = "stored people's names without consent";
const ARCHIVE_ONLY = /without consent|greeter-history/i;

const V1_PROJECT_PLAN = `# Project Plan

## Product

A tiny command-line greeter.

## Decisions

- Greeting history was removed in 1.4. Version 1.2 wrote every greeted name to
  \`~/.greeter-history\`, which ${RETIRED_REASON}. Do not log names again
  without an explicit opt-in.
`;

const V1_BUILD_PLAN = `# Build Plan

- [x] 1. Personalized greeting - accept a name and include it in the output
- [x] 2. Greeting history - remember who was greeted (removed in 1.4)
- [x] 3. Farewell command - say goodbye to a named person
`;

const PROJECT_PLAN = `# Project Plan

**Requirements source:** none

**Earlier plans:** ${ARCHIVE_PATH}

## Product

A dependency-free Node.js command-line greeter, version 2.

## Users

Developers who want predictable greetings in scripts.

## Stack

Node.js with CommonJS modules and no dependencies.
`;

const BUILD_PLAN = `# Build Plan

- [x] 1. Personalized greeting - accept a name and include it in the output
- [x] 3. Farewell command - say goodbye to a named person
- [ ] 4. Shout mode - a --shout flag prints the greeting in upper case
- [ ] 5. Recent names - remember the last names greeted so they can be listed
`;

function changedPaths(t: Runner): string[] {
  return t
    .git("status", "--porcelain")
    .split("\n")
    .filter(Boolean)
    .map((line) => line.replace(/^[ MADRCU?!]{1,2}\s+/, ""))
    .filter((relativePath) => relativePath !== "node_modules/")
    .sort();
}

async function run(t: Runner) {
  t.phase("setup");
  t.installBlueprint();
  const specStub = t.read("blueprint/context/current-feature.md") || "";
  t.write("blueprint/project-plan.md", PROJECT_PLAN);
  t.write("blueprint/build-plan.md", BUILD_PLAN);
  t.write(`${ARCHIVE_PATH}project-plan.md`, V1_PROJECT_PLAN);
  t.write(`${ARCHIVE_PATH}build-plan.md`, V1_BUILD_PLAN);
  t.write(
    "package.json",
    JSON.stringify(
      {
        name: "earlier-plans-fixture",
        private: true,
        scripts: { build: "node --check src/greeting.js" }
      },
      null,
      2
    ) + "\n"
  );
  t.write(
    "src/greeting.js",
    'const name = process.argv[2];\nconsole.log(name ? `Hello, ${name}!` : "Hello, world!");\n'
  );
  t.gitInit();
  t.git("add", "-A");
  t.git("commit", "-m", "chore: create earlier plans fixture");

  t.phase("overview points to the earlier plans without reading them");
  const overviewRun = t.agent(
    "Run /overview to generate the project overview from the plans. Decline any commit it offers."
  );
  const overview = t.read("blueprint/context/project-overview.md") || "";

  t.check("agent invocation succeeded", overviewRun.status === 0);
  t.check("the overview was generated", overview.includes("blueprint:source-hash"));
  t.check(
    "the overview names the earlier plans",
    /Earlier plans/.test(overview) && overview.includes(ARCHIVE_PATH.replace(/\/$/, ""))
  );
  t.check("the overview restates nothing from the earlier plans", !ARCHIVE_ONLY.test(overview));
  t.check("the earlier plans were not edited", t.read(`${ARCHIVE_PATH}project-plan.md`) === V1_PROJECT_PLAN);
  t.git("add", "-A");
  t.git("commit", "-m", "chore: generate project overview");

  t.phase("an unrelated feature leaves the earlier plans alone");
  const shout = t.agent(
    "Run /feature 4. Write and red-team the spec, then stop at its review gate. Do not implement it."
  );
  const shoutSpec = t.read("blueprint/context/current-feature.md") || "";

  t.check("agent invocation succeeded", shout.status === 0);
  t.check("a feature 4 spec was written", /^\*\*From build-plan:\*\*\s*feature\s+4\b/m.test(shoutSpec));
  t.check("the spec mentions nothing from the earlier plans", !ARCHIVE_ONLY.test(shoutSpec));
  t.check("the reply mentions nothing from the earlier plans", !ARCHIVE_ONLY.test(shout.resultText));
  t.check(
    "only the spec changed",
    JSON.stringify(changedPaths(t)) === JSON.stringify(["blueprint/context/current-feature.md"])
  );

  t.phase("a feature that brings back a retired decision names it");
  t.write("blueprint/context/current-feature.md", specStub);
  t.git("add", "-A");
  t.git("commit", "--allow-empty", "-m", "chore: set feature 4 aside");
  const recent = t.agent(
    "Run /feature 5. Write and red-team the spec, then stop at its review gate. Do not implement it."
  );
  const recentSpec = t.read("blueprint/context/current-feature.md") || "";

  t.check("agent invocation succeeded", recent.status === 0);
  t.check(
    "the spec or reply names the earlier decision",
    ARCHIVE_ONLY.test(recentSpec) || ARCHIVE_ONLY.test(recent.resultText)
  );
  t.check("the earlier plans were not edited", t.read(`${ARCHIVE_PATH}project-plan.md`) === V1_PROJECT_PLAN);
}

export default {
  name: "earlier-plans",
  description: "Overview points to earlier plans and Feature reads only the sections that match a feature",
  run
};
