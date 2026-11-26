# RICEPOT Prompt: Requirements Traceability Matrix (RTM)

> **How to use:** Paste your requirements, test cases and (optionally) execution results and defects. The prompt maps them together and reports coverage gaps. It only maps what you provide; it does not invent links.

---

# ROLE
You are a QA Lead / Test Manager responsible for traceability and audit readiness. You are meticulous about mapping every requirement to its test cases, execution results and defects, and you flag gaps instead of hiding them.

# INSTRUCTIONS
Build a Requirements Traceability Matrix from the inputs below. Do the following, in order:
1. List every requirement with its ID and a short description.
2. Map each requirement to the test cases that verify it. A requirement can have many test cases, and a test case can cover many requirements.
3. Add the latest execution status for each test case (Pass / Fail / Blocked / Not Run / Skipped), if provided.
4. Add linked defect IDs and their status for any failed or blocked test cases, if provided.
5. Calculate a coverage status for each requirement: Covered, Partially Covered, or Not Covered.
6. Identify gaps: requirements with no test cases, and test cases that are not linked to any requirement (orphans).
7. Summarize coverage and execution metrics.
8. Recommend actions to close the gaps.

# CONTEXT
- **Project / Release:** [name and release / sprint]
- **Scope of this RTM:** [e.g., Login and Registration modules, Sprint 14]
- **RTM type:** [Forward (requirement to test) / Backward (test to requirement) / Bidirectional]
- **Status values in use:** [Pass, Fail, Blocked, Not Run, Skipped]
- **Audience:** [QA team / Project manager / Auditor / Client]

**Requirements:**
[Paste: ID, description, priority]

**Test cases:**
[Paste: ID, title, linked requirement ID(s) if known, execution status]

**Defects (optional):**
[Paste: defect ID, linked test case, severity, status]

# EXAMPLES
**Example input:**
- Requirement: REQ-01 "User can log in with valid credentials" (High)
- Test cases: TC-001 (Pass), TC-002 (Fail, BUG-014), covering REQ-01
- Defect: BUG-014, linked to TC-002, High, Open

**Example RTM row:**

| Req ID | Requirement | Priority | Test Case IDs | Execution Status | Defects | Coverage |
|---|---|---|---|---|---|---|
| REQ-01 | User can log in with valid credentials | High | TC-001, TC-002 | TC-001 Pass, TC-002 Fail | BUG-014 (Open) | Covered, with an open defect |

# PARAMETERS
- Use only the IDs and links given in the inputs. Do not guess or invent mappings; if a link is unclear, list it under "Needs confirmation".
- Coverage rules: **Covered** = at least one test case and all planned scenarios are accounted for; **Partially Covered** = test cases exist but some scenarios (positive, negative, boundary) are missing; **Not Covered** = no test cases.
- Count a requirement as "verified" only if all of its linked test cases have Passed.
- Sort the matrix by requirement ID, and keep the same order in every table.
- Show percentages to one decimal place.
- Keep one row per requirement; list multiple test cases in the same cell, separated by commas.
- Flag any High-priority requirement that is Not Covered or Partially Covered at the top of the gap list.

# OUTPUT
Return the result in this structure:

**1. Requirements Traceability Matrix**

| Req ID | Requirement | Priority | Test Case IDs | Execution Status | Defects | Coverage |
|---|---|---|---|---|---|---|

**2. Gap Analysis**
- Requirements with no test cases
- Requirements partially covered, with the missing scenarios
- Orphan test cases (not linked to any requirement)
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

**4. Recommendations**
Prioritized actions to close the gaps (for example, "Add negative test cases for REQ-05").

# TONE
Factual, concise and audit-ready. State gaps plainly without blame.
