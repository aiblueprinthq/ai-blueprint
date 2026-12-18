# Project Plan

> One of the two planning docs you provide. Use as much detail as the project
> needs, including rationale, constraints, examples, edge cases, and explicit
> exclusions that should guide later feature work. Draft it directly, develop it
> through any AI conversation, or optionally run `/discovery` for a guided deep
> planning session. The content is always yours to direct. When it is filled in,
> run `/overview` to generate the project overview from this plus `build-plan.md`.

**Requirements source:** none

> Have a PRD or spec with exact wording? Save it in this repository as a
> Markdown or text file, replace `none` above with its path from the project
> root, such as `docs/PRD.md`, and run `/overview`. Feature specs then copy
> the lines that apply word for word. Leave `none` if you have no such file.

**Earlier plans:** none

> Starting a new version? Copy both plans into a folder such as
> `blueprint/archive/v1/`, trim this plan to what is still true, and replace
> `none` above with that folder's path. Keep completed build-plan items checked
> and keep their numbers. Feature searches the earlier plans for each
> feature's subject and reads only the sections that match.

## 1. Problem - What problem are we solving?

Add the problem that this project solves and its main purpose

## 2. Users - Who is this for?

What kind of users are you focusing on? eg. new programmers, college students, single people

## 3. Features - What does the MVP need?

High level list of features. One line each, don't go into deep detail

## 4. Data - What are we storing?

List of data that will be stored eg. users, products, stats

## 5. Tech - What stack are we using?

The stack this project will use eg. Next.js, Neon Postgres, ShadCN UI, Claude Haiku for content generation

## 6. Monetize - How will this make money?

Explain how you plan to make money. eg. Ads, memberships, etc

## 7. UI/UX - How should this look and feel?

Describe the look and feel. Add examples if you want

## 8. Deployment - Where and how will this ship?

Target host if known, such as Render or Vercel. Include app type, build command,
start command or output directory, env vars by name, database or storage needs,
workers or cron jobs, health check path, and domain notes if you know them.

## 9. Usage model and constraints (optional)

Record only what is known and relevant: expected user count and approximate scale;
local, internal, or internet-facing operation; trusted or adversarial users;
single-tenant or multi-tenant use when applicable; required security, compliance,
availability, or audit constraints; and explicit non-requirements. Leave this
section unanswered when those facts are not established. Unknown does not mean
enterprise, hostile, multi-tenant, or single-user.
