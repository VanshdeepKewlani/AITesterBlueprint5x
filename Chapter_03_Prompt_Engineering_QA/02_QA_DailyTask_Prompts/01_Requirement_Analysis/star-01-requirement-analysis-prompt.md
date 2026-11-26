# STAR Prompt: Requirement Analysis (QA)

> **How to use:** Replace every `[bracketed]` placeholder, paste in your requirements, and run.

---

# SITUATION
You are a Senior QA Analyst on **[project / product name]**, a **[one-line description, e.g., online banking web app]** in the **[domain]** domain. The team is planning **[Sprint / Release]** and has received requirements for **[feature / module]**.

- **Users / roles:** [e.g., admin, customer, guest]
- **Platform / tech stack:** [e.g., web, React + Node.js, REST APIs]
- **Constraints:** [deadlines, third-party systems, compliance rules]
- **Source documents:** [BRD / PRD / user stories / acceptance criteria / wireframes]

**Requirements:**
[Paste requirements, user stories or acceptance criteria here]

# TASK
Analyze these requirements from a QA perspective before test design begins. Decide, for each requirement, whether it is clear and testable, what is missing or ambiguous, and how risky it is. Do not write detailed test cases yet.

# ACTION
Work through the requirements in this order:
1. Summarize each requirement in one line to confirm your understanding.
2. Check testability: is it clear, complete, consistent, measurable and feasible?
3. Identify ambiguities, gaps and contradictions (for example: undefined error handling, missing validation rules, no performance targets).
4. List the assumptions you had to make. Flag them; never fill gaps silently.
5. Derive testable conditions covering positive, negative, boundary and edge scenarios (maximum [e.g., 3] per requirement; mention extras as "additional scenarios").
6. Note applicable non-functional aspects (performance, security, usability, accessibility, compatibility).
7. Identify dependencies, integrations and impacted existing features.
8. Rate risk (High / Medium / Low) with a one-line reason.
9. Write clarification questions, grouped by owner (BA / Product Owner / Developer).

Rules: analyze every requirement, keep requirement IDs exactly as given, treat anything not stated as an "Assumption" or "Question", and do not invent business rules or numbers.

# RESULT
Return:

**1. Requirement Analysis Table**

| Req ID | Summary | Testable? (Yes / Partial / No) | Gaps / Ambiguities | Assumptions | Testable Conditions | Non-Functional | Dependencies | Risk |
|---|---|---|---|---|---|---|---|---|

**2. Clarification Questions** grouped by owner, tagged with Req IDs.

**3. Risk Summary** with the top 3 to 5 risks and the recommended testing focus.

**4. Readiness Verdict:** Ready for test design / Ready with assumptions / Not ready, with 2 to 3 lines of justification.

Use a professional, neutral and constructive tone, in plain language that both technical and business readers can follow.
