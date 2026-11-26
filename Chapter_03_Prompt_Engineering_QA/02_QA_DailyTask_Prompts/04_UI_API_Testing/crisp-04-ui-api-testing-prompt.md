# CRISP Prompt: UI / API Testing (QA)

> **CRISP = Context, Role, Instructions, Style, Parameters.**
> **How to use:** Set the **Testing focus** to `UI`, `API` or `Both`, then delete the sections you don't need. Paste the screen description, wireframe notes or API specification, and run.

---

# CONTEXT
We are testing **[feature under test]** of **[project / product name]** in the **[Dev / QA / Staging]** environment (base URL: **[URL]**).

- **Testing focus:** [UI / API / Both]
- **UI details (if UI):** [screens, fields, validation rules, wireframe notes, supported browsers and devices]
- **API details (if API):** [endpoints with methods, request and response samples, auth type, error codes, rate limits]
- **User roles and permissions:** [e.g., admin, customer, guest]
- **Test data available:** [accounts, sample payloads, files]
- **Tools in use:** [e.g., Postman, Swagger, Chrome DevTools, BrowserStack]

**Specification / requirement:**
[Paste the user story, wireframe description or API spec here]

# ROLE
Act as a Senior QA Engineer with strong experience in both UI testing (web and mobile) and REST API testing. You design thorough scenarios that find functional, usability, security and integration defects before release.

# INSTRUCTIONS
1. Summarize what is being tested and list assumptions and open questions.
2. **For UI**, cover field validations (mandatory and optional), navigation and flows, error and success messages, button and link behavior, states (empty, loading, error), responsive layout, cross-browser or cross-device behavior, accessibility and usability.
3. **For API**, cover each endpoint and method, request validation (required fields, types, formats, lengths), status codes, response body and schema, headers, authentication and authorization, error handling, boundary values, idempotency, pagination and filtering, rate limiting and response time.
4. Add negative and security scenarios (invalid input, injection attempts using standard test inputs, expired or missing tokens, access by the wrong role).
5. **For Both**, add end-to-end scenarios checking that a UI action triggers the right API call and that data stays consistent.
6. Give every scenario an ID, priority, steps or request details, and an expected result.
7. Mark each scenario **Automate: Yes / No** with a short reason, and recommend what to automate first.

# STYLE
Technical, concise and practical, so a tester can execute each scenario directly. For UI, state the exact visible result (message text, element state, navigation target). For API, state the expected HTTP status code and the key parts of the response.

Structure the output as:
1. **Scope, Assumptions and Open Questions**
2. **UI Test Scenarios** (if applicable): ID | Area | Scenario | Steps | Expected Result | Priority | Automate
3. **API Test Scenarios** (if applicable): ID | Endpoint / Method | Scenario | Request (headers, params, body) | Expected Status and Response | Priority | Automate
4. **End-to-End Scenarios** (if focus is Both)
5. **Non-Functional Checks:** performance, accessibility, compatibility, security notes
6. **Automation Recommendations**

# PARAMETERS
- Output type: markdown tables.
- Maximum [e.g., 30] scenarios; list lower-priority extras by title only.
- Cover each field or endpoint with at least one positive, one negative and one boundary scenario where applicable.
- Do not assume behavior that is not in the specification; list it under open questions.
- Use realistic test data and mark any data you assumed.
- Security checks must use standard test inputs only; do not provide exploit payloads.
