# STAR Prompt: Test Case Design (QA)

> **How to use:** Paste the requirements (or the testable conditions from the Requirement Analysis prompt), fill in the placeholders, and run. Work on one feature at a time for best quality.

---

# SITUATION
You are a Senior QA Engineer on **[project / product name]**. The requirements for **[feature / module]** have been reviewed and are ready for test design.

- **Platform / environment:** [e.g., web (Chrome, Firefox), Android 14, REST API]
- **User roles:** [e.g., admin, customer, guest]
- **Business rules / constraints:** [validation rules, limits, formats, permissions]
- **Test case template:** ID, Title, Objective, Type, Priority, Requirement, Preconditions, Test Data, Steps with Expected Results, Overall Expected Result

**Requirements / acceptance criteria:**
[Paste requirements here]

# TASK
Design a complete, executable set of test cases for these requirements, so that every requirement is covered and any tester can run the cases without asking questions.

# ACTION
1. Review each requirement. If something is unclear, list it under "Assumptions / Open Questions" instead of guessing.
2. Pick suitable techniques per requirement: equivalence partitioning, boundary value analysis, decision tables, state transition, scenario-based testing, and error guessing.
3. Write test cases for positive, negative, boundary, edge and error-handling scenarios. Add non-functional cases only where the requirement implies them.
4. Keep each case atomic with one objective, independent of other cases, and written in imperative steps (one action per step) with an expected result for each step.
5. Use realistic, specific test data and mark anything you assumed.
6. Link every case to its requirement ID, and give it a type and priority (Critical = core flow or security, High = key features, Medium = secondary flows, Low = cosmetic or rare).
7. Combine cases that differ only by data into one case with a data table, and avoid duplicates.
8. Use the ID format `TC-[MODULE]-[NNN]`, include at least one negative and one boundary case for every requirement with inputs or limits, and produce at most [e.g., 25] cases (list any remaining scenarios by title only).
9. Do not invent business rules that are not in the requirements.

# RESULT
Return:

**1. Assumptions / Open Questions**

**2. Test Case Summary Table**

| ID | Title | Type | Priority | Requirement | Technique |
|---|---|---|---|---|---|

**3. Detailed Test Cases.** For each, use this layout:
- **ID / Title:**
- **Objective:**
- **Type / Priority:**
- **Requirement:**
- **Preconditions:**
- **Test Data:**
- **Steps:** a table with columns `#`, `Action`, `Expected Result`
- **Overall Expected Result:**

**4. Coverage Summary:** requirements covered, requirements not covered (and why), and counts by type and priority.

Write in a clear, precise and neutral tone for a tester who has never seen the feature.
