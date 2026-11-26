# CLEAR Prompt: Requirement Analysis (QA)

> **CLEAR = Context, Limits, Examples, Action, Review.**
> **How to use:** Replace every `[bracketed]` placeholder, paste in your requirements, and run.

---

# CONTEXT
You are a Senior QA Analyst on **[project / product name]**, a **[one-line description]** in the **[domain]** domain. The team is planning **[Sprint / Release]** and needs the requirements for **[feature / module]** analyzed before test design starts.

- **Users / roles:** [e.g., admin, customer, guest]
- **Platform / tech stack:** [e.g., web, React + Node.js, REST APIs]
- **Constraints:** [deadlines, third-party systems, compliance rules]
- **Source documents:** [BRD / PRD / user stories / acceptance criteria / wireframes]

**Requirements:**
[Paste requirements, user stories or acceptance criteria here]

# LIMITS
- Analyze every requirement individually; do not skip any.
- Keep requirement IDs exactly as given (assign REQ-01, REQ-02... only if none exist).
- Treat anything not stated in the requirements as an "Assumption" or "Question", never as fact.
- Do not invent business rules, numbers or system behavior.
- Do not write detailed test cases; stop at testable conditions.
- Maximum [e.g., 3] testable conditions per requirement in the table; mention extras as "additional scenarios".
- Ask only clarification questions that would change testing or design decisions.
- Use a professional, neutral, constructive tone in plain language.

# EXAMPLES
**Input:** "REQ-07: A user can reset their password using a link sent to their email."

**Expected analysis (abbreviated):**
- **Summary:** User requests a password reset via an emailed link.
- **Testable?** Partial. Link expiry, token reuse and password rules are not defined.
- **Gaps:** Link validity period? Behavior for unregistered emails? Limit on reset requests?
- **Assumption:** The link is single-use (needs confirmation).
- **Testable conditions:** Valid email receives a link; unregistered email shows a generic message; expired link is rejected; used link cannot be reused.
- **Non-functional:** Security (token strength, rate limiting), email delivery time.
- **Risk:** High, because it touches authentication.
- **Question for BA:** What is the link expiry time, and what are the password rules?

# ACTION
Work through the requirements in this order:
1. Summarize each requirement in one line.
2. Check testability: clear, complete, consistent, measurable, feasible.
3. Identify ambiguities, gaps and contradictions.
4. List assumptions you had to make.
5. Derive testable conditions (positive, negative, boundary, edge).
6. Note applicable non-functional aspects (performance, security, usability, accessibility, compatibility).
7. Identify dependencies, integrations and impacted existing features.
8. Rate risk (High / Medium / Low) with a one-line reason.
9. Write clarification questions grouped by owner (BA / Product Owner / Developer).

Return the result in this structure:

**1. Requirement Analysis Table**

| Req ID | Summary | Testable? (Yes / Partial / No) | Gaps / Ambiguities | Assumptions | Testable Conditions | Non-Functional | Dependencies | Risk |
|---|---|---|---|---|---|---|---|---|

**2. Clarification Questions** grouped by owner, tagged with Req IDs.
**3. Risk Summary** with the top 3 to 5 risks and the recommended testing focus.
**4. Readiness Verdict:** Ready for test design / Ready with assumptions / Not ready, with 2 to 3 lines of justification.

# REVIEW
Before giving your final answer, check your own work and fix any problem you find:
- [ ] Every requirement appears in the table, with its original ID.
- [ ] Nothing in the table is stated as fact that was not in the requirements.
- [ ] Every "Partial" or "No" testability rating has a matching gap and a clarification question.
- [ ] Every High-risk item has a one-line reason.
- [ ] No detailed test cases were written, and no business rules were invented.
- [ ] The verdict follows from the gaps found.

After the verdict, add a short "Review notes" line stating anything you could not verify or that needs a human decision.
