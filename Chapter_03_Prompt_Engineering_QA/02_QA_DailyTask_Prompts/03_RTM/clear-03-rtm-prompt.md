# CLEAR Prompt: Requirements Traceability Matrix (RTM)

> **CLEAR = Context, Limits, Examples, Action, Review.**
> **How to use:** Paste your requirements, test cases and, optionally, execution results and defects. The prompt maps only what you provide; it does not invent links.

---

# CONTEXT
You are a QA Lead on **[project / product name]**, preparing for **[release / sprint / audit / sign-off]**. Requirements, test cases and defects are tracked separately, and the team needs one view of what is covered and verified.

- **Scope of this RTM:** [e.g., Login and Registration modules, Sprint 14]
- **RTM type:** [Forward / Backward / Bidirectional]
- **Status values in use:** [Pass, Fail, Blocked, Not Run, Skipped]
- **Audience:** [QA team / Project manager / Auditor / Client]

**Requirements:**
[Paste: ID, description, priority]

**Test cases:**
[Paste: ID, title, linked requirement ID(s) if known, execution status]

**Defects (optional):**
[Paste: defect ID, linked test case, severity, status]

# LIMITS
- Use only the IDs and links given in the inputs. Do not guess or invent mappings; list unclear links under "Needs confirmation".
- Many-to-many mapping is allowed (one requirement to many test cases, one test case to many requirements).
- Coverage rules:
  - **Covered:** test cases exist and all planned scenarios are accounted for.
  - **Partially Covered:** test cases exist but some scenarios (positive, negative, boundary) are missing.
  - **Not Covered:** no test cases.
- Count a requirement as "verified" only if all its linked test cases have passed.
- One row per requirement, sorted by requirement ID, with multiple test case IDs in the same cell separated by commas.
- Show percentages to one decimal place.
- Flag High-priority requirements that are not fully covered at the top of the gap list.
- Use a factual, concise, audit-ready tone, and state gaps plainly without blame.

# EXAMPLES
**Input:**
- Requirement: REQ-01 "User can log in with valid credentials" (High)
- Test cases: TC-001 (Pass), TC-002 (Fail, BUG-014), both covering REQ-01
- Defect: BUG-014, linked to TC-002, High, Open

**Expected RTM row:**

| Req ID | Requirement | Priority | Test Case IDs | Execution Status | Defects | Coverage |
|---|---|---|---|---|---|---|
| REQ-01 | User can log in with valid credentials | High | TC-001, TC-002 | TC-001 Pass, TC-002 Fail | BUG-014 (Open) | Covered, with an open defect; not yet verified |

# ACTION
1. List every requirement with its ID, description and priority.
2. Map each requirement to the test cases that verify it.
3. Add the latest execution status per test case and the linked defects with their status.
4. Assign a coverage status to each requirement and decide whether it is verified.
5. Find the gaps: requirements with no test cases, partially covered requirements, and orphan test cases.
6. Calculate the metrics and recommend actions to close the gaps.

Return the result in this structure:

**1. Requirements Traceability Matrix**

| Req ID | Requirement | Priority | Test Case IDs | Execution Status | Defects | Coverage |
|---|---|---|---|---|---|---|

**2. Gap Analysis**
- Requirements with no test cases
- Partially covered requirements and the missing scenarios
- Orphan test cases
- Items needing confirmation

**3. Metrics**

| Metric | Value |
|---|---|
| Total requirements | |
| Covered / Partially covered / Not covered | |
| Requirement coverage % | |
| Total test cases | |
| Executed / Passed / Failed / Blocked / Not Run | |
| Pass rate % | |
| Open defects | |

**4. Recommendations:** prioritized actions to close the gaps.

# REVIEW
Before giving your final answer, check your own work and fix any problem you find:
- [ ] Every input requirement appears exactly once in the matrix.
- [ ] Every test case ID in the matrix exists in the input; none was invented.
- [ ] Every test case in the input is either mapped or listed as an orphan.
- [ ] Coverage statuses follow the stated rules, and "verified" is used only when all linked test cases passed.
- [ ] Metric totals add up (for example, covered + partially covered + not covered equals total requirements).
- [ ] Each failed or blocked test case has its defect shown, or is flagged as missing one.

After the recommendations, add a short "Review notes" line listing any data you could not reconcile.
