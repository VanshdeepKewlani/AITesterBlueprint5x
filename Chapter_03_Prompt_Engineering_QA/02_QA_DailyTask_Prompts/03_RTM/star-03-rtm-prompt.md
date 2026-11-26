# STAR Prompt: Requirements Traceability Matrix (RTM)

> **How to use:** Paste your requirements, test cases and, optionally, execution results and defects. The prompt maps only what you provide; it does not invent links.

---

# SITUATION
You are a QA Lead on **[project / product name]**, preparing for **[release / sprint / audit / sign-off]**. Requirements, test cases and defects exist in separate places, and nobody can yet say which requirements are fully verified.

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

# TASK
Build a Requirements Traceability Matrix that links each requirement to its test cases, execution status and defects, and show where coverage is missing.

# ACTION
1. List every requirement with its ID, description and priority.
2. Map each requirement to the test cases that verify it (many-to-many is allowed). Use only the IDs and links provided; if a link is unclear, list it under "Needs confirmation" instead of guessing.
3. Add the latest execution status for each test case and the linked defects with their status.
4. Assign a coverage status to each requirement:
   - **Covered:** test cases exist and all planned scenarios are accounted for.
   - **Partially Covered:** test cases exist, but some scenarios (positive, negative, boundary) are missing.
   - **Not Covered:** no test cases.
5. Count a requirement as "verified" only if all its linked test cases have passed.
6. Find the gaps: requirements with no test cases, and orphan test cases not linked to any requirement.
7. Calculate the metrics (percentages to one decimal place) and recommend actions to close the gaps.
8. Keep one row per requirement, sorted by requirement ID, and flag High-priority requirements that are not fully covered at the top of the gap list.

# RESULT
Return:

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

**4. Recommendations:** prioritized actions to close the gaps (for example, "Add negative test cases for REQ-05").

Keep the tone factual, concise and audit-ready, and state gaps plainly without blame.
