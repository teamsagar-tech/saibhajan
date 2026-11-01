# Active Task Tracker & Implementation Plan

> **CTO Technical Governance**: All development tasks, technical milestones, and active sprint items are tracked here directly within the repository.

---

## 🎯 Active Status: Architecture & Project Audit Complete (Ready for Development)

### Milestone 1: CTO Setup & Project Documentation (Completed)
- [x] Adopt CTO role with technical governance over database and architecture.
- [x] Conduct deep audit of full project codebase (`backend`, `frontend`, `models`, `routes`, `services`, `locales`).
- [x] Set up local `/docs/` repository hub for all chats, plans, walkthroughs, and architecture.
- [x] Document complete system architecture & business logic in `docs/ARCHITECTURE_AND_LOGIC.md`.
- [x] Document complete database schema & ERD in `docs/DATABASE_SCHEMA.md`.
- [x] Document design system, layout structures (V1 vs V2), and PDF specifications in `docs/DESIGN_SYSTEM_AND_STRUCTURE.md`.
- [x] Set up continuous schema update rule (mandatory before concluding any task/chat).

---

## 📋 Backlog & Upcoming Development Roadmap

### Milestone 2: Code Quality, Critical Fixes & Admin Dashboard Enhancements (Completed)
- [x] **Fix Concurrency Inconsistency in Payment Route**:
  - Reconciled `where: { formNumber: registrationId }` to atomic `registration.id` update in `backend/routes/payment.js`.
- [x] **Fix Hardcoded `localhost:5173` in WhatsApp Payment Link**:
  - Dynamically builds live production domain (`APP_URL` / `https://shrisaibhajansanskrutikmandal.com`) in `backend/routes/admin.js`.
- [x] **Fix Hardcoded `dummy_key_id` in Razorpay Frontend Checkout**:
  - Backend `/price` and `/create-order` now dynamically supply configured Razorpay key ID, and `PaymentPage.jsx` dynamically loads it.
- [x] **Fix Table Blanking Bug (`year: undefined`)**:
  - Replaced all unparameterized refresher calls in `AdminDashboard.jsx` with `selectedYear`, and added defensive parsing in `backend/routes/admin.js`.
- [x] **Added Quick Status Filters**:
  - Interactive filter pills (`All`, `Pending Approval`, `Approved`, `Rejected`) with live count badges on `AdminDashboard.jsx`.
- [x] **Added Applicant Detail & Document Verification Modal**:
  - Admins can inspect photo, Aadhaar/ID proof document, contact numbers, address, and dynamic fields with 1 click before approving.
- [x] **Added Resend WhatsApp Payment Link Action**:
  - Added dedicated endpoint and dashboard action to resend checkout link on demand.

### Milestone 3: Dynamic Data Export & Official Padyatri Form HTML/PDF Engine (Completed)
- [x] **Dynamic Field Export Modal (`ExportRegistrationsModal.jsx`)**:
  - Interactive field selection categorized by Personal, Contact, Identity, Guardian, Status, and dynamic FormBuilder fields.
  - Automatic dynamic field discovery from database schema and `dynamicData` JSON.
  - Select All / Deselect All, column preference memory in `localStorage`.
  - Scoped export: Filtered devotees vs All event devotees.
  - UTF-8 BOM encoding for seamless Marathi character display in Microsoft Excel.
- [x] **Authentic Padyatri Form Engine (`PadyatriFormView.jsx`)**:
  - Exact replica of official `Padyatri Form 2025.pdf` template.
  - Page 1: Sai Baba red frame portrait, "पदयात्री प्रवेश पत्रिका", full details, passport photo box (displaying uploaded photo), profession, devotee signature, tear line, and full Mandal Paawti (पावती) with red amount box and Shubh-Aarambh banner.
  - Page 2: "प्रतिज्ञा" (all 9 Mandal rules in authentic Marathi), pledge undertaking, and "व्यसनमुक्ती अभियान" appeal to Sai Bhakts.
  - 1-Click Print & PDF Save via native browser print engine with dedicated `@page { size: A4 portrait; margin: 0; }` styling.
  - Public submission success screen integration (`/registrations/:id/form`).
  - Admin dashboard table & modal integration (`/admin/registrations/:id/form`).
- [ ] **WABA Inbound Webhook**:
  - Wire incoming webhook verification and delivery receipts for WhatsApp messages.

### Milestone 3: V2 Redesign Promotion / Integration
- [ ] Review differences between V1 and V2 layouts.
- [ ] Decide on transition plan: promote V2 to default root (`/`) or keep dual routing.
- [ ] Integrate full registration and payment flows into V2 styling if replacing V1.

### Milestone 4: Operations, Deployment & Testing
- [ ] Automated database backup cron on production server.
- [ ] End-to-end testing of Razorpay test webhook vs production live keys.
- [ ] Stress-testing sequence counter under concurrent registrations.
