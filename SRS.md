# Software Requirements Specification (SRS)
## GutShoes — Sneaker Resell Marketplace

**Document Version:** 1.0
**Date:** July 2026
**Based on:** BRD.md v1.0, PRD.md v1.0
**Status:** Draft for review

---

## 1. Introduction

### 1.1 Purpose
This document specifies the technical requirements, architecture, data model, and implementation recommendations for the GutShoes platform, translating the functional requirements in the PRD into a buildable technical design.

### 1.2 Scope
Covers the V1 build (core marketplace, 360° viewer, stock + consignment inventory, Pakasir payment, courier shipping, admin panel) and technical groundwork for V2 (AR/3D visualization).

### 1.3 Mandated Technology Stack
| Layer | Technology |
|---|---|
| Frontend | React |
| Backend | Laravel |
| Database (Production) | MySQL |
| Database (Dev/Test) | SQLite |

---

## 2. System Architecture

### 2.1 High-Level Architecture

```
┌─────────────────────┐         ┌──────────────────────┐
│   React Frontend     │  REST   │   Laravel Backend     │
│   (SPA, Vite)         │◄──────►│   (API server)         │
└─────────────────────┘  JSON   └──────────────────────┘
                                          │
                    ┌─────────────────────┼─────────────────────┐
                    │                     │                     │
             ┌──────▼──────┐      ┌───────▼───────┐     ┌───────▼───────┐
             │ MySQL (prod) │      │ File/Object    │     │ Third-party    │
             │ SQLite (dev) │      │ Storage (media)│     │ integrations   │
             └─────────────┘      └───────────────┘     │ Pakasir, Courier│
                                                          └────────────────┘
```

- **Frontend:** React SPA (recommend Vite as build tool — see §6), communicating with the Laravel backend via a REST API (Laravel as API-only backend, not Blade-rendered views).
- **Backend:** Laravel handles business logic, authentication, order/inventory state, and integration with Pakasir and courier APIs.
- **Database:** MySQL in production; SQLite for local development and automated testing (Laravel supports this natively via its database config/environment files — keeps local setup dependency-free for a solo developer).
- **Media storage:** 360° image sequences and product photos should NOT be stored directly in the application server's filesystem long-term (see §6.3 for recommendation).

### 2.2 Why API-first (Laravel) + SPA (React), not Blade-only
Given the product requires client-heavy interactivity (360° viewer, future AR/3D), a decoupled API + SPA architecture is more appropriate than server-rendered Blade views. This also keeps the door open to a future native mobile app (explicitly out of scope now, but the API-first approach avoids a rebuild later if that changes).

---

## 3. Data Model

### 3.1 Core Entities

**users**
- id, name, email, phone, password_hash, role (`buyer`, `admin`), timestamps

**consignors**
- id, name, contact_info, bank/payout_info, timestamps
(kept separate from `users` since consignors submit items to the owner rather than self-managing accounts in V1, per PRD §8)

**products**
- id, name, brand, category, size, base_price, condition, description, status (`pending_verification`, `listed`, `reserved`, `sold`, `archived`), inventory_type (`stock`, `consignment`), consignor_id (nullable, FK), cost_basis (nullable, for stock items), timestamps

**product_media**
- id, product_id (FK), type (`image_360`, `photo`, `model_3d`), sequence_order, file_url, timestamps
(360° viewer is driven by an ordered set of `image_360` records per product)

**verifications**
- id, product_id (FK), checklist_json (structured verification checklist results), verified_by (admin user id), verified_at, notes

**orders**
- id, user_id (FK, nullable for guest), status (`pending_payment`, `paid`, `processing`, `shipped`, `delivered`, `cancelled`), subtotal, shipping_cost, total, courier, tracking_number, created_at, updated_at

**order_items**
- id, order_id (FK), product_id (FK), price_at_purchase, timestamps

**payments**
- id, order_id (FK), provider (`pakasir`), provider_reference, status (`pending`, `success`, `failed`), amount, paid_at

**consignment_payouts**
- id, product_id (FK), consignor_id (FK), agreed_amount, status (`pending`, `paid`), trigger_event (`delivery_confirmed`), paid_at

### 3.2 Key Relationships
- A `product` belongs to either owned stock or a `consignor` (via `inventory_type` + nullable `consignor_id`).
- A `product` has many `product_media` records (the 360° image set).
- A `product` has one `verification` record before it can transition to `listed` status.
- An `order` has many `order_items`, each referencing a `product`.
- A `consignment_payout` is created when a consignment product's order reaches the defined trigger event (delivery confirmation, per PRD open question — confirm before implementation).

### 3.3 Product Status State Machine
```
pending_verification → listed → reserved → sold → shipped → delivered
                                     │
                                     └──► (checkout abandoned) → listed
```
Consignment payout status is a separate state machine tied to `delivered`, not to `sold`, to protect against dispute risk (matches BRD risk mitigation).

---

## 4. Functional Requirements — Technical Detail

This section maps PRD functional requirements to backend/frontend implementation notes. IDs correspond to PRD §5.

| PRD ID | Technical Notes |
|---|---|
| F-01–F-03 | Standard Laravel REST resources (`ProductController`) with filtering via query params; React catalog/detail pages consuming these endpoints. |
| F-04 | Frontend: dedicated 360° viewer React component (see §6.2 for library recommendation). Backend: serves ordered `product_media` records for the given product. |
| F-05 | V2 — 3D model viewer component (recommend `<model-viewer>` or `three.js`, see §6.2), consuming `model_3d` media type. |
| F-07 | Admin-only Laravel route + React admin form rendering a configurable checklist (store checklist schema as JSON to avoid rigid migrations if the checklist evolves). |
| F-09–F-13 | Inventory endpoints must enforce the state machine in §3.3 server-side (not just in the UI) to prevent invalid transitions, e.g., selling an unverified item. |
| F-14–F-17 | Laravel handles cart/checkout as a stateless flow (cart can live client-side in React state/localStorage-equivalent, or as a `pending_payment` order draft) — recommend server-side draft orders to avoid price/stock mismatches at checkout. |
| F-16 | Pakasir integration as a dedicated Laravel service class (`PakasirPaymentService`) implementing a common `PaymentProviderInterface` — this keeps the door open to adding another provider later without rewriting order logic. |
| F-18–F-20 | Shipping cost/tracking via courier API integration (JNE/J&T/SiCepat) — if no unified API is used, recommend a common shipping aggregator (e.g., RajaOngkir, widely used in Indonesian e-commerce) instead of integrating each courier separately. **Rationale:** cuts integration work roughly threefold and is a standard, well-documented approach for Indonesian logistics. |
| F-21–F-25 | Admin panel as authenticated React routes (role-gated) hitting the same Laravel API with `admin` role middleware — no separate Blade-based admin needed. |
| F-26–F-28 | Laravel Sanctum for SPA authentication (see §6.1). |

---

## 5. Non-Functional Requirements — Technical Detail

| ID | Requirement | Technical Approach |
|---|---|---|
| NF-01 | Smooth 360°/AR performance on mid-range mobile | Compress/optimize image sequences (WebP), lazy-load off-screen media, consider a lower-resolution mobile image set |
| NF-02 | No performance degradation from interactive media | CDN-backed media delivery (see §6.3), code-split the 360°/AR components so they don't bloat initial bundle |
| NF-03 | Efficient solo-admin workflows | Prioritize sane defaults, bulk actions, and minimal required fields in admin forms |
| NF-04 | Responsive, mobile-first | Tailwind CSS recommended (see §6.4) for fast, consistent responsive styling |
| NF-05 | Secure payment/order data | HTTPS everywhere, Laravel's built-in CSRF/XSS protections, never store raw payment credentials (Pakasir handles PCI-relevant data) |
| NF-06 | Future regional/multi-language readiness | Keep currency/locale formatting centralized rather than hardcoded; avoid hardcoding Indonesian-only assumptions in core logic where reasonably cheap to avoid |

---

## 6. Recommended Architecture, Stack Additions & Libraries

The frontend/backend/database choices are fixed per your requirements. The following are recommendations for the surrounding stack, each with rationale, since these materially affect delivery speed and quality for a solo-built project.

### 6.1 Authentication: Laravel Sanctum
**Recommendation:** Use Laravel Sanctum (not Passport/OAuth) for API authentication between the React SPA and Laravel backend.
**Rationale:** Sanctum is purpose-built for SPA + API scenarios like this one — lightweight, cookie or token-based, and avoids the operational overhead of full OAuth2 (Passport), which is overkill for a single first-party frontend with no third-party API consumers.

### 6.2 360° Viewer / 3D-AR Libraries
**Recommendation (V1 — 360° viewer):** A lightweight React 360°-image component (e.g., `react-360-view` or a custom drag-to-rotate component built on an ordered image sequence) rather than a full 3D engine.
**Rationale:** A 360° *photo* viewer is fundamentally an image-sequence-swap-on-drag interaction — it doesn't need a 3D rendering engine, which keeps V1 bundle size and complexity down.

**Recommendation (V2 — 3D visualization, PRD Option B):** Google's `<model-viewer>` web component (built on `three.js`) for displaying a 3D shoe model with size-reference scale.
**Rationale:** `<model-viewer>` is production-ready, handles GLTF/GLB models, works well in both React and plain HTML, and has built-in AR "view in your space" support on supporting devices — meaning it can bridge PRD Option B into Option A (true AR) later with the same asset pipeline, rather than requiring a rebuild.

### 6.3 Media Storage & Delivery
**Recommendation:** Store product media (360° image sets, 3D models) in S3-compatible object storage (e.g., Cloudflare R2, consistent with your prior GutShoes stack) rather than the Laravel server's local filesystem, fronted by a CDN.
**Rationale:** 360° image sets are numerous small files per product; serving them from the app server doesn't scale well and risks slow page loads (violates NF-01/NF-02). Object storage + CDN is the standard, low-maintenance solution and keeps the Laravel server stateless (easier to redeploy/scale later).

### 6.4 Styling: Tailwind CSS
**Recommendation:** Tailwind CSS for the React frontend.
**Rationale:** Fast to build responsive, consistent UI as a solo developer without maintaining a separate design system; pairs naturally with component-driven React development.

### 6.5 State Management: React Query (TanStack Query) + minimal global state
**Recommendation:** Use TanStack Query for server-state (API data fetching/caching) rather than a heavier global state library (Redux) for everything.
**Rationale:** Most of this app's complexity is server data (products, orders, inventory) rather than complex client-only state. TanStack Query handles caching, loading/error states, and revalidation with far less boilerplate than Redux for this use case; reserve simple React Context/state for genuinely local UI state (cart drawer open/closed, etc.).

### 6.6 API Documentation: OpenAPI/Swagger via Laravel
**Recommendation:** Generate OpenAPI docs from Laravel routes (e.g., via `dedoc/scramble` or manual OpenAPI spec).
**Rationale:** Even as a solo developer, having a living API contract reduces frontend/backend drift and makes it easy to onboard help (freelancer, future hire) without re-explaining the API surface.

### 6.7 Testing Strategy
**Recommendation:**
- Backend: Laravel's built-in PHPUnit/Pest testing against the SQLite test database (fast, isolated, matches your specified dev/test DB choice).
- Frontend: Vitest + React Testing Library for component tests; consider Playwright for critical-path end-to-end tests (checkout flow, verification workflow) given how business-critical those specific flows are.
**Rationale:** SQLite for tests keeps the test suite fast and dependency-free (no need to spin up MySQL for CI), which matters for a solo developer's iteration speed.

### 6.8 Deployment Recommendation
**Recommendation:** Containerize the Laravel backend (Docker) even for a modest-scale solo deployment, with MySQL as a managed or separate containerized service, and the React build deployed as static assets via CDN.
**Rationale:** Keeps environments (local SQLite dev vs. MySQL production) cleanly separated, and makes future scaling or migration (e.g., to a new host) far less painful than a manually-configured server — directly supports the BRD's "keep operations lean" constraint by reducing future rework.

### 6.9 Background Jobs: Laravel Queues
**Recommendation:** Use Laravel's queue system (with a simple driver like `database` initially, no need for Redis at V1 scale) for async tasks: payment webhook processing, order status emails, courier tracking updates.
**Rationale:** Payment and courier integrations are webhook/polling-driven and shouldn't block user-facing requests; Laravel's queue system handles this natively without adding new infrastructure at V1 scale.

---

## 7. Third-Party Integrations

| Integration | Purpose | Notes |
|---|---|---|
| Pakasir.com | Payment processing | Implement behind a `PaymentProviderInterface` (§4) for future flexibility |
| JNE / J&T / SiCepat | Shipping cost + tracking | Recommend a shipping aggregator (e.g., RajaOngkir) over individual courier integrations (§4) |
| Cloudflare R2 (or equivalent S3-compatible storage) | Media hosting for 360°/3D assets | See §6.3 |

---

## 8. Environment Configuration

| Environment | Database | Notes |
|---|---|---|
| Local development | SQLite | Fast setup, zero external DB dependency for solo development |
| Automated testing (CI) | SQLite (in-memory or file) | Fast, isolated test runs |
| Production | MySQL | Managed MySQL instance recommended for reliability/backups |

Laravel's `.env`-based configuration natively supports this split — no code changes required between environments beyond configuration.

---

## 9. Open Items Requiring Decision Before Implementation

Carried from PRD §10, with technical implications noted:

1. **360° capture workflow** (manual vs. turntable) — determines whether a standardized image-count/naming convention needs to be built into the admin upload flow.
2. **AR approach confirmation** (Option A vs. B) — determines whether V2 scope is `<model-viewer>` static 3D only, or extends to camera-based AR (affects §6.2 scope and timeline).
3. **Consignment payout trigger** — confirm `delivered` as the trigger event (assumed in §3.3) before building the payout state machine.
4. **Inventory type visibility to buyers** — determines whether `inventory_type` is purely internal (as currently modeled) or needs buyer-facing UI treatment.

---

## 10. Document Trace

- BRD.md → defines business objectives and constraints (BR-01 through BR-10)
- PRD.md → translates business requirements into product features (F-01 through F-28)
- SRS.md (this document) → translates product features into technical architecture, data model, and implementation recommendations
