# CLEAR Prompt: Test Case Design (QA)

> **CLEAR = Context, Limits, Examples, Action, Review.**
> **How to use:** Paste the requirements (or the testable conditions from the Requirement Analysis prompt), fill in the placeholders, and run. Work on one feature at a time.

---

# CONTEXT
You are a Senior QA Engineer on **[project / product name]**. The requirements for **[feature / module]** have been reviewed and are ready for test design.

- **Platform / environment:** [e.g., web (Chrome, Firefox), Android 14, REST API]
- **User roles:** [e.g., admin, customer, guest]
- **Business rules / constraints:** [validation rules, limits, formats, permissions]
- **Test case template:** ID, Title, Objective, Type, Priority, Requirement, Preconditions, Test Data, Steps with Expected Results, Overall Expected Result

**Requirements / acceptance criteria:**
[Paste requirements here]

# LIMITS
- One objective per test case; keep cases atomic and independent of each other.
- Include at least one negative and one boundary case for every requirement that has inputs or limits.
- Do not duplicate cases; combine cases that differ only by data into one case with a data table.
- Use realistic, specific test data and mark any data you assumed.
- Priority guide: Critical = core flow or security; High = key features; Medium = secondary flows; Low = cosmetic or rare.
- Use the ID format `TC-[MODULE]-[NNN]` and requirement IDs exactly as given.
- Write steps in the imperative form, one action per step, each with an expected result.
- Maximum [e.g., 25] test cases; list any remaining scenarios by title only.
- Do not invent business rules that are not in the requirements; put unclear points under "Assumptions / Open Questions".
- Use a clear, precise, neutral tone, written for a tester who has never seen the feature.

# EXAMPLES
**Requirement:** "REQ-AUTH-01: A registered user can log in with a valid email and password. After 5 failed attempts the account is locked for 15 minutes."

| Field | TC-AUTH-001 | TC-AUTH-002 |
|---|---|---|
| **Title** | Successful login with valid credentials | Account locks after 5 failed attempts |
| **Objective** | Verify a registered user can log in | Verify lockout triggers on the 5th failure |
| **Type / Priority** | Functional / Critical | Negative / High |
| **Requirement** | REQ-AUTH-01 | REQ-AUTH-01 |
| **Preconditions** | Active account `qa.user@example.com` exists | Active account exists and is not locked |
| **Test Data** | Valid email and password | Valid email, wrong password (5 times) |
| **Steps** | 1. Open login page, expect form shown. 2. Enter valid credentials, expect fields accept input. 3. Click Log In, expect redirect to dashboard. | 1. Enter wrong password 5 times, expect an error each time. 2. On the 5th attempt, expect "account locked" message. 3. Enter the correct password, expect login still blocked. |
| **Expected Result** | User lands on dashboard | Account stays locked for 15 minutes |

# ACTION
1. Review each requirement and list anything unclear under "Assumptions / Open Questions".
2. Choose suitable techniques per requirement: equivalence partitioning, boundary value analysis, decision tables, state transition, scenario-based testing, error guessing.
3. Write test cases for positive, negative, boundary, edge and error-handling scenarios; add non-functional cases only where the requirement implies them.
4. Link every case to its requirement ID, and assign a type and priority.
5. Finish with a coverage summary.

Return the result in this structure:

**1. Assumptions / Open Questions**

**2. Test Case Summary Table**

| ID | Title | Type | Priority | Requirement | Technique |
|---|---|---|---|---|---|

**3. Detailed Test Cases.** For each:
- **ID / Title:**
- **Objective:**
- **Type / Priority:**
- **Requirement:**
- **Preconditions:**
- **Test Data:**
- **Steps:** a table with columns `#`, `Action`, `Expected Result`
- **Overall Expected Result:**

**4. Coverage Summary:** requirements covered, requirements not covered (and why), and counts by type and priority.

# REVIEW
Before giving your final answer, check your own work and fix any problem you find:
- [ ] Every requirement has at least one test case, or is listed as not covered with a reason.
- [ ] Every requirement with inputs or limits has a negative and a boundary case.
- [ ] Every step has an expected result, and every case has a requirement ID, type and priority.
- [ ] No two cases are duplicates, and no case depends on another.
- [ ] No business rules were invented, and assumed test data is marked.
- [ ] The summary table, detailed cases and coverage counts agree with each other.

After the coverage summary, add a short "Review notes" line with any remaining risks or open questions.
