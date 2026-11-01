# Shri Sai Bhajan Sanskrutik Mandal - CTO Architecture & Documentation Hub

> **CTO Technical Governance Standard**  
> **Repository**: `/Users/ratan/Developer/saibhajan`  
> **Last Audited**: October 15, 2026  
> **Status**: Verified & Ready for Active Development

---

## 🏛️ System Overview

**Shri Sai Bhajan Sanskrutik Mandal** is an enterprise-grade cultural and pilgrimage registration platform built specifically for organizing and managing the annual **Shirdi Padyatra** (currently active year: **2026**).

The system handles high-concurrency public registrations, dynamic form builder fields, role-based admin approval pipelines, multi-channel payment processing (Razorpay & Cashier walk-in counter), automatic ID Card & Receipt PDF generation with embedded QR verification, WhatsApp Business API (WABA) notifications, and Google Sheets bi-directional sync.

---

## 📂 Documentation Directory Structure

All technical blueprints, schema structures, business logic, design tokens, and live task plans are maintained locally in this repository under `/docs`:

| File | Purpose | Maintenance Rule |
| :--- | :--- | :--- |
| [ARCHITECTURE_AND_LOGIC.md](file:///Users/ratan/Developer/saibhajan/docs/ARCHITECTURE_AND_LOGIC.md) | Comprehensive system architecture, API endpoints, logic flows, state machines, and third-party integrations | Updated whenever backend/frontend logic or workflows change |
| [DATABASE_SCHEMA.md](file:///Users/ratan/Developer/saibhajan/docs/DATABASE_SCHEMA.md) | Complete MySQL / Sequelize schema definitions, tables, columns, indexes, types, relationships, and setting keys | **MANDATORY**: Must be updated *before* finalizing chats whenever new tables/columns are added |
| [DESIGN_SYSTEM_AND_STRUCTURE.md](file:///Users/ratan/Developer/saibhajan/docs/DESIGN_SYSTEM_AND_STRUCTURE.md) | UI layout specifications (V1 vs V2), typography, color palettes, responsive rules, and ID card / PDF design tokens | Updated when styling, layouts, or component hierarchies change |
| [TASK_AND_PLAN.md](file:///Users/ratan/Developer/saibhajan/docs/TASK_AND_PLAN.md) | Active sprint backlog, completed milestones, technical debt tracker, and implementation checklists | Updated dynamically per task and user instruction |
| [DEV_LOG.md](file:///Users/ratan/Developer/saibhajan/docs/DEV_LOG.md) | Chronological dev log, architectural decisions (ADRs), chat resolutions, and server deployment notes | Updated at the conclusion of every development session |

---

## ⚡ CTO Operational Protocols

1. **Schema Integrity Gatekeeper**:  
   Never modify Sequelize models or database migrations without immediately updating [DATABASE_SCHEMA.md](file:///Users/ratan/Developer/saibhajan/docs/DATABASE_SCHEMA.md).
2. **Local Repository Source of Truth**:  
   All chats, architectural decisions, task breakdowns, and walkthrough notes must be committed to local markdown files in `/docs`.
3. **Dual Version Governance (V1 vs V2)**:  
   V1 remains production-active on root routes (`/`, `/register`, `/payment`, `/admin/dashboard`), while V2 (`/v2/*`) is the new modern aesthetic experience. Migrations from V1 to V2 must preserve all dynamic form, payment, and WABA hooks.
4. **Data Consistency**:  
   Ensure all financial transactions (`Payment`), sequence counters (`Counter`), and pre-allocated numbers (`Prebooking`) run within atomic database transactions with proper row locks (`lock: true`).
