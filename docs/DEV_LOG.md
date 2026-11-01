# Development Log & Architectural Decision Records (ADR)

> **CTO Technical Governance**: Chronological record of technical chats, design decisions, feature implementations, and deployment history.

---

## 📅 Log Entry: 2026-10-15 - CTO Role Setup & Complete Project Audit
**Actor**: CTO / Antigravity AI  
**Scope**: Full repository audit, documentation hub initialization, schema verification.

### Actions Taken:
1. Established CTO leadership across engineering, architectural integrity, and database governance.
2. Initialized permanent local documentation in `/Users/ratan/Developer/saibhajan/docs/`:
   - `README.md`: Central engineering hub.
   - `ARCHITECTURE_AND_LOGIC.md`: Comprehensive system logic, state machines, APIs, and quirks.
   - `DATABASE_SCHEMA.md`: Complete Sequelize/MySQL schema with ERD and change protocol.
   - `DESIGN_SYSTEM_AND_STRUCTURE.md`: Design tokens, V1/V2 layout comparisons, and PDF specifications.
   - `TASK_AND_PLAN.md`: Active task tracker and technical roadmap.
   - `DEV_LOG.md`: Living record of all technical actions and chats.
3. Audited all 11 backend models (`Admin`, `Registration`, `Payment`, `Counter`, `Coupon`, `Prebooking`, `FormField`, `OTP`, `PageContent`, `GalleryImage`, `Setting`).
4. Audited all backend route endpoints (`registration.js`, `payment.js`, `admin.js`, `upload.js`, `websiteAdmin.js`).
5. Audited frontend dual architectures (`src/pages` V1 and `src/v2/pages` V2).
6. Formally committed to the **Schema Maintenance Rule**: Before any future chat or task is marked complete, any added or altered database tables/columns must be documented in `docs/DATABASE_SCHEMA.md`.

## 📅 Log Entry: 2026-10-15 (Sprint 2) - Critical Production Bug Fixes & Admin Dashboard Enhancement
**Actor**: CTO / Antigravity AI  
**Scope**: Production bug elimination, live payment domain fixing, dynamic Razorpay keying, Applicant detail modal, Quick status filters.

### Key Changes:
1. **Live Domain Payment Link in Approval Trigger**:
   - Replaced hardcoded `localhost:5173` with dynamic resolution (`APP_URL` / request origin / `https://shrisaibhajansanskrutikmandal.com`).
   - Added endpoint `POST /api/admin/registrations/:id/resend-payment-link` to allow admins to resend payment links on demand.
2. **Dynamic Razorpay Keys on Frontend Checkout**:
   - Fixed hardcoded `dummy_key_id` in `PaymentPage.jsx`.
   - Backend `/price` and `/create-order` now supply configured Razorpay key ID directly to frontend checkout.
3. **Database Concurrency & Verification Query Fix**:
   - Replaced fragile `where: { formNumber: registrationId }` query with direct `registration.findByPk(registrationId)` and atomic field save in `backend/routes/payment.js`.
4. **Table Blanking Bug (`year: undefined`)**:
   - Updated `updateStatus`, `handleAddCoupon`, `handleDeleteCoupon`, `handleAddPrebooking`, `handleDeletePrebooking`, and `handleUploadCsv` in `AdminDashboard.jsx` to pass `selectedYear`.
   - Added defensive parsing helper `getFilterYear()` in `backend/routes/admin.js` to guard against `NaN` queries.
5. **Admin Dashboard UX Upgrades**:
   - Added interactive Quick Status Filters (`All`, `Pending Approval`, `Approved`, `Rejected`) with live count badges.
   - Added photo avatars and thumbnail inspection in the Registrations table.
   - Added **Applicant Detail & Document Verification Modal** with instant preview of applicant's photo, Aadhaar/ID proof document, address, guardian details, and direct action triggers (Approve, Reject, Collect Cash, Resend Link, Download Form PDF).
6. **Documentation & Schema Update**:
   - Updated `docs/DATABASE_SCHEMA.md` with new `APP_URL` setting key.
   - Updated `docs/TASK_AND_PLAN.md`.

---

## 📅 Log Entry: 2026-10-15 (Part 2) - Dynamic Custom Export & Authentic Padyatri Form HTML/PDF Engine
**Actor**: CTO / Antigravity Agent  
**Scope**: Dynamic CSV export with user-selected fields and pixel-perfect HTML/PDF Padyatri Form replica matching `Padyatri Form 2025.pdf`.

### Decisions & Features Implemented:
1. **Dynamic Custom Export Modal (`ExportRegistrationsModal.jsx`)**:
   - Field Categorization: Personal Details, Contact & Address, ID & Verification, Guardian & Emergency, Status & Admin, and dynamic FormBuilder questions.
   - Dynamic FormBuilder Discovery: Automatically queries `/api/registrations/form-fields` and scans `dynamicData` to discover custom admin fields dynamically.
   - Scoped Export: Allows admin to toggle between "Export Currently Filtered (N)" and "Export All Event Registrations (Total N)".
   - Preference Persistence: Saved column configurations in browser `localStorage`.
   - Devanagari UTF-8 BOM Encoding: Generates CSV with `\uFEFF` byte-order mark to ensure Marathi Devanagari characters render cleanly in Microsoft Excel and Google Sheets without font distortion.
2. **Authentic Padyatri Form HTML Engine (`PadyatriFormView.jsx`)**:
   - Exact Replica of `Padyatri Form 2025.pdf`:
     - Mandal red theme (`#e3000f`) with authentic fonts (`Poppins` and `Noto Sans Devanagari`).
     - Sai Baba portrait header (`/saibaba_portrait.png`), Mandal establishment details (`स्थापना १९९९`, `।। श्री गणेशाय नमः ।।`, `वर्ष २७ वे`).
     - Upper Form: "पदयात्री प्रवेश पत्रिका", full name (English & Marathi), residential address, contact numbers, email, DOB, blood group, ID proof details, passport photo box (with uploaded applicant photo), profession, notes, and devotee signature.
     - Dotted Cut Line: Visual tear line with scissor indicators.
     - Lower Receipt: Exact Mandal Paawti (पावती) with Sai Baba portrait, Padyatri No, registration date, devotee name, amount in words, red amount box (`रु. १७००/-`), cashier signatures, Shubh-Aarambh schedule banner, and Mandal emergency contact numbers.
     - Page 2: "प्रतिज्ञा" (all 9 Mandal rules numbered १ ते ९ in Marathi), devotee pledge acceptance statement, signature line, and "व्यसनमुक्ती अभियान" letter to Sai Bhakts.
   - 1-Click Print & PDF Save: Native browser printing (`window.print()`) with `@page { size: A4 portrait; margin: 0; }` styling for razor-sharp A4 output on any printer or PDF export.
3. **Frontend & Backend Integration**:
   - Backend `GET /api/registrations/:id`: Public endpoint to fetch registration details for form generation.
   - Public Submission Flow: On registration success, applicant receives a prominent button "पदयात्री प्रवेश पत्रिका पहा / प्रिंट (View Form PDF)" linking to `/registrations/:id/form`.
   - Admin Dashboard Flow: Clicking "Form PDF" in the table or the Applicant Details Modal opens `/admin/registrations/:id/form` in a new tab.
   - Wired dynamic export modal into "Export CSV" button in `AdminDashboard.jsx`.
4. **Production Deployment & Stability Fixes**:
   - Built frontend bundle with Vite (`npm run build`).
   - Fixed `Uncaught ReferenceError: GalleryPage is not defined` by restoring the import in `App.jsx`.
   - Fixed `Uncaught ReferenceError: downloadingPdfId is not defined` by declaring the state and cleanly linking the "Form PDF" buttons in `AdminDashboard.jsx`.
   - Fixed print preview blank page bug: eliminated hardcoded `print:h-[296mm]` and `overflow-hidden` constraints, reduced container padding to `6mm 8mm`, and adjusted row heights so Page 1 fits comfortably within standard A4 printable height without premature page ejection.
   - Synced backend and frontend assets (`dist/`) to live production server `95.135.166.109`.
   - Restarted PM2 process `saibhajan-api` (id 3). All live endpoints verified operational with 0 console errors.
4. **Admin Dashboard UI Adaptation**:
   - Cashiers only see **Registrations** list and **New Cash Reg.** tab.
   - "Collect Cash" button added to pending registrations.
5. **CSV Export**: Added browser-side CSV export of filtered registrations.
6. **Live Deployment**: Built frontend `dist` and deployed to `/var/www/shrisaibhajansanskrutikmandal.com/html` via rsync and restarted PM2.

---

## 📅 Log Entry: 2026-10-15 (Part 3) - Print Margins & Prominent Official Logo Styling
**Actor**: CTO / Antigravity Agent  
**Scope**: Configured print margins and increased Shri Saibhajan logo size across form, receipt, admin panel, and navigation bar.

### Enhancements:
1. **Print Padding & Margin Calibration (`PadyatriFormView.jsx`)**:
   - Removed overriding `print:p-0` on `.form-a4-page` container.
   - Set `@page { size: A4 portrait; margin: 0; }` with uniform internal padding `.form-a4-page { padding: 7mm 10mm !important; box-sizing: border-box !important; }`.
   - Guarantees 7mm top/bottom and 10mm side clearance even when users select "Margins: None" in Chrome print dialog, preventing red card borders from touching paper edges.
2. **Enlarged Official Mandal Logo (`shri_saibhajan_logo.png`)**:
   - **Page 1 Form Header**: Scaled logo up to `h-13 md:h-16 print:h-14` with typography scaled to `text-2xl md:text-3xl print:text-2xl font-black` to match the Devanagari lettering height.
   - **Page 1 Receipt Header**: Scaled logo to `h-9 md:h-11 print:h-10` with typography `text-lg md:text-xl print:text-lg`.
   - **Page 2 Signoff**: Scaled logo to `h-8 md:h-9 print:h-9`.
   - **Admin Dashboard**: Scaled sidebar logo to `h-10` in white badge container.
   - **Admin Login**: Scaled logo card to `h-16`.
   - **Public Navbar**: Scaled logo to `h-12 md:h-15`.
3. **Logo Repositioning & Transparent Whitespace Trim**:
   - Trimmed 79px of empty vertical transparent padding from `shri_saibhajan_logo.png` so the artwork scales to 100% of its container bounds.
   - Replaced centered `items-center justify-center` with left-aligned `items-start pl-2.5 md:pl-3` next to Sai Baba's portrait in both the upper form header and lower receipt header.
   - Closed the previous ~118px gap, aligning the logo immediately beside the photo frame and placing the Mandal address right-aligned underneath, perfectly matching the original printed form.
4. **100% Authentic Mandal Header Lockup & Alignment Match**:
   - Extracted high-resolution transparent lockups (`mandal_header_banner.png`, `mandal_receipt_banner.png`, and `mandal_title_lockup.png`) directly from the original 300 DPI Mandal PDF.
   - Replaced fragmented HTML text with the exact authentic Devanagari typography, swoosh curvature, shirorekha alignment, and 2-line italic address.
   - Restored exact positioning: Sai Baba photo on the left, top year line (`स्थापना १९९९ ... वर्ष २८ वे`) dynamically rendered above, and the complete title lockup spanning naturally across the right.
5. **Page 2 Signoff Artifact Elimination**:
   - Removed cropped image from Page 2 signoff which had sliced fragments of top text debris floating above it.
   - Restored pure, crisp typography matching the original PDF (`आपले,` followed by `श्री साईभजन सांस्कृतिक मंडळ`).
   - Cleaned `mandal_title_lockup.png` asset by trimming 22px of debris.
6. **Verification & Live Deployment**:
   - Generated test print PDF and verified 2-page render visually via headless Chrome compositor (`page2_clean-2.png`).
   - Deployed live to `https://shrisaibhajansanskrutikmandal.com/` via `./deploy_live.exp` and restarted PM2 (`saibhajan-api`).


