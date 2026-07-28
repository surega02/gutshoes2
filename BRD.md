# Business Requirements Document (BRD)
## GutShoes — Sneaker Resell Marketplace

**Document Version:** 1.0
**Date:** July 2026
**Prepared for:** GutShoes (solo-operated sneaker resell business)
**Status:** Draft for review

---

## 1. Executive Summary

GutShoes is transitioning from a Shopee-based storefront to a self-hosted, purpose-built web marketplace for reselling sneakers. The business currently sources inventory through a mix of held stock and consignment listings, sells to a local-first buyer base, and differentiates on buying experience rather than price alone.

The new platform's core strategic bet: buyers will choose GutShoes over generic marketplace listings if the product experience feels premium — specifically through interactive 360° product viewing and, in a later phase, AR-based try-on/size visualization — combined with a visible, trustworthy self-verification process for every pair sold.

This document defines the business rationale, objectives, scope, and success criteria for the platform. It is the foundation for the Product Requirements Document (PRD) and Software Requirements Specification (SRS) that follow.

---

## 2. Business Background

| Aspect | Current State (Shopee) | Desired Future State (GutShoes platform) |
|---|---|---|
| Storefront | Shopee marketplace listing | Self-hosted web marketplace |
| Product presentation | Static photos | Interactive 360° viewer (+ AR try-on, phase 2) |
| Sourcing | Informal | Mixed model: owned stock + consignment, tracked formally |
| Trust signal | Shopee's platform reputation | GutShoes' own visible self-verification process |
| Payments | Shopee's built-in system | Pakasir.com integration |
| Fulfillment | Shopee logistics | Direct courier integration (JNE, J&T, SiCepat) |
| Brand control | Limited (platform-constrained) | Full control over UX, branding, customer relationship |

The move away from Shopee is driven by a desire to own the customer relationship, control the presentation of high-value sneaker inventory, and build a defensible experience-based differentiator that a generic marketplace listing cannot replicate.

---

## 3. Business Objectives

1. **Own the sales channel** — reduce dependency on third-party marketplaces and their fee structures, algorithms, and presentation constraints.
2. **Differentiate on experience** — make the product page itself a reason to buy, via interactive visualization that generic listings don't offer.
3. **Support a hybrid inventory model** — formally support both owned stock and consignment sales without manual/ad-hoc tracking.
4. **Build visible trust** — make the self-verification process a customer-facing trust signal, not just an internal habit.
5. **Keep operations lean** — the business is solo-operated; the platform must not require a team to run day-to-day.
6. **Enable local-first growth** — serve local buyers excellently first, with the platform architecture not precluding regional expansion later.

---

## 4. Stakeholders

| Stakeholder | Role | Interest |
|---|---|---|
| Owner/Operator (Surega) | Business owner, sole admin, product sourcer, verifier | Revenue, brand control, manageable workload |
| Buyers | End customers | Trustworthy product, good browsing experience, fast checkout, reliable delivery |
| Consignors | Third parties who list shoes through GutShoes | Fair payout terms, visibility for their items, timely settlement |
| Couriers (JNE, J&T, SiCepat) | Fulfillment partners | Standard integration, accurate shipping data |
| Pakasir.com | Payment processor | Standard integration, transaction reliability |

---

## 5. Scope

### 5.1 In Scope (Business Scope)
- A web-based marketplace for buying sneakers, general audience (not limited to a single niche or brand).
- High-converting Landing Page to establish brand trust, display featured drops, and communicate the GutShoes verification process.
- Support for two inventory ownership types: owned stock and consignment.
- Fixed-price, buy-now purchasing (no auction or bidding).
- Automatic inventory locking mechanism (15-minute hold timer upon checkout draft) to prevent double-selling on 1-of-1 sneaker pairs.
- Self-verification process for every listed item, visible to buyers.
- Interactive 360° product viewer for every listing (V1).
- AR try-on / size visualization (V2, phased in after V1).
- Integrated payment via Pakasir.com (QRIS, Bank Virtual Accounts, E-Wallets with automated callback handling).
- Integrated shipping via local couriers (JNE, J&T, SiCepat) with service tiers, weight calculation, and optional shipping insurance.
- Automated Telegram Bot notifications for order lifecycle updates (payment link, payment confirmation, tracking number).
- Solo-admin operational model (owner manages listings, verification, and consignment relationships).

### 5.2 Out of Scope (for now)
- Auction/bidding mechanics.
- Multi-vendor marketplace (other sellers operating independent storefronts) — consignment is facilitated by the owner, not self-service for consignors.
- International shipping/payments.
- Commission-based consignment payout automation (V1 uses markup-based monetization only; commission structures are a future consideration).
- Mobile native apps (web-first, responsive).

---

## 6. Business Requirements

| ID | Requirement | Rationale |
|---|---|---|
| BR-01 | The platform must support listing sneakers sourced as owned stock and as consignment items, with different internal handling for each. | Reflects actual sourcing model; affects payout and inventory logic. |
| BR-02 | The platform must present an interactive 360° view for each product listing. | Core experience differentiator vs. Shopee-style static listings. |
| BR-03 | The platform must support an AR try-on or size-visualization feature (phase 2). | Standout differentiator, addresses sizing uncertainty — a common resale purchase barrier. |
| BR-04 | The platform must visibly communicate that each item has been verified by the owner before sale. | Builds buyer trust, addresses authenticity concerns inherent to resale. |
| BR-05 | The platform must support fixed-price purchase only. | Matches desired buying mechanic; keeps V1 scope lean. |
| BR-06 | The platform must integrate with Pakasir.com for payment processing. | Chosen payment provider. |
| BR-07 | The platform must integrate with local couriers for shipping and tracking. | Required for order fulfillment. |
| BR-08 | The platform must be operable by a single administrator without requiring a team. | Business is solo-operated. |
| BR-09 | The platform must generate revenue via markup on resale price. | Confirmed monetization model. |
| BR-10 | The platform must be built for a local-first buyer base while not architecturally blocking future regional expansion. | Matches target market answer. |
| BR-11 | The platform must feature a high-converting Landing Page to establish brand trust, showcase featured drops, and communicate the verification process. | Essential for customer acquisition when transitioning away from third-party marketplaces. |
| BR-12 | The platform must support automatic inventory locking (15-minute hold timer upon checkout draft) to prevent double-selling of unique 1-of-1 sneaker inventory. | Protects against inventory collision when multiple buyers attempt to purchase the same rare pair simultaneously. |
| BR-13 | The platform must send automated transaction and delivery tracking notifications via Telegram Bot. | Minimizes manual customer support and inquiry response workload for the solo admin. |

---

## 7. Success Metrics (Business-Level KPIs)

| Metric | Target / Direction |
|---|---|
| Conversion rate (visit → purchase) | Higher than prior Shopee storefront baseline |
| Average time-on-product-page | Increase (indicates engagement with 360°/AR features) |
| Repeat buyer rate | Track and grow over time |
| Consignment item turnaround time | Time from listing to sale, minimized |
| Verification-to-listing time | Minimized, since owner is sole verifier (operational bottleneck risk) |
| Cart abandonment rate | Lower than industry-typical marketplace benchmarks |

---

## 8. Assumptions

- The owner will continue to personally verify all items pre-listing; this does not scale infinitely but is acceptable at current business volume.
- Pakasir.com and the selected courier services provide usable APIs or integration methods sufficient for automated order/payment flow.
- Buyers have devices/browsers capable of rendering interactive 3D/AR content (modern smartphones/browsers assumed).
- Initial traffic volume is manageable on a modest server/hosting setup consistent with a solo-operated business.

---

## 9. Constraints

- **Solo operation:** No dedicated engineering, support, or verification team — the platform must minimize manual admin overhead wherever possible.
- **Timeline:** Target of a solid V1 within a few months, with phased feature rollout (AR try-on deferred to V2).
- **Budget:** Implicitly limited (self-funded solo business) — architecture and tooling choices should favor cost-effective, open-source options where reasonable.
- **Technical stack is pre-determined:** React (frontend), Laravel (backend), MySQL (production) / SQLite (dev-test) — see PRD/SRS for implications.

---

## 10. Risks

| Risk | Impact | Mitigation Direction |
|---|---|---|
| AR try-on scope is technically ambitious for a solo-built V2 | Delay or cut feature | Scope AR conservatively (see PRD open questions); consider simpler 3D rotation before true camera-based AR fit |
| Self-verification is a single-person bottleneck | Slows listing velocity as volume grows | Consider verification workflow/checklist tooling in the admin panel to speed the process |
| Consignment payout timing disputes | Consignor trust/friction | Define and document payout trigger clearly (e.g., on delivery confirmation) in PRD |
| 360° photography adds per-listing production time | Slows time-to-list | Standardize a lightweight photography/turntable workflow early |
| Inventory race condition / double selling on 1-of-1 sneaker stock | Customer dissatisfaction, refund manual work | Implement an automatic 15-minute inventory hold timer on order creation with background auto-release |

---

## 11. High-Level Phasing

| Phase | Business Focus |
|---|---|
| V1 | Launch core marketplace: Landing Page, catalog browsing, fixed-price checkout with 15-min inventory lock, Pakasir payment (QRIS/VA/E-Wallet), courier shipping with service tiers/insurance, WhatsApp auto-notifications, 360° viewer, visible verification badge, dual inventory (stock + consignment) handling |
| V2 | Add AR try-on/visualization, refine consignor experience, add order/consignment dashboards |
| V3 | Regional expansion readiness, potential commission-based consignment, loyalty/retention features |

---

## 12. Approval

This BRD serves as the business-level foundation for the PRD and SRS documents that follow. Any material change to business objectives or scope should be reflected back into this document before downstream product/technical documents are updated.
