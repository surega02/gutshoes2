# Product Requirements Document (PRD)
## GutShoes — Sneaker Resell Marketplace

**Document Version:** 1.0
**Date:** July 2026
**Based on:** BRD.md v1.0
**Status:** Draft for review

---

## 1. Product Overview

GutShoes is a web marketplace where the owner sells sneakers to local-first buyers through a mix of owned stock and consignment inventory, at fixed prices, with every item self-verified before listing. The product's defining feature is an interactive product experience — a 360° viewer at launch, with AR try-on/size visualization following in a later phase — designed to make the browsing and buying experience feel materially better than a generic marketplace listing.

---

## 2. Goals

| Goal | Description |
|---|---|
| G1 | Deliver a product browsing experience meaningfully more engaging than static-photo listings |
| G2 | Make trust visible — every item shows verification status |
| G3 | Support both owned-stock and consignment items without confusing the buyer or complicating the owner's workflow |
| G4 | Keep checkout simple and fast (fixed price, minimal friction) |
| G5 | Keep the admin/seller-side workload manageable for a single operator |

---

## 3. Target Users / Personas

### 3.1 Buyer Persona — "Local Sneaker Buyer"
- Based in Indonesia, buys sneakers for personal use or light resale.
- Price-aware but values authenticity and confidence in what they're buying.
- Comfortable with mobile/web shopping, e-wallets, and standard local courier delivery.
- Wants to see the shoe clearly from multiple angles and get size confidence before buying.

### 3.2 Consignor Persona — "Sneaker Owner Looking to Sell"
- Has one or more pairs to sell but doesn't want to run their own storefront.
- Relies on GutShoes' owner to list, verify, and sell on their behalf.
- Cares about fair payout terms and timing.

### 3.3 Admin Persona — "The Owner"
- Sole operator: sources stock, receives consignment items, verifies authenticity/condition, manages listings, processes/monitors orders, coordinates shipping.
- Needs an efficient admin workflow — this is a single person doing a multi-role job.

---

## 4. User Stories

### Buyer
- As a buyer, I want a visually engaging Landing Page with clear value propositions, trust badges, and featured drops so I feel confident buying from GutShoes.
- As a buyer, I want to browse sneakers by brand/size/price/condition (BNIB vs VNDS) so I can find what I want quickly.
- As a buyer, I want to rotate a 360° view of a shoe so I can inspect it like I would in person.
- As a buyer, I want to see a "Verified by GutShoes" badge and what that verification covers, so I trust the item's authenticity/condition.
- As a buyer, I want to check size fit visually (AR, phase 2) so I reduce the risk of ordering the wrong size.
- As a buyer, I want a 15-minute inventory hold when I start checkout so no one else buys the shoe while I am paying.
- As a buyer, I want an easy Indonesian address selector (Province, City, District, Postal Code) and clear shipping cost estimates including courier tiers and insurance options.
- As a buyer, I want to pay via Pakasir-supported methods (QRIS, Bank VA, E-Wallet) with an active payment timer.
- As a buyer, I want to receive instant order updates and tracking numbers via WhatsApp.

### Consignor
- As a consignor, I want to submit my shoe details/photos to the owner for listing.
- As a consignor, I want to know when my item sells and when I'll be paid.
- As a consignor, I want visibility into my item's listing status (pending verification, listed, sold).

### Admin (Owner)
- As the admin, I want to add new listings and tag them as "stock" or "consignment."
- As the admin, I want a checklist-driven verification workflow so I can move quickly and consistently.
- As the admin, I want to upload/manage 360° image sets per listing.
- As the admin, I want to see incoming orders, payment status, and generate shipping labels/handoffs to courier.
- As the admin, I want automated WhatsApp notifications sent to buyers upon payment success and resi entry so I don't have to message customers manually.
- As the admin, I want a dashboard of consignment items and their payout status.
- As the admin, I want basic sales/inventory reporting to understand what's moving.

---

## 5. Functional Requirements

### 5.1 Product Catalog & Browsing
| ID | Requirement | Priority |
|---|---|---|
| F-01a | High-converting Landing Page featuring Hero Section, Verification Trust Banner, Hot Drops/Categories, and Customer Testimonials | Must (V1) |
| F-01 | Product listing pages with brand, size run, price, condition (BNIB, VNDS, Pre-owned), inventory type, and real-time stock badge ("Stok Tinggal 1") | Must (V1) |
| F-02 | Search and filter by brand, size, price range, condition, and sort by Newest, Price, and Popularity | Must (V1) |
| F-03 | Product detail page with description, condition notes, verification badge, and size conversion chart | Must (V1) |
| F-04 | Interactive 360° image viewer on product detail page | Must (V1) |
| F-05 | AR try-on / size visualization on product detail page | Should (V2) |
| F-06 | Related/similar product recommendations | Could (V2+) |

### 5.2 Verification & Trust
| ID | Requirement | Priority |
|---|---|---|
| F-07 | Admin-facing verification checklist workflow per item before listing goes live | Must (V1) |
| F-08 | Buyer-facing "Verified by GutShoes" badge with a short explanation of what verification covers | Must (V1) |

### 5.3 Inventory Management (Stock + Consignment)
| ID | Requirement | Priority |
|---|---|---|
| F-09 | Ability to add items as "owned stock" with cost basis and quantity tracking | Must (V1) |
| F-10 | Ability to add items as "consignment" with linked consignor identity and agreed terms | Must (V1) |
| F-11 | Inventory status tracking: pending verification → listed → reserved (in checkout) → sold → shipped | Must (V1) |
| F-12 | Consignor-facing status view (read-only, simple) for their submitted items | Should (V1 or early V2) |
| F-13 | Consignment payout tracking, triggered on defined event (e.g., delivery confirmation) | Must (V1) |

### 5.4 Checkout & Payments
| ID | Requirement | Priority |
|---|---|---|
| F-14 | Fixed-price, buy-now checkout flow with an automatic **15-minute inventory hold timer** upon order draft creation | Must (V1) |
| F-15 | Cart management with support for promo voucher / discount code entry | Must (V1) |
| F-16 | Pakasir.com payment integration supporting QRIS, Bank Virtual Accounts, and E-Wallets with live countdown timer & auto-confirmation webhook | Must (V1) |
| F-17 | Order confirmation page and instant order summary | Must (V1) |
| F-17a | Indonesian Address Selector (Province → City/Regency → District → Postal Code) for accurate shipping calculation | Must (V1) |

### 5.5 Shipping & Fulfillment
| ID | Requirement | Priority |
|---|---|---|
| F-18 | Courier selection at checkout with specific service tiers (JNE REG/YES, SiCepat BEST/GOKIL, J&T EZ) | Must (V1) |
| F-19 | Shipping cost calculation based on destination/weight (default 1.5kg per pair with double box) + optional Shipping Insurance | Must (V1) |
| F-20 | Order tracking number capture and buyer-facing tracking status | Must (V1) |

### 5.6 Admin Panel
| ID | Requirement | Priority |
|---|---|---|
| F-21 | Listing management (create/edit/archive products, upload 360° image sets) | Must (V1) |
| F-22 | Order management (view, update status, enter tracking number, trigger automated WA resi notification) | Must (V1) |
| F-23 | Consignment dashboard (items, consignors, payout status) | Must (V1) |
| F-24 | Basic sales/inventory reporting | Should (V1 or V2) |
| F-25 | Single admin authentication/login | Must (V1) |

### 5.7 Accounts
| ID | Requirement | Priority |
|---|---|---|
| F-26 | Buyer account registration/login (email or phone-based) | Must (V1) |
| F-27 | Guest checkout (optional, reduces friction) | Should (V1) |
| F-28 | Order history for logged-in buyers | Must (V1) |

### 5.8 Notifications (Automated WhatsApp Gateway)
| ID | Requirement | Priority |
|---|---|---|
| F-29 | Automated WhatsApp notification sent to buyer upon Order Creation (with Pakasir payment link & countdown timer) | Must (V1) |
| F-30 | Automated WhatsApp notification sent to buyer upon Payment Success confirmation | Must (V1) |
| F-31 | Automated WhatsApp notification sent to buyer upon Order Shipped (including courier name & tracking number) | Must (V1) |

---

## 6. Non-Functional Requirements (Product-Level)

| ID | Requirement |
|---|---|
| NF-01 | The 360° viewer and AR feature must load and perform smoothly on mid-range mobile devices, since the buyer base is mobile-heavy in Indonesia. |
| NF-02 | Page load and interaction performance must not degrade materially due to interactive media (lazy-load image sets, optimize asset sizes). |
| NF-03 | Admin workflows (listing, verification, order handling) must be efficient enough for one person to operate at expected volume. |
| NF-04 | The platform must be responsive (mobile, tablet, desktop) — mobile-first given target buyer behavior. |
| NF-05 | Payment and order data must be handled securely (see SRS for technical detail). |
| NF-06 | The system should be architected to support future regional/multi-language expansion without a rebuild. |
| NF-07 | The platform must include dynamic SEO meta tags & Open Graph (OG) tags for product pages and Landing Page so product links shared on WhatsApp / Instagram render rich image & price previews. |

---

## 7. Interactive Animation Feature Detail

### 7.1 360° Product Viewer (V1)
- Buyer can click-drag or swipe to rotate the shoe through a full 360° view.
- Sourced from a per-listing image sequence (turntable or multi-angle photography) captured by the admin during the verification/listing process.
- Should support pinch/zoom on mobile for detail inspection (stitching, soles, logos — relevant for authenticity confidence).

**Open question:** Confirm photo capture method (manual multi-angle shots vs. turntable rig) — affects both the SRS asset pipeline and the admin's per-listing time cost.

### 7.2 AR Try-On / Size Visualization (V2)
Two distinct directions were identified during discovery, and a decision is needed before SRS-level design:
- **Option A — Camera-based AR try-on:** buyer uses their phone camera to see the shoe overlaid on their own foot in real time. Higher build complexity, higher differentiation.
- **Option B — 3D model size visualization:** buyer views a 3D shoe model against reference sizing/scale, without live camera overlay. Lower build complexity, still useful for size confidence.

**Recommendation:** Scope V2 initially as Option B (3D visualization) as a stepping stone, with Option A (true camera AR) as a stretch goal once V2 foundations are in place. This is reflected as a phased recommendation in the SRS.

---

## 8. Out of Scope (Product-Level)

- Bidding/auction UI.
- Self-service consignor storefronts (consignors submit to the owner; they don't manage their own listings directly in V1).
- Multi-currency/international checkout.
- Native mobile apps.
- Commission-based payout automation (V1 is markup-only; consignment payout is a fixed/agreed amount tracked manually or semi-manually).

---

## 9. Success Metrics (Product-Level)

| Metric | Purpose |
|---|---|
| % of product page sessions that engage the 360° viewer | Validates the core differentiator is actually used |
| Add-to-cart rate on listings with 360° view vs. static-only (if any) | Measures direct feature impact |
| Checkout completion rate | Flags friction in the fixed-price flow |
| Admin time-per-listing (verification → live) | Operational health, since owner is solo |
| Consignment item time-to-sale | Product/catalog health signal |

---

## 10. Open Questions Carried Into SRS

1. 360° photo capture workflow — manual vs. turntable rig (affects asset pipeline design).
2. AR try-on approach — confirm Option A vs. B decision before SRS-level technical design of that feature.
3. Consignment payout trigger — confirm exact event (delivery confirmation vs. fixed time window) for SRS-level workflow/state machine design.
4. Whether inventory type (stock vs. consignment) is ever shown to buyers, or purely an internal/admin distinction.
