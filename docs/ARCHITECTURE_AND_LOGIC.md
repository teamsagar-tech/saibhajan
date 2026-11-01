# System Architecture & Complete Business Logic

> **CTO Technical Reference**: Complete end-to-end logic, architectural workflows, state machines, API routes, and third-party integrations.

---

## 🏗️ High-Level System Architecture

```mermaid
graph TD
    Client[Web Client: React + Vite + Tailwind] -->|REST APIs| Express[Node.js Express Backend :5001]
    Client -->|Realtime Updates| Socket[Socket.io WebSocket :5001]
    Express -->|Sequelize ORM| MySQL[(MySQL Database :3306)]
    Express -->|Online PG| Razorpay[Razorpay Gateway]
    Express -->|WhatsApp Templates| WABA[mPocket / Meta WABA]
    Express -->|PDF Generation| PDFKit[PDFKit + QRCode Generator]
    Express -->|Bi-directional Sync| GSheets[Google Sheets API]
    Nginx[Nginx Reverse Proxy :80] -->|Static SPA| Client
    Nginx -->|/api/* & /uploads/*| Express
```

---

## 🔄 Core Business Logic Lifecycles

### 1. Pilgrim Registration Workflow

```mermaid
stateDiagram-v2
    [*] --> FormInput: User fills Form
    FormInput --> OTPCheck: Requests OTP via WhatsApp
    OTPCheck --> GateVerification: OTP Verified + Aadhaar Checked
    GateVerification --> NumberAllocation: Allocate formNumber (Prebooked or Counter.seq)
    NumberAllocation --> PendingApproval: Stored in DB with status = 'Pending Approval'
    PendingApproval --> AdminReview: Admin reviews application & documents
    AdminReview --> Rejected: Admin rejects (WhatsApp alert optional)
    AdminReview --> Approved: Admin clicks Approve
    Approved --> PaymentLinkSent: Backend triggers WABA Payment Link Template
    PaymentLinkSent --> PaymentSettlement: Pilgrim visits /payment?regId=...
    PaymentSettlement --> Paid: Razorpay Payment Verified OR Cashier Collects Cash
    Paid --> PDFGenerated: System compiles ID Card & Receipt PDF with encrypted QR
    PDFGenerated --> Complete: PDF sent via WhatsApp & Synced to Google Sheets
```

#### Detailed Logic Rules:
1. **Gate Control (`REGISTRATION_STATUS`)**:
   - `OPEN`: Anyone with a valid 10-digit mobile number can request OTP.
   - `CLOSED`: Blocks all OTP requests with HTTP 403.
   - `PREBOOKED_ONLY`: Rejects the OTP request unless an Aadhaar number is provided that exists in the `prebookings` table for the active event year.
2. **One-Registration-Per-Mobile Enforcer**:
   - If `Setting.ALLOW_MULTIPLE_FORMS_PER_NUMBER === 'false'`, the backend verifies if `mobileNumber` already exists in `registrations` for `CURRENT_EVENT_YEAR`. If so, request is rejected.
3. **Form Number Allocation**:
   - Checks `prebookings` table for a matching `aadharNumber` and unclaimed status (`isClaimed: false`).
   - If found: assigns the reserved `prebooking.formNumber` and marks `isClaimed = true`.
   - If not found: locks the `counters` table row for `CURRENT_EVENT_YEAR`, reads `counter.seq`, assigns it to the registration, and increments `seq += 1`.
4. **Volunteer Slots**:
   - Organizers can generate placeholder links (`POST /api/admin/volunteer-link`).
   - When a volunteer fills out the link, it updates the existing placeholder row instead of creating an unlinked row.
5. **Realtime Broadcast**:
   - On successful registration creation, backend counts active registrations and emits `registrationCountUpdate` via Socket.io to all live visitors.

---

### 2. Payment & Gatekeeping Logic

#### A. Online Flow (Razorpay)
1. `/payment?regId=<id>` checks registration status:
   - If status !== `'Approved'`, the payment page is locked with a "Pending Approval" warning.
   - If `paymentStatus === 'Completed'`, it shows "Payment Already Received" and provides the download button.
2. **Order Creation (`POST /api/payment/create-order`)**:
   - Fetches base price from `Setting.REGISTRATION_FEE` (default ₹1,700).
   - If coupon is supplied: validates `coupons` table (`isActive`, `currentUses < maxUses`). Deducts `discountAmount`.
   - If coupon yields ₹0 balance: immediately sets `paymentStatus = 'Completed'`, increments coupon usage, generates PDF, and sends WhatsApp receipt without calling Razorpay.
   - Otherwise, invokes `Razorpay.orders.create({ amount: amount * 100, currency: 'INR' })` and inserts a `Payment` record with `status: 'created'`.
3. **Signature Verification (`POST /api/payment/verify`)**:
   - Computes `crypto.createHmac('sha256', secret).update(order_id + '|' + payment_id).digest('hex')`.
   - On match: updates `Payment.status = 'paid'`, `Registration.paymentStatus = 'Completed'`, triggers PDF generation, updates `Registration.otherUrl`, sends WhatsApp receipt, and appends row to Google Sheets.

#### B. Offline Cashier Flow (Walk-in Desk)
1. **Cashier Role Access**:
   - Cashiers log into `/admin/login` and are assigned `role: 'Cashier'`.
   - Dashboard restricts visibility: Cashiers only access the **Registrations** list and **New Cash Reg.** tab.
2. **Walk-in Registration (`POST /api/admin/registrations/cash`)**:
   - Bypasses OTP requirement.
   - Generates registration directly, marks `paymentMode: 'Cash'`, `paymentStatus: 'Completed'`, and `status: 'Approved'`.
3. **Pending Form Cash Settlement (`PUT /api/admin/registrations/:id/pay-cash`)**:
   - For pilgrims who registered online but want to pay cash at the mandal office:
   - Admin/Cashier clicks "Collect Cash" on the dashboard.
   - Creates a `Payment` record with `paymentMode: 'Cash'`, `status: 'paid'`, marks `Registration.paymentStatus = 'Completed'`, and generates the ID/Receipt PDF immediately.

---

### 3. PDF Generation & QR Code Engine

- **Service**: `backend/services/pdf.js` & `backend/services/form_pdf.js`
- **Output Files**:
  1. `ID_Receipt_<formNumber>.pdf`: A single A4 sheet divided into:
     - **Top Half**: Official Pilgrim ID Card with photo, form #, name in English & Marathi, blood group, contact, and QR code.
     - **Bottom Half**: Official mandal payment receipt with transaction ID, amount, and date stamp.
  2. `Registration_Form_<formNumber>.pdf`: Full application document with all core and dynamic custom fields.
  3. `Batch_ID_Cards_<timestamp>.pdf`: Multi-page batch print export for organizers to print IDs in bulk.
- **Embedded QR Payload**:
  Encodes a JSON string with:
  ```json
  {
    "Name": "Pilgrim Full Name",
    "FormNo": 105,
    "Mobile": "9876543210",
    "Address": "Pune, Maharashtra",
    "Guardian": "Guardian Name",
    "Contact": "9876500000",
    "Emergency": "9876500000"
  }
  ```

---

### 4. Third-Party Integrations

#### WhatsApp Business API (WABA)
- Configured dynamically via `settings` table (or fallback `.env`).
- Provider: `waba.mpocket.in` / Meta Graph API.
- Integrated automated messages:
  1. `sendOTP`: 4-digit verification code.
  2. `sendRegistrationSuccess`: Registration received notification with form number.
  3. `sendPaymentLink`: Direct link for approved participants to pay online.
  4. `sendPaymentSuccess`: Payment confirmation and receipt link.

#### Google Sheets Sync
- Service: `backend/services/sheets.js`
- Syncs pilgrim records to a Google Sheet automatically after payment confirmation.

---

## 🛣️ API Route Registry

### Public Endpoints (`/api/*`)
| Method | Route | Description |
| :--- | :--- | :--- |
| `GET` | `/api/health` | Healthcheck monitoring |
| `POST`| `/api/registrations/request-otp` | Request 4-digit mobile verification OTP |
| `GET` | `/api/registrations/form-fields` | Fetch dynamic form fields ordered by sequence |
| `GET` | `/api/registrations/status` | Check registration gate status (`OPEN`, `CLOSED`, etc.) |
| `GET` | `/api/registrations/count` | Get total registrations for active year |
| `POST`| `/api/registrations` | Submit new pilgrim registration |
| `GET` | `/api/registrations` | List registrations filtered by year |
| `GET` | `/api/payment/price` | Fetch current registration fee |
| `POST`| `/api/payment/apply-coupon` | Validate voucher coupon code |
| `GET` | `/api/payment/check-status/:id` | Check approval & payment status before checkout |
| `POST`| `/api/payment/create-order` | Create Razorpay order or settle ₹0 coupon |
| `POST`| `/api/payment/verify` | Verify Razorpay HMAC signature & finalize registration |
| `POST`| `/api/upload` | Multi-file uploader for photos and ID proofs |
| `GET` | `/api/website/pages` | Get all public CMS page content |
| `GET` | `/api/website/pages/:pageName` | Get specific page content (home, about, etc.) |
| `GET` | `/api/website/gallery` | Get gallery media items |

### Administrative Endpoints (`/api/admin/*` & `/api/website/*`)
| Method | Route | Required Role | Description |
| :--- | :--- | :--- | :--- |
| `POST`| `/api/admin/login` | Public | Backoffice staff login |
| `GET` | `/api/admin/available-years` | Admin / Cashier | Get list of historical event years (>= 2026) |
| `GET` | `/api/admin/stats` | Admin / Cashier | Realtime metrics: total, approved, pending, revenue |
| `GET` | `/api/admin/registrations` | Admin / Cashier | Filtered, searchable registrations list |
| `POST`| `/api/admin/print-ids` | SuperAdmin / Org | Generate batch PDF of ID cards |
| `GET` | `/api/admin/payments` | SuperAdmin / Org | Transaction ledger list |
| `PUT` | `/api/admin/registrations/:id/status` | SuperAdmin / Org | Approve or Reject applicant |
| `PUT` | `/api/admin/registrations/:id/pay-cash` | Admin / Cashier | Mark registration paid via cash desk |
| `POST`| `/api/admin/registrations/cash` | Admin / Cashier | Create new walk-in registration with cash payment |
| `GET` | `/api/admin/registrations/:id/pdf` | Admin / Cashier | Stream single registration form PDF |
| `POST`| `/api/admin/registrations/:id/request-edit`| SuperAdmin / Org | Trigger WhatsApp OTP for participant edit mode |
| `PUT` | `/api/admin/registrations/:id/edit` | SuperAdmin / Org | Update registration details with admin audit |
| `GET` | `/api/admin/settings` | SuperAdmin | Fetch all system settings |
| `POST`| `/api/admin/settings` | SuperAdmin | Bulk update key-value settings |
| `POST`| `/api/admin/upload-background` | SuperAdmin | Upload custom ID card background template |
| `GET` | `/api/admin/coupons` | SuperAdmin / Org | List discount coupons |
| `POST`| `/api/admin/coupons` | SuperAdmin / Org | Create new coupon |
| `PUT` | `/api/admin/coupons/:id` | SuperAdmin / Org | Update coupon status / limits |
| `DELETE`| `/api/admin/coupons/:id` | SuperAdmin / Org | Delete coupon |
| `GET` | `/api/admin/prebookings` | SuperAdmin / Org | List VIP prebooked slots |
| `POST`| `/api/admin/prebookings` | SuperAdmin / Org | Add single VIP prebooked badge number |
| `POST`| `/api/admin/prebookings/bulk` | SuperAdmin / Org | Bulk CSV import of prebooked badge numbers |
| `DELETE`| `/api/admin/prebookings/:id` | SuperAdmin / Org | Delete prebooking slot |
| `GET` | `/api/admin/form-fields` | SuperAdmin | List custom dynamic form fields |
| `POST`| `/api/admin/form-fields` | SuperAdmin | Add new form field |
| `PUT` | `/api/admin/form-fields/:id` | SuperAdmin | Update form field definition |
| `DELETE`| `/api/admin/form-fields/:id` | SuperAdmin | Delete form field |
| `PUT` | `/api/admin/form-fields/reorder/update`| SuperAdmin | Reorder dynamic form fields |
| `POST`| `/api/admin/volunteer-link` | SuperAdmin / Org | Generate dedicated volunteer registration link |
| `POST`| `/api/website/login` | Public | Website CMS Editor login |
| `PUT` | `/api/website/pages/:pageName` | WebsiteAdmin | Update CMS page content |
| `POST`| `/api/website/gallery` | WebsiteAdmin | Add gallery photo |
| `DELETE`| `/api/website/gallery/:id` | WebsiteAdmin | Remove gallery photo |

---

## 🔍 Identified Architectural Quirks & CTO Audit Notes

1. **`formNumber` vs Primary Key Query in `payment.js`**:
   - In `backend/routes/payment.js` (lines 161 and 171), the query executes:
     `await Registration.update({ paymentStatus: 'Completed' }, { where: { formNumber: registrationId } });`
     while line 164 does:
     `const registration = await Registration.findByPk(registrationId);`
   - *CTO Recommendation*: Standardize variable naming. In payment verification payload, ensure whether `registrationId` represents `id` (PK) or `formNumber`. Using PK (`id`) is much safer for concurrency.
2. **Marathi Font Rendering in PDFKit**:
   - `backend/services/pdf.js` uses standard Helvetica which does not cleanly render complex Devanagari ligatures. A custom font (e.g., `NotoSansDevanagari-Regular.ttf`) should be registered in `pdfkit` for flawless Marathi name rendering.
3. **WABA Webhook Listener**:
   - Outbound WhatsApp notifications are complete. To receive delivery receipts and user responses, the incoming WABA webhook route should be maintained or connected as needed.
