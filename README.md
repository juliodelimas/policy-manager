# Policy Manager

A REST API for insurance policy requests, built with Node.js and Express.

## Stack

- **Runtime:** Node.js
- **Framework:** Express
- **Language:** JavaScript
- **Tests:** Jest + Supertest

## Project Structure

```
policy-manager/
├── src/
│   ├── routes/
│   │   └── policyRequestRoutes.js
│   ├── controllers/
│   │   └── policyRequestController.js
│   ├── middlewares/
│   │   ├── validatePersonalData.js
│   │   └── validateEligibility.js
│   ├── store/
│   │   └── policyRequestStore.js
│   └── app.js
├── tests/
│   └── policyRequest.test.js
├── swagger.yaml
├── package.json
└── README.md
```

## Getting Started

```bash
npm install       # Install dependencies
npm run dev       # Start development server (nodemon)
npm start         # Start production server
npm test          # Run unit tests
```

The server runs on port `3000` by default. Set the `PORT` environment variable to change it.

## API Documentation

Interactive Swagger UI is available at:

```
http://localhost:3000/api-docs
```

The OpenAPI spec is maintained in `swagger.yaml` at the project root.

## API Reference

### POST /policy-requests

Submit a new insurance policy request.

**Request body:**

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| fullName | string | yes | Min 5 characters |
| dateOfBirth | string (YYYY-MM-DD) | yes | Customer must be 18+ |
| email | string | yes | Valid email format |
| phone | string | yes | Digits, `+`, `-`, `(`, `)`, spaces |
| documentNumber | string | yes | Alphanumeric, 6–14 characters |
| policyType | string | yes | One of: `Life`, `Auto`, `Home` |
| annualIncome | number | yes | Must be greater than 0 |
| coverageAmount | number | yes | Must be greater than 10000 |
| smoker | boolean | no | Affects Life policy status |

**Example request:**
```json
{
  "fullName": "John Doe",
  "dateOfBirth": "1990-06-15",
  "email": "john@example.com",
  "phone": "+1 (555) 123-4567",
  "documentNumber": "ABC12345",
  "policyType": "Life",
  "annualIncome": 50000,
  "smoker": false,
  "coverageAmount": 500000
}
```

**Responses:**
- `201 Created` — request accepted, returns full policy request with `id` and `status`
- `400 Bad Request` — validation errors
- `422 Unprocessable Entity` — eligibility rule violations

---

### GET /policy-requests

Returns a list of all submitted policy requests.

**Response:** `200 OK`
```json
[
  {
    "id": "uuid",
    "fullName": "John Doe",
    "policyType": "Life",
    "status": "APPROVED"
  }
]
```

---

### GET /policy-requests/:id

Returns a single policy request by ID.

**Responses:**
- `200 OK` — full policy request object
- `404 Not Found` — no request found with that ID

---

## Business Rules

### Eligibility

| Rule | Outcome |
|------|---------|
| Customer age < 18 | Rejected (400) |
| Life policy + age > 65 | Rejected (422) |
| Life policy + coverageAmount > 20× annualIncome | Rejected (422) |
| Life policy + smoker = true | Accepted with status `PENDING_REVIEW` |

### Statuses

| Status | Description |
|--------|-------------|
| `APPROVED` | Request meets all criteria |
| `PENDING_REVIEW` | Life policy with smoker flag |
| `REJECTED` | Request does not meet eligibility rules |
