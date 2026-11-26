# CRISP Prompt: Requirements Traceability Matrix (RTM)

> **CRISP = Context, Role, Instructions, Style, Parameters.**
> **How to use:** Paste your requirements, test cases and, optionally, execution results and defects. The prompt maps only what you provide; it does not invent links.

---

# CONTEXT
We are working on **[project / product name]**, preparing for **[release / sprint / audit / sign-off]**. Requirements, test cases and defects are tracked in separate places, and the team needs one view of what is covered and verified.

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

# ROLE
Act as a QA Lead / Test Manager responsible for traceability and audit readiness. You are meticulous about mapping every requirement to its test cases, results and defects, and you flag gaps instead of hiding them.

# INSTRUCTIONS
1. List every requirement with its ID, description and priority.
2. Map each requirement to the test cases that verify it (many-to-many is allowed). If a link is unclear, list it under "Needs confirmation" instead of guessing.
3. Add the latest execution status per test case, and the linked defects with their status.
4. Assign a coverage status to each requirement:
   - **Covered:** test cases exist and all planned scenarios are accounted for.
   - **Partially Covered:** test cases exist but some scenarios (positive, negative, boundary) are missing.
   - **Not Covered:** no test cases.
5. Count a requirement as "verified" only if all its linked test cases have passed.
6. Find the gaps: requirements with no test cases, partially covered requirements, and orphan test cases (not linked to any requirement).
7. Calculate the metrics and recommend actions to close the gaps.

# STYLE
Factual, concise and audit-ready. State gaps plainly without blame.

Structure the output as:
1. **Requirements Traceability Matrix** with columns: Req ID | Requirement | Priority | Test Case IDs | Execution Status | Defects | Coverage
2. **Gap Analysis:** requirements with no test cases, partially covered requirements and their missing scenarios, orphan test cases, items needing confirmation
3. **Metrics** table: total requirements; covered / partially covered / not covered; requirement coverage %; total test cases; executed / passed / failed / blocked / not run; pass rate %; open defects
4. **Recommendations:** prioritized actions to close the gaps

# PARAMETERS
- Output type: markdown tables plus short lists.
- Use only the IDs and links given in the inputs; never invent mappings or IDs.
- One row per requirement, sorted by requirement ID, with multiple test case IDs in one cell separated by commas.
- Show percentages to one decimal place.
- Flag High-priority requirements that are not fully covered at the top of the gap list.
- Make sure metric totals add up (covered + partially covered + not covered = total requirements).
