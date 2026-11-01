# Database Schema & Structure Specification

> **Governance Standard**: This document is the single source of truth for all database tables, columns, constraints, and runtime settings.  
> **Rule**: Whenever any table, column, foreign key, enum, or `settings` key is added or modified, update this file immediately before concluding the chat or task.

---

## 💾 Database Engine & Connection

- **Engine**: MySQL 8.0+
- **ORM**: Sequelize v6 (ESM Modules)
- **Database Name**: `saibhajan`
- **Default Host**: `localhost:3306`
- **Sync Strategy**: 
  - Development seed/reset: `backend/sync.js` (uses `sequelize.sync({ force: true })` with initial seed)
  - Production runtime: `sequelize.sync()` without `alter: true` (prevents `ER_TOO_MANY_KEYS` loop on startup)

---

## 📊 Entity Relationship Diagram (ERD)

```mermaid
erDiagram
    admins {
        int id PK
        string email UK
        string password
        string name
        string mobileNumber
        enum role
        datetime createdAt
        datetime updatedAt
    }

    registrations {
        int id PK
        int formNumber
        int year
        string marathiName
        string fullName
        text address
        string mobileNumber
        string homeContactNumber
        string email
        date dateOfBirth
        string bloodGroup
        string idProofType
        string idNumber UK
        string profession
        text occupationAddress
        string guardianName
        string guardianRelationship
        string guardianMobileNumber
        string photoUrl
        string idProofUrl
        string panUrl
        string drivingLicenceUrl
        string otherUrl
        enum paymentStatus
        enum status
        boolean isVolunteerForm
        json dynamicData
        datetime createdAt
        datetime updatedAt
    }

    payments {
        int id PK
        int registrationId FK
        float amount
        string currency
        int year
        enum paymentMode
        string razorpayOrderId
        string razorpayPaymentId
        string razorpaySignature
        enum status
        datetime createdAt
        datetime updatedAt
    }

    counters {
        int year PK
        int seq
        datetime createdAt
        datetime updatedAt
    }

    coupons {
        int id PK
        string code UK
        int discountAmount
        boolean isActive
        int year
        int maxUses
        int currentUses
        datetime createdAt
        datetime updatedAt
    }

    prebookings {
        int id PK
        string aadharNumber
        int formNumber
        int year
        boolean isClaimed
        datetime createdAt
        datetime updatedAt
    }

    form_fields {
        int id PK
        string name UK
        string label
        string label_mr
        string label_hi
        string type
        string group
        json options
        json validations
        int order
        boolean isCore
        datetime createdAt
        datetime updatedAt
    }

    otps {
        int id PK
        string mobileNumber
        string otp
        datetime expiresAt
        datetime createdAt
        datetime updatedAt
    }

    page_contents {
        string pageName PK
        json contentData
        datetime createdAt
        datetime updatedAt
    }

    gallery_images {
        uuid id PK
        string imageUrl
        string title
        string groupName
        int order
        datetime createdAt
        datetime updatedAt
    }

    settings {
        string key PK
        text value
        datetime createdAt
        datetime updatedAt
    }

    registrations ||--o{ payments : "has many"
    payments }o--|| registrations : "belongs to"
```

---

## 🗄️ Detailed Table Specifications

### 1. `admins`
Stores backoffice administrative users with role-based access control.

| Column | Type | Nullable | Default | Description / Constraints |
| :--- | :--- | :--- | :--- | :--- |
| `id` | `INTEGER` | NO | Auto Inc | Primary Key |
| `email` | `VARCHAR(255)` | NO | None | Unique login email |
| `password` | `VARCHAR(255)` | NO | None | Bcrypt hashed string (salt 10) |
| `name` | `VARCHAR(255)` | NO | None | Full display name |
| `mobileNumber`| `VARCHAR(255)` | YES | NULL | Contact mobile for OTP / notifications |
| `role` | `ENUM('SuperAdmin', 'Organizer', 'Cashier')` | NO | `'Organizer'` | User privilege level |
| `createdAt` | `DATETIME` | NO | Current TS | Creation timestamp |
| `updatedAt` | `DATETIME` | NO | Current TS | Update timestamp |

---

### 2. `registrations`
Primary ledger of all pilgrim registrations (public online, volunteer reserved, and walk-in cash forms).

| Column | Type | Nullable | Default | Description / Constraints |
| :--- | :--- | :--- | :--- | :--- |
| `id` | `INTEGER` | NO | Auto Inc | Primary Key |
| `formNumber` | `INTEGER` | YES | NULL | Sequentially assigned badge/form # for the year |
| `year` | `INTEGER` | NO | None | Event year (e.g., `2026`) |
| `marathiName` | `VARCHAR(255)` | YES | NULL | Full name rendered in Marathi Devanagari script |
| `fullName` | `VARCHAR(255)` | NO | None | Full English name |
| `address` | `TEXT` | NO | None | Full residential address |
| `mobileNumber` | `VARCHAR(255)` | YES | NULL | 10-digit mobile number |
| `homeContactNumber` | `VARCHAR(255)`| YES | NULL | Alternate / home landline / contact |
| `email` | `VARCHAR(255)` | YES | NULL | Email address |
| `dateOfBirth` | `DATEONLY` | NO | None | Date of birth (`YYYY-MM-DD`) |
| `bloodGroup` | `VARCHAR(255)` | YES | NULL | Blood group (A+, B+, O+, AB+, etc.) |
| `idProofType` | `VARCHAR(255)` | NO | None | Proof type: Aadhaar, PAN, Voter, Driving, Passport |
| `idNumber` | `VARCHAR(255)` | NO | None | Unique document ID number (`UNIQUE INDEX`) |
| `profession` | `VARCHAR(255)` | NO | None | Pilgrim's profession/job |
| `occupationAddress`| `TEXT` | YES | NULL | Workplace / business address |
| `guardianName` | `VARCHAR(255)` | YES | NULL | Emergency guardian contact name |
| `guardianRelationship`| `VARCHAR(255)`| YES | NULL | Relationship (Father, Spouse, etc.) |
| `guardianMobileNumber`| `VARCHAR(255)`| YES | NULL | Guardian emergency phone number |
| `photoUrl` | `VARCHAR(255)` | YES | NULL | Uploaded passport photo filepath |
| `idProofUrl` | `VARCHAR(255)` | YES | NULL | Uploaded ID document filepath |
| `panUrl` | `VARCHAR(255)` | YES | NULL | Uploaded PAN card document filepath |
| `drivingLicenceUrl` | `VARCHAR(255)`| YES | NULL | Uploaded DL filepath |
| `otherUrl` | `VARCHAR(255)` | YES | NULL | Generated ID Card & Receipt PDF filepath (`/uploads/ID_Receipt_*.pdf`) |
| `paymentStatus`| `ENUM('Pending', 'Completed', 'Failed')` | NO | `'Pending'` | Payment settlement status |
| `status` | `ENUM('Pending Approval', 'Approved', 'Rejected')` | NO | `'Pending Approval'` | Admin review & gatekeeping state |
| `isVolunteerForm` | `BOOLEAN` | NO | `false` | True for special pre-generated volunteer slots |
| `dynamicData` | `JSON` | YES | NULL | Dynamic FormBuilder key-value data |
| `createdAt` | `DATETIME` | NO | Current TS | Creation timestamp |
| `updatedAt` | `DATETIME` | NO | Current TS | Update timestamp |

---

### 3. `payments`
Financial transaction journal connecting registrations with payment gateways and cash receipts.

| Column | Type | Nullable | Default | Description / Constraints |
| :--- | :--- | :--- | :--- | :--- |
| `id` | `INTEGER` | NO | Auto Inc | Primary Key |
| `registrationId`| `INTEGER` | NO | None | Foreign Key referencing `registrations.id` |
| `amount` | `FLOAT` | NO | None | Total amount paid in INR (₹) |
| `currency` | `VARCHAR(255)` | NO | `'INR'` | Currency code |
| `year` | `INTEGER` | NO | None | Event year (`2026`) |
| `paymentMode` | `ENUM('Razorpay', 'Cash')` | NO | `'Razorpay'` | Payment channel |
| `razorpayOrderId` | `VARCHAR(255)` | YES | NULL | Razorpay Order ID (`order_...`) |
| `razorpayPaymentId`| `VARCHAR(255)`| YES | NULL | Razorpay Payment ID (`pay_...`) or Cashier Ref |
| `razorpaySignature`| `VARCHAR(255)`| YES | NULL | HMAC-SHA256 signature verification token |
| `status` | `ENUM('created', 'paid', 'failed')` | NO | `'created'` | Transaction status |
| `createdAt` | `DATETIME` | NO | Current TS | Creation timestamp |
| `updatedAt` | `DATETIME` | NO | Current TS | Update timestamp |

---

### 4. `counters`
Concurrency-safe atomic form number sequence generator per year.

| Column | Type | Nullable | Default | Description / Constraints |
| :--- | :--- | :--- | :--- | :--- |
| `year` | `INTEGER` | NO | None | Primary Key (Event year: `2026`) |
| `seq` | `INTEGER` | NO | `1` | Next available sequential form number |
| `createdAt` | `DATETIME` | NO | Current TS | Creation timestamp |
| `updatedAt` | `DATETIME` | NO | Current TS | Update timestamp |

---

### 5. `coupons`
Discount and 100% scholarship promo codes.

| Column | Type | Nullable | Default | Description / Constraints |
| :--- | :--- | :--- | :--- | :--- |
| `id` | `INTEGER` | NO | Auto Inc | Primary Key |
| `code` | `VARCHAR(255)` | NO | None | Unique promo voucher code (`UNIQUE`) |
| `discountAmount`| `INTEGER` | NO | None | Discount deducted from fee in INR (₹) |
| `isActive` | `BOOLEAN` | NO | `true` | Enable/Disable toggle |
| `year` | `INTEGER` | NO | None | Target event year |
| `maxUses` | `INTEGER` | NO | `1` | Maximum redemptions allowed |
| `currentUses` | `INTEGER` | NO | `0` | Number of times redeemed so far |
| `createdAt` | `DATETIME` | NO | Current TS | Creation timestamp |
| `updatedAt` | `DATETIME` | NO | Current TS | Update timestamp |

---

### 6. `prebookings`
Reserved pre-allocated badge/form numbers reserved for special members or VIPs.

| Column | Type | Nullable | Default | Description / Constraints |
| :--- | :--- | :--- | :--- | :--- |
| `id` | `INTEGER` | NO | Auto Inc | Primary Key |
| `aadharNumber` | `VARCHAR(255)` | NO | None | Aadhaar number tied to reserved slot |
| `formNumber` | `INTEGER` | NO | None | Reserved badge/form number |
| `year` | `INTEGER` | NO | None | Event year |
| `isClaimed` | `BOOLEAN` | NO | `false` | Becomes `true` once applicant registers |
| `createdAt` | `DATETIME` | NO | Current TS | Creation timestamp |
| `updatedAt` | `DATETIME` | NO | Current TS | Update timestamp |

**Indexes**:
- Unique compound key on `['aadharNumber', 'year']`

---

### 7. `form_fields`
Dynamic metadata definition for custom form fields rendered in public & admin forms.

| Column | Type | Nullable | Default | Description / Constraints |
| :--- | :--- | :--- | :--- | :--- |
| `id` | `INTEGER` | NO | Auto Inc | Primary Key |
| `name` | `VARCHAR(255)` | NO | None | Field key in `dynamicData` (`UNIQUE`) |
| `label` | `VARCHAR(255)` | NO | None | English label |
| `label_mr` | `VARCHAR(255)` | YES | NULL | Marathi label |
| `label_hi` | `VARCHAR(255)` | YES | NULL | Hindi label |
| `type` | `VARCHAR(255)` | NO | `'text'` | `text`, `email`, `number`, `date`, `select`, `radio`, `checkbox`, `file` |
| `group` | `VARCHAR(255)` | YES | `'Personal Information'` | Form section heading |
| `options` | `JSON` | YES | NULL | Array of choices for select / radio |
| `validations` | `JSON` | YES | NULL | Rules: `{ required: true, pattern: "...", minLength: 5 }` |
| `order` | `INTEGER` | NO | `0` | Display ordering sequence |
| `isCore` | `BOOLEAN` | NO | `false` | True if hardcoded system core field (non-deletable) |
| `createdAt` | `DATETIME` | NO | Current TS | Creation timestamp |
| `updatedAt` | `DATETIME` | NO | Current TS | Update timestamp |

---

### 8. `otps`
Time-bounded one-time passwords for mobile verification.

| Column | Type | Nullable | Default | Description / Constraints |
| :--- | :--- | :--- | :--- | :--- |
| `id` | `INTEGER` | NO | Auto Inc | Primary Key |
| `mobileNumber` | `VARCHAR(255)` | NO | None | Recipient mobile phone |
| `otp` | `VARCHAR(255)` | NO | None | 4-digit numeric code |
| `expiresAt` | `DATETIME` | NO | None | Expiration time (10 min lifetime) |
| `createdAt` | `DATETIME` | NO | Current TS | Creation timestamp |
| `updatedAt` | `DATETIME` | NO | Current TS | Update timestamp |

---

### 9. `page_contents`
Headless CMS storage for dynamic webpage copy, committee member lists, and chronology.

| Column | Type | Nullable | Default | Description / Constraints |
| :--- | :--- | :--- | :--- | :--- |
| `pageName` | `VARCHAR(255)` | NO | None | Primary Key (`home`, `about`, `activities`, `contact`, `karyakari`) |
| `contentData` | `JSON` | NO | None | Arbitrary structured JSON schema representing page content |
| `createdAt` | `DATETIME` | NO | Current TS | Creation timestamp |
| `updatedAt` | `DATETIME` | NO | Current TS | Update timestamp |

---

### 10. `gallery_images`
Media assets uploaded for public gallery showcase.

| Column | Type | Nullable | Default | Description / Constraints |
| :--- | :--- | :--- | :--- | :--- |
| `id` | `UUID` | NO | UUIDV4 | Primary Key |
| `imageUrl` | `VARCHAR(255)` | NO | None | Static URL path to uploaded photo |
| `title` | `VARCHAR(255)` | YES | NULL | Photo title / caption |
| `groupName` | `VARCHAR(255)` | NO | `'General'` | Category or album group name |
| `order` | `INTEGER` | NO | `0` | Display sorting sequence |
| `createdAt` | `DATETIME` | NO | Current TS | Creation timestamp |
| `updatedAt` | `DATETIME` | NO | Current TS | Update timestamp |

---

### 11. `settings`
Global key-value registry controlling application runtime behavior.

| Column | Type | Nullable | Default | Description / Constraints |
| :--- | :--- | :--- | :--- | :--- |
| `key` | `VARCHAR(255)` | NO | None | Primary Key (Upper snake-case) |
| `value` | `TEXT` | NO | None | Configuration value or JSON string |
| `createdAt` | `DATETIME` | NO | Current TS | Creation timestamp |
| `updatedAt` | `DATETIME` | NO | Current TS | Update timestamp |

#### Registered Keys Catalog:
| Key | Sample / Typical Value | Meaning |
| :--- | :--- | :--- |
| `REGISTRATION_STATUS` | `'OPEN'` / `'CLOSED'` / `'PREBOOKED_ONLY'` | Controls whether public registration gate is open |
| `CURRENT_EVENT_YEAR` | `'2026'` | Active event year for badges, sequence, and queries |
| `REGISTRATION_FEE` | `'1700'` | Base registration charge in INR |
| `ALLOW_MULTIPLE_FORMS_PER_NUMBER` | `'false'` | Prevents duplicate registration from the same mobile |
| `TERMS_AND_CONDITIONS` | `'...'` | Markdown or HTML terms displayed to pilgrims |
| `REGISTRATION_END_DATE` | `'2026-12-31'` | Cut-off date displayed on registration portal |
| `ID_CARD_BACKGROUND_URL`| `'/uploads/templates/id_bg.jpg'` | Background template for PDF ID Card rendering |
| `RAZORPAY_KEY_ID` | `'rzp_live_...'` | Dynamic Razorpay public key |
| `RAZORPAY_KEY_SECRET` | `'...'` | Dynamic Razorpay secret key |
| `WABA_API_URL` | `'https://waba.mpocket.in/api/v1/messages'` | Meta / mPocket WhatsApp API endpoint |
| `WABA_ACCESS_TOKEN` | `'...'` | Bearer token for WABA API authorization |
| `WABA_PHONE_NUMBER_ID` | `'...'` | WhatsApp Business sender phone number ID |
| `WABA_TEMPLATE_OTP` | `'otp_verification'` | Template for sending OTP codes |
| `WABA_TEMPLATE_REGISTRATION` | `'registration_success'` | Template for registration confirmation |
| `WABA_TEMPLATE_PAYMENT` | `'payment_success'` | Template for receipt & payment success |
| `WABA_TEMPLATE_PAYMENT_LINK`| `'payment_link'` | Template for sending payment URL after approval |
| `GOOGLE_SHEET_ID` | `'1abc...'` | Target Google Spreadsheet ID for real-time backup |
| `APP_URL` | `'https://shrisaibhajansanskrutikmandal.com'` | Base URL for generating pilgrim payment links & notification URLs |

---

## 🔒 Schema Change Protocol (CTO Enforced)

Whenever creating a migration or editing a model file:
1. Edit the Sequelize model definition under `backend/models/<Model>.js`.
2. Add the migration script or update `backend/sync.js`.
3. **IMMEDIATELY** append/modify the changes in this document (`docs/DATABASE_SCHEMA.md`).
4. Validate foreign key cascades, column data types, and index performance before finishing the chat.
