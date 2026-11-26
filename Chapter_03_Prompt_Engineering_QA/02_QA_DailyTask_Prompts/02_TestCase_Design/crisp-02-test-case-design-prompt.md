# CRISP Prompt: Test Case Design (QA)

> **CRISP = Context, Role, Instructions, Style, Parameters.**
> **How to use:** Paste the requirements (or the testable conditions from the Requirement Analysis prompt), fill in the placeholders, and run. Work on one feature at a time.

---

# CONTEXT
We are working on **[project / product name]**. The requirements for **[feature / module]** have been reviewed and are ready for test design.

- **Platform / environment:** [e.g., web (Chrome, Firefox), Android 14, REST API]
- **User roles:** [e.g., admin, customer, guest]
- **Business rules / constraints:** [validation rules, limits, formats, permissions]
- **Test case template:** ID, Title, Objective, Type, Priority, Requirement, Preconditions, Test Data, Steps with Expected Results, Overall Expected Result

**Requirements / acceptance criteria:**
[Paste requirements here]

# ROLE
Act as a Senior QA Engineer who specializes in test design. You apply formal techniques and write clear, atomic test cases that any tester can execute without asking questions.

# INSTRUCTIONS
1. Review each requirement. If something is unclear, list it under "Assumptions / Open Questions" instead of guessing.
2. Choose suitable techniques per requirement: equivalence partitioning, boundary value analysis, decision tables, state transition, scenario-based testing and error guessing.
3. Write test cases for positive, negative, boundary, edge and error-handling scenarios. Add non-functional cases (security, usability, performance, accessibility) only where the requirement implies them.
4. Give each case a unique ID, a clear title, one objective, preconditions, test data, numbered steps and an expected result for each step.
5. Link every case to its requirement ID, and assign a type and priority.
6. Finish with a coverage summary of requirements covered and techniques used.

# STYLE
Clear, precise and neutral, written for a tester who has never seen the feature. Use the imperative form for steps ("Click Submit"), one action per step.

Structure the output as:
1. **Assumptions / Open Questions**
2. **Test Case Summary Table** with columns: ID | Title | Type | Priority | Requirement | Technique
3. **Detailed Test Cases**, each with: ID / Title, Objective, Type / Priority, Requirement, Preconditions, Test Data, Steps (table with `#`, `Action`, `Expected Result`), Overall Expected Result
4. **Coverage Summary:** requirements covered, not covered (and why), and counts by type and priority

# PARAMETERS
- Output type: markdown tables and structured lists.
- Maximum [e.g., 25] test cases; list any remaining scenarios by title only.
- One objective per case; cases must be atomic and independent of each other.
- Include at least one negative and one boundary case for every requirement with inputs or limits.
- No duplicates; combine cases that differ only by data into one case with a data table.
- Use realistic, specific test data and mark any data you assumed.
- Priority guide: Critical = core flow or security; High = key features; Medium = secondary flows; Low = cosmetic or rare.
- ID format: `TC-[MODULE]-[NNN]`; use requirement IDs exactly as given.
- Do not invent business rules that are not in the requirements.
