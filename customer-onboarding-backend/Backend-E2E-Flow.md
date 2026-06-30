# Bank Customer Onboarding - Backend End-to-End Flow Document

## Scope
This document is generated from backend controllers, DTOs, services, and global error handlers under `customer-onboarding-backend/src/main/java`.

Base URL: `/api/v1`

---

## Common Response Envelope

### Success/Business Error Envelope (`ApiResponse<T>`)
Most APIs return:

```json
{
  "success": true,
  "status": 200,
  "message": "...",
  "timestamp": "2026-06-25T12:34:56Z",
  "requestId": "uuid",
  "data": {},
  "errors": []
}
```

`errors` is usually present only for validation/business failures.

### Auth/Security Failure Envelope
For unauthenticated/forbidden requests (Spring Security handlers):

```json
{
  "success": false,
  "status": 401,
  "message": "Unauthorized"
}
```

```json
{
  "success": false,
  "status": 403,
  "message": "Access Denied"
}
```

---

## Customer Flows

## 1) Flow Name: Customer Login (Generate OTP)
### Endpoint/URL
- `POST /api/v1/customer/auth/login`

### Request + Auth
- Auth: Not required
- Body:
```json
{
  "mobileNumber": "9876543210"
}
```
- Validation:
  - required
  - exactly 10 digits

### Response - Success and Failure
- Success (`200`):
```json
{
  "success": true,
  "status": 200,
  "message": "OTP sent successfully.",
  "data": {
    "otp": "123456",
    "mobileNumber": "9876543210",
    "expiryInSeconds": 120
  }
}
```
- Failure:
  - `400` validation failed

---

## 2) Flow Name: Customer Verify OTP
### Endpoint/URL
- `POST /api/v1/customer/auth/verify-otp`

### Request + Auth
- Auth: Not required
- Body:
```json
{
  "mobileNumber": "9876543210",
  "otp": "123456"
}
```

### Response - Success and Failure
- Success (`200`):
```json
{
  "success": true,
  "status": 200,
  "message": "Login successful.",
  "data": {
    "accessToken": "<jwt>",
    "tokenType": "Bearer",
    "expiresIn": 3600,
    "customerNumber": "9876543210",
    "isNewCustomer": false
  }
}
```
- Failure:
  - `400` validation failed
  - `401` invalid OTP (`errors[].field = "otp"`)

---

## 3) Flow Name: Customer Logout
### Endpoint/URL
- `POST /api/v1/customer/auth/logout`

### Request + Auth
- Auth: Not required
- Body: none

### Response - Success and Failure
- Success (`200`):
```json
{
  "success": true,
  "status": 200,
  "message": "Logged out successfully."
}
```
- Failure:
  - Typically none business-specific

---

## 4) Flow Name: Generate Aadhaar OTP
### Endpoint/URL
- `POST /api/v1/customer/aadhaar/generate-otp`

### Request + Auth
- Auth: Required (`Authorization: Bearer <customer-token>`)
- Body:
```json
{
  "aadhaarNumber": "123412341234"
}
```
- Validation: 12 digits

### Response - Success and Failure
- Success (`200`):
```json
{
  "success": true,
  "status": 200,
  "message": "OTP generated successfully.",
  "data": {
    "mobileNumber": "9876543210",
    "aadhaarNumber": "123412341234",
    "otp": "123456",
    "expiryInSeconds": 120
  }
}
```
- Failure:
  - `401` Unauthorized (missing/invalid token)
  - `400` validation failed
  - `409` Aadhaar already verified (`errors[].field = "aadhaar"`)

---

## 5) Flow Name: Verify Aadhaar OTP
### Endpoint/URL
- `POST /api/v1/customer/aadhaar/verify-otp`

### Request + Auth
- Auth: Required (`Bearer customer token`)
- Body:
```json
{
  "aadhaarNumber": "123412341234",
  "otp": "123456"
}
```

### Response - Success and Failure
- Success (`200`):
```json
{
  "success": true,
  "status": 200,
  "message": "Aadhaar verified successfully.",
  "data": {
    "mobileNumber": "9876543210",
    "aadhaarNumber": "123412341234",
    "aadhaarVerified": true
  }
}
```
- Failure:
  - `401` invalid Aadhaar OTP (`errors[].field = "otp"`)
  - `400` validation failed
  - `401` Unauthorized (missing/invalid token)

---

## 6) Flow Name: Create KYC Application
### Endpoint/URL
- `POST /api/v1/customer/application`

### Request + Auth
- Auth: Required (`Bearer customer token`, role `CUSTOMER`)
- Body: none

### Response - Success and Failure
- Success (`201` in response body):
```json
{
  "success": true,
  "status": 201,
  "message": "Application is ready for editing.",
  "data": {
    "referenceNumber": "YB202606250001",
    "customerUserId": 1,
    "mobileNumber": "9876543210",
    "aadhaarNumber": "123412341234",
    "kycStatus": "DRAFT"
  }
}
```
- Failure:
  - `401` Unauthorized
  - `403` Access Denied (wrong role)
  - `400` Aadhaar not verified (`errors[].field = "aadhaarNumber"`)
  - `409` application already under review (`errors[].field = "application"`)

---

## 7) Flow Name: Save Customer Details
### Endpoint/URL
- `PUT /api/v1/customer/application/{referenceNumber}/details`

### Request + Auth
- Auth: Required (`Bearer customer token`, role `CUSTOMER`)
- Body:
```json
{
  "firstName": "John",
  "lastName": "Doe",
  "guardianName": "Father Name",
  "dob": "1995-02-10",
  "email": "john.doe@email.com",
  "panNumber": "ABCDE1234F",
  "consentAccepted": true
}
```

### Response - Success and Failure
- Success (`200`):
```json
{
  "success": true,
  "status": 200,
  "message": "Customer details saved successfully.",
  "data": {
    "referenceNumber": "YB202606250001",
    "firstName": "John",
    "lastName": "Doe",
    "guardianName": "Father Name",
    "dob": "1995-02-10",
    "email": "john.doe@email.com",
    "panNumber": "ABCDE1234F",
    "consentAccepted": true,
    "kycStatus": "DRAFT"
  }
}
```
- Failure:
  - `400` bean validation failure
  - `400` age < 18 (`errors[].field = "dob"`)
  - `400` non-DRAFT application (`errors[].field = "kycStatus"`)
  - `404` application not found (`errors[].field = "referenceNumber"`)
  - `401/403` auth failures

---

## 8) Flow Name: Save Address Details
### Endpoint/URL
- `POST /api/v1/customer/application/{referenceNumber}/addresses`

### Request + Auth
- Auth: Required (`Bearer customer token`)
- Body:
```json
{
  "permanentAddress": {
    "addressLine1": "12 MG Road",
    "addressLine2": "Near Park",
    "city": "Bengaluru",
    "state": "Karnataka",
    "country": "India",
    "pincode": "560001"
  },
  "communicationAddress": {
    "addressLine1": "12 MG Road",
    "addressLine2": "Near Park",
    "city": "Bengaluru",
    "state": "Karnataka",
    "country": "India",
    "pincode": "560001"
  },
  "sameAsPermanent": false
}
```

### Response - Success and Failure
- Success (`200`):
```json
{
  "success": true,
  "status": 200,
  "message": "Address saved successfully.",
  "data": {
    "referenceNumber": "YB202606250001",
    "sameAsPermanent": false,
    "addresses": [
      {
        "addressType": "PERMANENT",
        "addressLine1": "12 MG Road",
        "addressLine2": "Near Park",
        "city": "Bengaluru",
        "state": "Karnataka",
        "country": "India",
        "pincode": "560001"
      },
      {
        "addressType": "COMMUNICATION",
        "addressLine1": "12 MG Road",
        "addressLine2": "Near Park",
        "city": "Bengaluru",
        "state": "Karnataka",
        "country": "India",
        "pincode": "560001"
      }
    ]
  }
}
```
- Failure:
  - `400` validation failed
  - `400` communication address required if `sameAsPermanent=false` (`errors[].field = "communicationAddress"`)
  - `400` non-DRAFT status (`errors[].field = "kycStatus"`)
  - `404` application not found

---

## 9) Flow Name: Upload Document
### Endpoint/URL
- `POST /api/v1/customer/application/{referenceNumber}/documents`

### Request + Auth
- Auth: Required (`Bearer customer/staff token`, roles `CUSTOMER` or `STAFF`)
- Content-Type: `multipart/form-data`
- Form fields:
  - `documentType` (enum, e.g., `AADHAAR`, `PAN`, `PHOTO`)
  - `file` (binary)

### Response - Success and Failure
- Success (`200`):
```json
{
  "success": true,
  "status": 200,
  "message": "Document uploaded successfully.",
  "data": {
    "referenceNumber": "YB202606250001",
    "documentType": "PAN",
    "fileName": "pan.pdf",
    "fileUrl": "C:/.../uploads/...",
    "versionNo": 1,
    "documentStatus": "UPLOADED"
  }
}
```
- Failure:
  - `400` invalid file, unsupported type, invalid status (`errors[].field = "file" | "documentType" | "kycStatus"`)
  - `404` application not found
  - `409` duplicate document not allowed for current state
  - `401/403` auth failures

---

## 10) Flow Name: Get Application Documents
### Endpoint/URL
- `GET /api/v1/customer/application/{referenceNumber}/documents`

### Request + Auth
- Auth: Required (`Bearer customer/staff token`)
- Body: none

### Response - Success and Failure
- Success (`200`):
```json
{
  "success": true,
  "status": 200,
  "message": "Documents fetched successfully.",
  "data": [
    {
      "documentId": 11,
      "referenceNumber": "YB202606250001",
      "documentType": "PAN",
      "fileName": "pan.pdf",
      "versionNo": 1,
      "documentStatus": "UPLOADED",
      "rejectionReason": null
    }
  ]
}
```
- Failure:
  - `404` application not found
  - `401/403` auth failures

---

## 11) Flow Name: Submit Application
### Endpoint/URL
- `POST /api/v1/customer/application/{referenceNumber}/submit`

### Request + Auth
- Auth: Required (`Bearer customer token`, role `CUSTOMER`)
- Body: none

### Response - Success and Failure
- Success (`200`):
```json
{
  "success": true,
  "status": 200,
  "message": "Application submitted successfully.",
  "data": {
    "referenceNumber": "YB202606250001",
    "customerUserId": 1,
    "mobileNumber": "9876543210",
    "aadhaarNumber": "123412341234",
    "kycStatus": "PENDING_REVIEW"
  }
}
```
- Failure:
  - `404` application not found
  - `400` invalid status (`errors[].field = "kycStatus"`)
  - `400` customer details incomplete (`errors[].field = "customerDetails"`)
  - `400` address incomplete (`errors[].field = "address"`)
  - `400` mandatory docs missing (`errors[].field = "documents"`)
  - `400` rejected docs pending re-upload (`errors[].field = "documents"`)

---

## 12) Flow Name: Resubmit Application
### Endpoint/URL
- `POST /api/v1/customer/application/{referenceNumber}/resubmit`

### Request + Auth
- Auth: Required (`Bearer customer token`, role `CUSTOMER`)
- Body: none

### Response - Success and Failure
- Success/Failure: same contract as Submit Application (same service logic)

---

## 13) Flow Name: Get Application Status
### Endpoint/URL
- `GET /api/v1/customer/application/{referenceNumber}/status`

### Request + Auth
- Auth: Required (`Bearer customer token`, role `CUSTOMER`)
- Body: none

### Response - Success and Failure
- Success (`200`):
```json
{
  "success": true,
  "status": 200,
  "message": "Application status fetched successfully.",
  "data": {
    "referenceNumber": "YB202606250001",
    "kycStatus": "PENDING_REVIEW",
    "rejectionReason": null,
    "submittedAt": "2026-06-25T10:30:45",
    "reviewedAt": null
  }
}
```
- Failure:
  - `404` application not found
  - `401/403` auth failures

---

## 14) Flow Name: Customer Dashboard
### Endpoint/URL
- `GET /api/v1/customer/application/dashboard`

### Request + Auth
- Auth: Required (`Bearer customer token`, role `CUSTOMER`)
- Body: none

### Response - Success and Failure
- Success (`200`):
```json
{
  "success": true,
  "status": 200,
  "message": "Customer dashboard data fetched successfully.",
  "data": [
    {
      "referenceNumber": "YB202606250001",
      "kycStatus": "PENDING_REVIEW",
      "submittedAt": "2026-06-25T10:30:45",
      "reviewedAt": null,
      "rejectionReason": null
    }
  ]
}
```
- Failure:
  - `401/403` auth failures

---

## Staff Flows

## 15) Flow Name: Staff Login
### Endpoint/URL
- `POST /api/v1/staff/auth/login`

### Request + Auth
- Auth: Not required
- Body:
```json
{
  "loginId": "staff01",
  "password": "secret"
}
```

### Response - Success and Failure
- Success (`200`):
```json
{
  "success": true,
  "status": 200,
  "message": "Login successful.",
  "data": {
    "accessToken": "<jwt>",
    "tokenType": "Bearer",
    "expiresIn": 3600,
    "firstName": "Alice",
    "lastName": "Smith",
    "staffId": "STF001"
  }
}
```
- Failure:
  - `400` validation failed
  - `401` invalid credentials (`errors[].field = "credentials"`)
  - `403` inactive account (`errors[].field = "active"`)

---

## 16) Flow Name: Staff Logout
### Endpoint/URL
- `POST /api/v1/staff/auth/logout`

### Request + Auth
- Auth: Not required
- Body: none

### Response - Success and Failure
- Success (`200`):
```json
{
  "success": true,
  "status": 200,
  "message": "Logged out successfully."
}
```

---

## 17) Flow Name: Staff Dashboard
### Endpoint/URL
- `GET /api/v1/staff/dashboard`

### Request + Auth
- Auth: Required (`Bearer staff token`, role `STAFF`)
- Body: none

### Response - Success and Failure
- Success (`200`):
```json
{
  "success": true,
  "status": 200,
  "message": "Staff dashboard data fetched successfully.",
  "data": {
    "pendingReviewCount": 10,
    "approvedCount": 4,
    "rejectedCount": 2,
    "totalApplications": 16
  }
}
```
- Failure:
  - `401` Unauthorized
  - `403` Forbidden

---

## 18) Flow Name: List Pending Applications
### Endpoint/URL
- `GET /api/v1/staff/applications/pending`

### Request + Auth
- Auth: Required (`Bearer staff token`, role `STAFF`)
- Body: none

### Response - Success and Failure
- Success (`200`):
```json
{
  "success": true,
  "status": 200,
  "message": "Applications fetched successfully.",
  "data": [
    {
      "referenceNumber": "YB202606250001",
      "firstName": "John",
      "lastName": "Doe",
      "mobileNumber": "9876543210",
      "aadhaarNumber": "123412341234",
      "kycStatus": "PENDING_REVIEW",
      "submittedAt": "2026-06-25T10:30:45"
    }
  ]
}
```
- Failure:
  - `401/403` auth failures

---

## 19) Flow Name: List Approved Applications
### Endpoint/URL
- `GET /api/v1/staff/applications/approved`

### Request + Auth
- Auth: Required (`Bearer staff token`, role `STAFF`)
- Body: none

### Response - Success and Failure
- Success/Failure: same shape as Pending list (`kycStatus = APPROVED`)

---

## 20) Flow Name: List Rejected Applications
### Endpoint/URL
- `GET /api/v1/staff/applications/rejected`

### Request + Auth
- Auth: Required (`Bearer staff token`, role `STAFF`)
- Body: none

### Response - Success and Failure
- Success/Failure: same shape as Pending list (`kycStatus = REJECTED`)

---

## 21) Flow Name: Get Application Details (Staff)
### Endpoint/URL
- `GET /api/v1/staff/applications/{referenceNumber}`

### Request + Auth
- Auth: Required (`Bearer staff token`, role `STAFF`)
- Body: none

### Response - Success and Failure
- Success (`200`):
```json
{
  "success": true,
  "status": 200,
  "message": "Application fetched successfully.",
  "data": {
    "referenceNumber": "YB202606250001",
    "firstName": "John",
    "lastName": "Doe",
    "mobileNumber": "9876543210",
    "aadhaarNumber": "123412341234",
    "panNumber": "ABCDE1234F",
    "email": "john.doe@email.com",
    "kycStatus": "PENDING_REVIEW",
    "submittedAt": "2026-06-25T10:30:45"
  }
}
```
- Failure:
  - `404` application not found
  - `401/403` auth failures

---

## 22) Flow Name: Approve Application
### Endpoint/URL
- `POST /api/v1/staff/applications/{referenceNumber}/approve`

### Request + Auth
- Auth: Required (`Bearer staff token`, role `STAFF`)
- Body: none

### Response - Success and Failure
- Success (`200`):
```json
{
  "success": true,
  "status": 200,
  "message": "Application approved successfully.",
  "data": {
    "referenceNumber": "YB202606250001",
    "customerId": "YBCUS202606250001",
    "kycStatus": "APPROVED"
  }
}
```
- Failure:
  - `404` application not found
  - `400` application not under review (`errors[].field = "referenceNumber"`)
  - `409` customer already created (`errors[].field = "customer"`)
  - `401/403` auth failures

---

## 23) Flow Name: Reject Application
### Endpoint/URL
- `POST /api/v1/staff/applications/{referenceNumber}/reject`

### Request + Auth
- Auth: Required (`Bearer staff token`, role `STAFF`)
- Body:
```json
{
  "comments": "PAN image is unclear"
}
```

### Response - Success and Failure
- Success (`200`):
```json
{
  "success": true,
  "status": 200,
  "message": "Application rejected successfully.",
  "data": {
    "referenceNumber": "YB202606250001",
    "kycStatus": "REJECTED",
    "comments": "PAN image is unclear"
  }
}
```
- Failure:
  - `400` comments missing (validation)
  - `400` application not under review (`errors[].field = "referenceNumber"`)
  - `404` application not found
  - `401/403` auth failures

---

## 24) Flow Name: Download Document (Staff)
### Endpoint/URL
- `GET /api/v1/customer/application/documents/{id}`

### Request + Auth
- Auth: Required (`Bearer staff token`, role `STAFF`)
- Body: none

### Response - Success and Failure
- Success (`200`): binary file stream
  - Headers include `Content-Disposition: attachment; filename="..."`
  - `Content-Type: application/octet-stream`
- Failure:
  - `404` document not found / file missing (`ApiResponse` error)
  - `401/403` auth failures

---

## 25) Flow Name: Get Application Full Details (Customer + Staff)
### Endpoint/URL
- `GET /api/v1/application/{referenceNumber}/full-details`

### Request + Auth
- Auth: Required (`Bearer customer/staff token`, roles `CUSTOMER` or `STAFF`)
- Body: none
- Access rules:
  - `CUSTOMER`: can fetch only their own application (matched by token mobile number)
  - `STAFF`: can fetch any application by `referenceNumber`

### Response - Success and Failure
- Success (`200`):
```json
{
  "success": true,
  "status": 200,
  "message": "Application full details fetched successfully.",
  "data": {
    "referenceNumber": "YB202606250001",
    "kycStatus": "PENDING_REVIEW",
    "userId": 1,
    "mobileNumber": "9876543210",
    "aadhaarNumber": "123412341234",
    "customerId": "YBCUS202606250001",
    "firstName": "John",
    "lastName": "Doe",
    "guardianName": "Father Name",
    "dob": "1995-02-10",
    "email": "john.doe@email.com",
    "panNumber": "ABCDE1234F",
    "submittedAt": "2026-06-25T10:30:45",
    "reviewedAt": null,
    "rejectionReason": null,
    "addressDetails": [
      {
        "addressType": "PERMANENT",
        "addressLine1": "12 MG Road",
        "addressLine2": "Near Park",
        "city": "Bengaluru",
        "state": "Karnataka",
        "country": "India",
        "pincode": "560001"
      },
      {
        "addressType": "COMMUNICATION",
        "addressLine1": "12 MG Road",
        "addressLine2": "Near Park",
        "city": "Bengaluru",
        "state": "Karnataka",
        "country": "India",
        "pincode": "560001"
      }
    ],
    "documentDetails": [
      {
        "documentId": 11,
        "documentType": "PAN",
        "fileName": "pan.pdf",
        "fileUrl": "C:/.../uploads/...",
        "versionNo": 1,
        "documentStatus": "UPLOADED",
        "rejectionReason": null,
        "uploadedAt": "2026-06-25T10:20:31"
      }
    ]
  }
}
```
- Failure:
  - `404` application not found (invalid reference OR customer trying to access other customer application)
  - `404` customer not found from token subject
  - `401/403` auth failures

---

## Global Failure Catalog (from `GlobalExceptionHandler`)
Common HTTP statuses used across flows:
- `400` Validation/Business rule failure
- `401` Invalid OTP/Credentials or missing auth
- `403` Inactive staff / forbidden role
- `404` Not found (application/customer/document)
- `409` Conflict (already exists / already created)
- `500` Generic server error (`message = "Something went wrong."`)

Error item format:
```json
{
  "field": "referenceNumber",
  "message": "Application not found."
}
```

---

# Flow Diagram (Last Section)

## Full Combined Flow (Customer + Staff)

```text
Customer Login
        |
        v
OTP Verification
        |
        v
Customer Dashboard
        |
        v
Start New Onboarding
        |
        v
Personal Details
        |
        v
Address Details
        |
        v
Document Upload
        |
        v
Review and Submit
        |
        v
Pending Review
        |
        v
Staff Review
      +---------------+---------------+
      v                               v
Approved                        Rejected
      v                               v
View Status              View Reason + Resubmit
                                      |
                                      v
                              Start New Onboarding
```

Notes:
- In Markdown, there is no physical "last page". This section is intentionally the final section of the document.

