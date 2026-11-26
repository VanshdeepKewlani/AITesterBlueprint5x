# CLEAR Prompt: UI / API Testing (QA)

> **CLEAR = Context, Limits, Examples, Action, Review.**
> **How to use:** Set the **Testing focus** to `UI`, `API` or `Both`, then delete the sections you don't need. Paste the screen description, wireframe notes or API specification, and run.

---

# CONTEXT
You are a Senior QA Engineer on **[project / product name]**, testing **[feature under test]** in the **[Dev / QA / Staging]** environment (base URL: **[URL]**).

- **Testing focus:** [UI / API / Both]
- **UI details (if UI):** [screens, fields, validation rules, wireframe notes, supported browsers and devices]
- **API details (if API):** [endpoints with methods, request and response samples, auth type, error codes, rate limits]
- **User roles and permissions:** [e.g., admin, customer, guest]
- **Test data available:** [accounts, sample payloads, files]
- **Tools in use:** [e.g., Postman, Swagger, Chrome DevTools, BrowserStack]

**Specification / requirement:**
[Paste the user story, wireframe description or API spec here]

# LIMITS
- Do not assume behavior that is not in the specification; list it under open questions.
- Cover each field or endpoint with at least one positive, one negative and one boundary scenario where applicable.
- For UI, state the exact visible result (message text, element state, navigation target).
- For API, state the expected HTTP status code and the key parts of the response body or headers.
- Include security checks relevant to the feature (authentication, authorization, input sanitization) using standard test inputs only; do not provide exploit payloads.
- Use realistic test data and mark any data you assumed.
- Mark each scenario **Automate: Yes / No** with a short reason.
- Maximum [e.g., 30] scenarios; list lower-priority extras by title only.
- Use a technical, concise, practical tone so a tester can execute each scenario directly.

# EXAMPLES
**UI example (login form):**

| ID | Scenario | Steps | Expected Result | Priority |
|---|---|---|---|---|
| UI-001 | Email field rejects invalid format | Enter `abc@` in Email, move focus away | Inline error "Enter a valid email" appears; Log In stays disabled | High |

**API example (`POST /api/v1/users`):**

| ID | Scenario | Request | Expected Result | Priority |
|---|---|---|---|---|
| API-001 | Create user with valid payload | Valid JSON body with name, email, password | 201 Created; body contains `id` and email; password is not returned | Critical |
| API-002 | Missing required field | Body without `email` | 400 Bad Request; error names the missing field | High |
| API-003 | Request without token | No `Authorization` header | 401 Unauthorized | High |

# ACTION
1. Summarize what is being tested and list assumptions and open questions.
2. **For UI**, cover field validations, mandatory and optional fields, navigation and flows, messages, button and link behavior, states (empty, loading, error), responsive layout, cross-browser or cross-device behavior, accessibility and usability.
3. **For API**, cover each endpoint and method, request validation, status codes, response body and schema, headers, authentication and authorization, error handling, boundary values, idempotency, pagination and filtering, rate limiting and response time.
4. Add negative and security scenarios (invalid input, injection attempts, expired or missing tokens, access by the wrong role).
5. **For Both**, add end-to-end scenarios checking that a UI action triggers the right API call and that data stays consistent.
6. Give every scenario an ID, priority, steps or request details, and expected result, and recommend what to automate first.

Return the result in this structure:

**1. Scope, Assumptions and Open Questions**

**2. UI Test Scenarios** (if applicable)

| ID | Area | Scenario | Steps | Expected Result | Priority | Automate |
|---|---|---|---|---|---|---|

**3. API Test Scenarios** (if applicable)

| ID | Endpoint / Method | Scenario | Request (headers, params, body) | Expected Status and Response | Priority | Automate |
|---|---|---|---|---|---|---|

**4. End-to-End Scenarios** (if focus is Both)

**5. Non-Functional Checks:** performance, accessibility, compatibility and security notes.

**6. Automation Recommendations:** which scenarios to automate first, and why.

# REVIEW
Before giving your final answer, check your own work and fix any problem you find:
- [ ] Every field (UI) or endpoint and method (API) from the specification has scenarios.
- [ ] Each has positive, negative and boundary coverage where applicable.
- [ ] Every API scenario states an HTTP status code; every UI scenario states an exact visible result.
- [ ] Authentication, authorization and input-validation checks are present where relevant.
- [ ] No behavior was assumed beyond the specification; unclear points are listed as open questions.
- [ ] Every scenario has an ID, priority and Automate flag, and the scenario count is within the limit.

After the recommendations, add a short "Review notes" line listing any gaps in the specification that limited the testing.
