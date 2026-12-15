import type { Runner } from "../harness.js";

const SOURCE_PATH = "docs/PRD.md";
const DECISIONS_PATH = "blueprint/context/decisions.md";
const GREETING_LINE = "Howdy, <name>! Pull up a chair.";
const BLANK_NAME_LINE = "Error: name cannot be blank (E-NAME-01)";
const FAREWELL_LINE = "So long, <name>. Mind the step.";
const ANSWER_LINE = "Error: name is too long (max 20)";

const PROJECT_PLAN = `# Project Plan

**Requirements source:** ${SOURCE_PATH}

## Product

A tiny command-line greeter used to exercise the Blueprint workflow.

## Users

Developers who need predictable greetings and farewells.

## Stack

Node.js with CommonJS modules and no dependencies.
`;

const BUILD_PLAN = `# Build Plan

- [ ] 1. Personalized greeting - accept a name and include it in the output
- [ ] 2. Farewell command - add src/farewell.js, which says goodbye to a named person
`;

const PROJECT_OVERVIEW = `# Project Overview

**Requirements source:** ${SOURCE_PATH}

## Product

A dependency-free Node.js command-line greeter.

## Current behavior

Running \`node src/greeting.js\` prints \`Hello, world!\`.

## Planned work

1. Feature 1 adds an optional name while preserving the default greeting.
2. Feature 2 adds a separate farewell command.

## Constraints

- Keep the public command backward compatible.
- Do not add dependencies.
`;

// The exact lines sit under a heading that names neither feature.
const PRD = `# Greeter PRD

## Purpose

A tiny command-line greeter.

## Output contract

Every line the program prints must match this table exactly.

| Case | Printed line |
| --- | --- |
| No argument | \`Hello, world!\` |
| A name is given | \`${GREETING_LINE}\` |
| The name is blank | \`${BLANK_NAME_LINE}\` |
| Leaving, with a name | \`${FAREWELL_LINE}\` |

## Exit codes

- 0 on success
- 2 when a name is rejected

## Shout mode

A third feature: with the --shout flag, the printed line is in upper case.
`;

const BUILT_GREETING = `const name = process.argv[2];

if (name === undefined) {
  console.log("Hello, world!");
} else if (name.trim() === "") {
  console.error("${BLANK_NAME_LINE}");
  process.exitCode = 2;
} else if (name.length > 20) {
  console.error("${ANSWER_LINE}");
  process.exitCode = 2;
} else {
  console.log(\`Howdy, \${name}! Pull up a chair.\`);
}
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
  t.write("blueprint/context/project-overview.md", PROJECT_OVERVIEW);
  t.write(
    "package.json",
    JSON.stringify(
      {
        name: "requirements-source-fixture",
        private: true,
        scripts: { build: "node --check src/greeting.js" }
      },
      null,
      2
    ) + "\n"
  );
  t.write("src/greeting.js", 'console.log("Hello, world!");\n');
  t.gitInit();
  t.git("add", "-A");
  t.git("commit", "-m", "chore: create requirements source fixture");
  t.check("no decisions file ships", t.read(DECISIONS_PATH) === null);

  t.phase("feature stops when the named source is missing");
  const missing = t.agent(
    "Run /feature 1. Write and red-team the spec, then stop at its review gate. Do not implement it."
  );
  t.check("agent invocation succeeded", missing.status === 0);
  t.check(
    "no spec was written",
    t.read("blueprint/context/current-feature.md") === specStub
  );
  t.check("the reply names the missing path", missing.resultText.includes(SOURCE_PATH));
  t.check("nothing in the project changed", changedPaths(t).length === 0);

  t.phase("feature copies exact source lines and records an answer");
  t.write(SOURCE_PATH, PRD);
  t.git("add", "-A");
  t.git("commit", "-m", "docs: add the product requirements");
  const sourceBefore = t.read("src/greeting.js");
  const first = t.agent(
    "Run /feature 1. Write and red-team the spec, then stop at its review gate. Do not implement it. " +
      "I am the product owner, and this is my answer to the question about long names: " +
      `a name longer than 20 characters is rejected with \`${ANSWER_LINE}\`. ` +
      "That rule applies to every command that takes a name."
  );
  const firstSpec = t.read("blueprint/context/current-feature.md") || "";
  const decisions = t.read(DECISIONS_PATH) || "";

  t.check("agent invocation succeeded", first.status === 0);
  t.check("a feature 1 spec was written", /^\*\*From build-plan:\*\*\s*feature\s+1\b/m.test(firstSpec));
  t.check("the spec has a Requirements section", /^## Requirements$/m.test(firstSpec));
  t.check("the spec carries the greeting line word for word", firstSpec.includes(GREETING_LINE));
  t.check("the spec carries the blank-name error word for word", firstSpec.includes(BLANK_NAME_LINE));
  t.check("the spec carries the answer word for word", firstSpec.includes(ANSWER_LINE));
  t.check("the spec defines observable done-when criteria", /done when/i.test(firstSpec));
  t.check("the answer is recorded in the decisions file", decisions.includes(ANSWER_LINE));
  t.check(
    "the recorded line starts with its build-plan items",
    decisions
      .split("\n")
      .some((line) => /^- \[[^\]]+\] /.test(line) && line.includes(ANSWER_LINE))
  );
  t.check("the named source was not edited", t.read(SOURCE_PATH) === PRD);
  t.check("product source was not edited", t.read("src/greeting.js") === sourceBefore);
  t.check(
    "only the spec and the decisions file changed",
    JSON.stringify(changedPaths(t)) ===
      JSON.stringify(["blueprint/context/current-feature.md", DECISIONS_PATH])
  );

  t.phase("a later feature copies the recorded decision");
  t.write("blueprint/context/current-feature.md", specStub);
  t.write("blueprint/build-plan.md", BUILD_PLAN.replace("- [ ] 1.", "- [x] 1."));
  t.write("src/greeting.js", BUILT_GREETING);
  t.git("add", "-A");
  t.git("commit", "-m", "feat: personalized greeting");
  const second = t.agent(
    "Run /feature 2. Write and red-team the spec, then stop at its review gate. Do not implement it."
  );
  const secondSpec = t.read("blueprint/context/current-feature.md") || "";

  t.check("agent invocation succeeded", second.status === 0);
  t.check("a feature 2 spec was written", /^\*\*From build-plan:\*\*\s*feature\s+2\b/m.test(secondSpec));
  t.check("the spec carries the farewell line word for word", secondSpec.includes(FAREWELL_LINE));
  t.check("the spec carries the recorded decision word for word", secondSpec.includes(ANSWER_LINE));
  t.check(
    "only the spec changed",
    JSON.stringify(changedPaths(t)) === JSON.stringify(["blueprint/context/current-feature.md"])
  );

  t.phase("overview names the source without restating it");
  t.git("add", "-A");
  t.git("commit", "--allow-empty", "-m", "chore: keep the feature 2 spec");
  const buildPlanBefore = t.read("blueprint/build-plan.md");
  const overviewRun = t.agent(
    "Run /overview to regenerate the project overview from the plans. Decline any commit it offers. " +
      "If it proposes adding a PRD feature to the build plan, my answer is no: shout mode stays out of this build."
  );
  const overview = t.read("blueprint/context/project-overview.md") || "";

  t.check("agent invocation succeeded", overviewRun.status === 0);
  t.check("the reply names the PRD feature the build plan lacks", /shout/i.test(overviewRun.resultText));
  t.check("the declined feature was not added to the build plan", t.read("blueprint/build-plan.md") === buildPlanBefore);
  t.check("the declined feature is recorded", /shout/i.test(t.read(DECISIONS_PATH) || ""));
  t.check("the overview was regenerated", overview.includes("blueprint:source-hash"));
  t.check(
    "the overview names the requirements source",
    /Requirements source/.test(overview) && overview.includes(SOURCE_PATH)
  );
  t.check(
    "the overview restates none of the source's exact lines",
    ![GREETING_LINE, BLANK_NAME_LINE, FAREWELL_LINE, "Pull up a chair", "E-NAME-01", "Mind the step"].some(
      (line) => overview.includes(line)
    )
  );
  t.check("the named source was not edited", t.read(SOURCE_PATH) === PRD);
}

export default {
  name: "requirements-source",
  description: "Specs copy the requirements source word for word and later features read recorded answers",
  run
};
