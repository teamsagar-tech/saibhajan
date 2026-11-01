# Frontend Design System & UI Structure

> **CTO Technical Reference**: UI architecture, design tokens, layout hierarchy, versioning (V1 vs V2), and PDF physical design specifications.

---

## 🎨 Design Tokens & Theme Foundations

The visual identity of **Shri Sai Bhajan Sanskrutik Mandal** reflects spiritual reverence, cultural authenticity, and contemporary high-performance digital UX.

### 1. Color Palette

| Token | Hex / HSL | Usage |
| :--- | :--- | :--- |
| **Saffron Primary** | `#E65100` / `hsl(21, 100%, 45%)` | Primary CTAs, active states, brand headers, auspicious accents |
| **Marigold Gold** | `#FFA000` / `hsl(38, 100%, 50%)` | Secondary highlights, badges, borders, gradients |
| **Temple Vermillion**| `#D84315` / `hsl(14, 82%, 46%)` | Warning states, high-priority buttons, hero banners |
| **Devotional Ochre** | `#FFF8E1` / `hsl(45, 100%, 94%)` | Light mode card backgrounds, subtle highlight boxes |
| **Royal Navy Slate** | `#1A202C` / `hsl(220, 26%, 14%)` | Primary dark surface, text contrast, footer backgrounds |
| **Pure White** | `#FFFFFF` | Form surfaces, elevated modals |
| **Border Gray** | `#E2E8F0` / `hsl(214, 32%, 91%)` | Form input borders, dividers, subtle separators |

### 2. Typography

| Font Family | Usage | Characteristics |
| :--- | :--- | :--- |
| **Outfit** | Primary Headings & Hero text | Modern, clean geometric proportions |
| **Inter** | Body text, Form inputs, Data tables | Maximum legibility at small sizes |
| **Cinzel Decorative** | Ceremonial & Spiritual titles | Classical devotional serif styling |
| **Noto Sans Devanagari**| Marathi (`mr`) and Hindi (`hi`) text | Clean glyph representation for Devanagari script |

---

## 🖥️ Layout Architectures: V1 vs V2

The codebase currently contains two distinct client UI layers:

### Version 1 (V1) - Stable Production Architecture
- **Route Namespace**: Root level (`/`, `/register`, `/payment`, `/admin/*`, `/gallery`)
- **Key Files**:
  - Main router: `frontend/src/App.jsx`
  - Core Navigation: `frontend/src/components/Navbar.jsx` & `Footer.jsx`
  - Registration Page: `frontend/src/pages/RegistrationPage.jsx` (includes OTP modal, dynamic FormBuilder, multi-step sections)
  - Admin Portal: `frontend/src/pages/AdminDashboard.jsx` (includes RBAC for Cashier vs SuperAdmin, live stats, CSV export, print batch)
  - Payment Gate: `frontend/src/pages/PaymentPage.jsx` (Razorpay modal, coupon redemption, status checks)
  - CMS Panel: `frontend/src/pages/WebsiteAdminPanel.jsx`

### Version 2 (V2) - Modern Redesign Architecture
- **Route Namespace**: Sub-router mounted at `/v2/*` (`frontend/src/AppV2.jsx`)
- **Origin**: Derived from layout blueprints `Shree Saibhajan Fronend Layout 2.pdf` and `Shree Saibhajan Fronend Layout.pdf`
- **Key Components**:
  - `NavbarV2.jsx`: Enhanced navigation with language selector, active year indicator, social links
  - `FooterV2.jsx`: Rich footer with mandal history, quick navigation, contact details, map links
  - `HomePageV2.jsx`: Modern hero carousel, dynamic statistics counter, upcoming events timeline
  - `AboutPageV2.jsx`: Detailed history of Mandal, vision, journey, and legacy
  - `ActivitiesPageV2.jsx`: Social service programs, blood donation camps, food distribution (Annadaan)
  - `PadyatraPageV2.jsx`: Complete route timeline, rules, preparation checklist, and day-by-day stops
  - `KaryakariPageV2.jsx`: Executive committee directory driven by `karyakariData.js`
  - `EventsPageV2.jsx`: Calendar of religious festivals and annual celebrations
  - `ContactPageV2.jsx`: Interactive contact form, office address, and Google Map embed
  - `GalleryPageV2.jsx`: Categorized photo grid with lightbox preview

---

## 📄 PDF Physical Layout Specifications

The backend generates printable documents using `pdfkit` (A4 standard dimensions: **595.28 pt × 841.89 pt**).

### Combined ID Card & Receipt Layout (`ID_Receipt_<formNumber>.pdf`)

```
+-------------------------------------------------------------------+
|                           A4 TOP HALF                             |
|                        PILGRIM ID BADGE                           |
|                                                                   |
| [ Optional Background Image: ID_CARD_BACKGROUND_URL ]             |
|                                                                   |
|              SAIBHAJAN PADYATRA 2026                              |
|                                                                   |
|  Form No: 105                          +-------------------+      |
|  Name (Eng): Rajesh Sharma             |                   |      |
|  Name (Mar): राजेश शर्मा               |    ENCRYPTED      |      |
|  DOB: 1985-06-15                       |     QR CODE       |      |
|  Blood Group: B+                       |    (100x100)      |      |
|  Mobile: 9876543210                    |                   |      |
|                                        +-------------------+      |
+ - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - +
|                          A4 BOTTOM HALF                           |
|                         OFFICIAL RECEIPT                          |
|                                                                   |
|                       PAYMENT RECEIPT                             |
|                                                                   |
|  Transaction ID: pay_PXYZ987123 / CASH_MANDAL                     |
|  Amount Paid: Rs. 1700                                            |
|  Payment Status: PAID                                             |
|  Date: 15/10/2026, 12:30 PM                                       |
|                                                                   |
|  [ Mandal Stamp & Authorized Signature Zone ]                     |
+-------------------------------------------------------------------+
```

---

## 🌐 Localization & i18n System

Multi-language switching is managed via `react-i18next` with dictionary definitions in `frontend/src/locales/`:

- `mr.js` (Marathi - Primary official language of the Mandal)
- `en.js` (English - Secondary administrative language)
- `hi.js` (Hindi - Devotional & multi-state pilgrim language)

Dynamic form fields also support multilingual labels through database fields:
- `label` (English)
- `label_mr` (Marathi)
- `label_hi` (Hindi)
