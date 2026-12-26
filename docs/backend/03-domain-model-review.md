# Domain Model Review

Version: 0.2
Status: Approved (v0.2, 2026-12-26); earlier: Approved (v0.1, 2026-12-13)
Source documents: `03-domain-specification.md` (v0.2), `03-domain-model.mmd` (v0.2), `02-requirements-specification.md` (v0.3), `02b-mvp-scope.md` (v0.3)
Changelog: 0.1 created in Step 03. 0.2.1 (2026-12-26): interface count updated for the regenerated UI contract (34 to 36). 0.2 (2026-12-13): rewritten after the premise changed from installing into an existing app to creating a new project; Installation entity removed; your decisions on ISS-029 to ISS-035 recorded.

## 1. Modeling quality assessment

No scores, only what was checked and what held.

| Check | Result |
|---|---|
| Every in-scope requirement is represented | Yes. All 40 are traced to concepts and rules (spec section 14.1). Checked by script against the frozen scope list |
| Every business rule from Step 02 is represented | Yes. All 33 are mapped; 4 are marked inactive in the MVP because their features are deferred (BR-027, BR-029, BR-030, and the API-key exception in BR-028) |
| Entities have a business purpose | Yes. Eight entities, each tied to requirements. Kept out: emails, provider events, seat usage, effective plan, permissions, and project creation (a process, DM-14) |
| Every relationship is justified | Yes. 12 relationships, each with a reason (spec section 7) |
| Every rule has a source or is labeled | Yes. 36 domain rules, each with a source and a basis label |
| Screen objects did not become entities | Yes. All 36 interfaces in `types.ts` (v2) are accounted for as projections, inputs, errors or props |
| Diagram matches the text | Yes. A script compared the diagram's classes with the entity and configuration lists, and the diagram renders without errors |
| No premature technical decisions | Yes. No tables, endpoints, libraries or storage choices |
| Deferred features stayed out | Yes. They appear only as extension points |
| Lifecycles are consistent | Yes. Invitation, membership, subscription, proof, session, user and organization have defined transitions; project creation is described as a process |

## 2. Changes since v0.1

| Change | Reason |
|---|---|
| Installation entity removed; Template manifest is a value object (a file in the project) | The template creates a new project, so there is no host app to inspect and no re-install state (DM-14) |
| Entities 9 to 8, relationships 13 to 12 (R13 removed), rules 35 to 36 | Follows from the above, plus new DR-B25 for generated project facts (name, git repository, bun, Vercel) |
| DR-A3: admins may grant only member | Your decision on ISS-032: admins may not touch other admins; only owners can |
| DR-B15: newest link wins, unless Better Auth's rate limiting requires otherwise | Your decision on ISS-034, checked in Step 03b |
| DR-I2 and DR-I3 mention warning comments in the config file | Your decision on ISS-030 and ISS-033 |
| Constraint C-06 reworded | The template code and the developer's product code now live in the same generated project, so the rule is about template code never reading product code or data |
| Scope 37 to 40 requirements | FR-049 to FR-051 added in Step 02 v0.3 |

## 3. Inconsistencies found

| # | Finding | Where | Handling |
|---|---|---|---|
| 1 | Sections 4 to 6 of the analysis still mention invoices as inferred from the earlier screens | `01-project-analysis.md` | Known and recorded in 02b section 11; the frozen scope governs. No action |
| 2 | Your decision on ISS-032 differs from my proposal and from the first draft of DR-A3 | DR-A3, BR-020 | Both documents now follow your decision |

No other inconsistency was found between the approved documents and this model.

## 4. Missing information

- Numeric values for sessions, link expiry, cooldowns and attempt limits (ISS-015, Step 03b).
- What Better Auth already provides for each entity, including social login (ISS-021, Step 03b).
- Whether Better Auth's rate limiting on auth routes conflicts with newest-link-wins (ISS-034, via ISS-021).
- Exact Next.js, Node and bun versions and bun on Vercel (ISS-018, Step 03b).
- What "git repository created with the app name" and "Vercel deployment" mean in detail (ISS-038, my reading is recorded).

## 5. Decisions

| Issue | State |
|---|---|
| ISS-029 active organization | Accepted: session holds the current one, user remembers the last used (DM-04) |
| ISS-030 role removed from config while in use | Accepted, plus a warning comment in the config file |
| ISS-031 seat rule | Accepted |
| ISS-032 admins and other admins | Decided by you: admins may not touch other admins; only owners can |
| ISS-033 unknown plan from the provider | Accepted, plus a warning comment in the config file |
| ISS-034 newer link replaces older | Decided with a condition (Better Auth rate limiting) |
| ISS-035 leftover delete-organization capability | Approved; removed from the role table and v1 defaults |
| ISS-036 history of ended memberships | Decide in Step 04 |
| ISS-037 technical records | Reworded: applied provider events and email results; decide in Step 04 |
| ISS-038 git repository and Vercel reading | Open, awaiting your confirmation |

## 6. Modeling risks

| Risk | Why it matters | Mitigation |
|---|---|---|
| Configuration can contradict stored data (a role or plan removed while in use) | The developer edits one file and silently changes what members can do. This touches the success test | Fail closed (DR-I2, DR-I3), report at startup, and warn in comments inside the config file; Step 04 decides the startup check |
| The active organization is a claim | A stale claim in another tab or after removal could show the wrong organization's context | Every request re-checks membership (DR-A1, DR-B16); the model never trusts the claim |
| Organizations and Billing read each other | A hidden cycle could make the seat check slow or circular | Both reads are of derived values; Step 04 decides how to compute them without a cycle |
| Better Auth may shape these concepts differently, for example roles, invitation states or what it stores for organizations | The business model could be forced to bend to library tables | Verify in Step 03b before architecture. If the library differs, adapt through a thin layer, not by changing the business rules |
| Newest-link-wins may clash with Better Auth's own link and rate-limit behavior | The rule could not be delivered as written | The rule carries the condition (DR-B15); decided in Step 03b |
| Invitation expiry is derived, not stored | Every place that reads an invitation must check the time | One shared definition of "pending and unexpired" (Step 04) |
| Ended memberships are not kept | A later audit module cannot show who used to be a member | Accepted for the MVP (DM-02); revisit in Step 04 (ISS-036) |
| The Free plan is the absence of a subscription | Code that assumes every organization has a subscription would fail | The model states it (DM-12); API contracts in Step 06 must return Free explicitly |
| Template code and product code share one generated project | The developer's own code could start depending on template internals, or the reverse | C-06 and DR-A4: the template offers the access check to product code and never reads product code or data |

## 7. Recommendations for the next steps

**Step 03b (technical baseline)** needs from this model:
- For each of the eight entities: what Better Auth already provides and what is custom (ISS-021), including social login as plain configuration and rate limiting versus newest-link-wins.
- Numeric policy values (ISS-015) and the version matrix: Next.js, Node, bun, Postgres hosts, and bun on Vercel (ISS-018).
- The configuration file's shape: roles with capabilities and grantable roles, plans, providers, expiry, grace, cooldowns, attempt limits, product name, landing route and a version, with the warning comments from ISS-030 and ISS-033.
- The list of environment values per module (the Environment requirement concept), and the generated project's facts (DR-B25).
- The package name for the generator command (ISS-022).

**Step 04 (architecture)** needs from this model:
- One enforcement point for the access decision (section 8.2) usable by the developer's own code (FR-021), taking an acting principal rather than a browser user.
- The entry destination table as the single place that decides routing.
- How the effective plan and seat usage are computed and kept consistent with the provider's state, including repeated events (DR-I4).
- Where applied provider events and email send results live (ISS-037), and whether to keep ended memberships (ISS-036).
- How the generator plans what to create before creating it and cleans up on failure (extension point 1).

## 8. Readiness

Ready with open questions. ISS-038 should be confirmed before Step 03b, because it decides whether the generator touches GitHub or Vercel at all. ISS-036 and ISS-037 are for Step 04. Nothing here blocks Step 03b once you confirm the revised documents.
