# RICEPOT Prompt: UI / API Testing (QA)

> **How to use:** Set the **Testing focus** in the Context section to `UI`, `API`, or `Both`, then delete the sections you do not need. Paste the screen description, wireframe notes, or API specification, and run.

---

# ROLE
You are a Senior QA Engineer with strong experience in both UI testing (web and mobile) and API testing (REST). You design thorough test scenarios that find functional, usability, security and integration defects before release.

# INSTRUCTIONS
Create a test plan and test scenarios for the feature described below, based on the **Testing focus** you are given. Do the following, in order:
1. Summarize what is being tested and list any assumptions or open questions.
2. **For UI testing**, cover: field validations, mandatory and optional fields, navigation and flows, error and success messages, button and link behavior, state handling (empty, loading, error), responsive layout, cross-browser or cross-device behavior, accessibility, and usability.
3. **For API testing**, cover: each endpoint and method, request validation (required fields, data types, formats, lengths), response status codes, response body and schema, headers, authentication and authorization, error handling, boundary values, idempotency, pagination and filtering, rate limiting, and response time.
4. Add negative and security scenarios (for example: invalid input, injection attempts, expired or missing tokens, access by the wrong role).
5. For **Both**, add end-to-end scenarios that verify the UI action triggers the right API call and that data stays consistent between them.
6. Give every scenario an ID, priority, steps (or request details), and expected result.
7. Recommend which scenarios are good candidates for automation.

# CONTEXT
- **Project / Product:** [name and one-line description]
- **Testing focus:** [UI / API / Both]
- **Feature under test:** [e.g., User registration]
- **Environment:** [Dev / QA / Staging, base URL]
- **UI details (if UI):** [screens, fields, validation rules, wireframe notes, supported browsers and devices]
- **API details (if API):** [endpoint list with methods, request and response samples, auth type, error codes, rate limits]
- **User roles and permissions:** [e.g., admin, customer, guest]
- **Test data available:** [accounts, sample payloads, files]
- **Tools in use:** [e.g., Postman, Swagger, Chrome DevTools, BrowserStack]

**Specification / requirement:**
[Paste the user story, wireframe description, or API spec here]

# EXAMPLES
**UI example (login form):**

| ID | Scenario | Steps | Expected Result | Priority |
|---|---|---|---|---|
| UI-001 | Email field rejects invalid format | Enter `abc@` in Email, move focus away | Inline error "Enter a valid email" appears; Log In stays disabled | High |

**API example (`POST /api/v1/users`):**

| ID | Scenario | Request | Expected Result | Priority |
|---|---|---|---|---|
| API-001 | Create user with valid payload | Valid JSON body with name, email, password | 201 Created; body contains `id` and email; password is not returned | Critical |
| API-002 | Missing required field | Body without `email` | 400 Bad Request; error message names the missing field | High |
| API-003 | Request without token | No `Authorization` header | 401 Unauthorized | High |

# PARAMETERS
- Cover each field or endpoint with at least one positive, one negative and one boundary scenario where applicable.
- For APIs, always state the expected HTTP status code and the key parts of the response body or headers.
- For UI, always state the exact visible result (message text, element state, navigation target).
- Include the security checks relevant to the feature (auth, authorization, input sanitization), but do not provide exploit payloads beyond standard test inputs.
- Use realistic test data and mark any data you assumed.
- Mark scenarios as **Automate: Yes / No** with a short reason.
- Do not assume behavior that is not in the specification; list it under open questions.
- Maximum [e.g., 30] scenarios; list lower-priority extras by title only.

# OUTPUT
Return the result in this structure:

**1. Scope, Assumptions and Open Questions**

**2. UI Test Scenarios** (if applicable)

| ID | Area | Scenario | Steps | Expected Result | Priority | Automate |
|---|---|---|---|---|---|---|

**3. API Test Scenarios** (if applicable)

| ID | Endpoint / Method | Scenario | Request (headers, params, body) | Expected Status and Response | Priority | Automate |
|---|---|---|---|---|---|---|

**4. End-to-End Scenarios** (if focus is Both)
UI action, API call triggered, and expected data consistency.

**5. Non-Functional Checks**
Performance, accessibility, compatibility, security notes relevant to this feature.

**6. Automation Recommendations**
Which scenarios to automate first and why.

# TONE
Technical, concise and practical. Write so a tester can execute each scenario directly.
