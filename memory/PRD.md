# Nirapod Lenden — Product Requirements (PRD)

## Original Problem Statement
A complete SaaS website "Nirapod Lenden" for Bangladesh where buyers and sellers (merchants, small/big traders, general/premium buyers) transact safely so no one can cheat anyone. Features: modern UI; Sell Safely, Buy Safely, Custom Transactions, Contract-based Transactions; 3 user groups (Admin/Moderator, Sellers, Buyers); a classified marketplace like bikroy.com where only verified users can sell, connected to the escrow core; Bangladeshi payment methods.

## User Choices
- Auth: Email, Phone number + password, and Google login.
- Escrow holds funds until buyer confirms delivery; admin dispute resolution.
- Build everything. Design: agent's choice (deep forest green "Fintech Trust" system).
- Payments: mock bKash / Nagad / Rocket (no real money).

## Architecture
- Backend: FastAPI + MongoDB (Motor). Session-token auth (httpOnly cookie + Bearer in localStorage `nl_token`). All routes under `/api`.
- Frontend: React 19 + Tailwind + shadcn + framer-motion + sonner. Custom `nl` color palette in tailwind.config.js.
- Collections: users, user_sessions, listings, transactions, disputes, wallet_history.

## User Personas
- Admin/Moderator: oversee platform, approve seller verification, resolve disputes.
- Seller (merchant/small_trader/big_trader): must be verified to post listings; receives escrow funds.
- Buyer (general/premium): funds escrow, confirms delivery, can dispute.

## Implemented (2026-06-28)
- Auth: register/login via email OR phone + password; Emergent Google OAuth (/auth/google/session); session tokens; admin seeding.
- Roles & seller verification flow (apply -> admin approve/reject -> verified badge).
- Escrow state machine: created -> funded -> shipped(delivered by seller) -> released; plus disputed/refunded/cancelled. 1.5% platform fee; seller wallet credited on release.
- Transaction types: sell_safely, buy_safely, custom, contract (with terms).
- Classified marketplace: listings CRUD (verified sellers only), search/category/condition/sort filters, listing detail with "Buy with Escrow" (auto-resolves seller from listing_id).
- Wallet: balance + history + mock withdraw (atomic decrement).
- Admin panel: overview stats, verifications, disputes (release/refund), users table.
- Landing page, dashboards, full responsive UI with design system.

## Test Credentials
See /app/memory/test_credentials.md (admin@nirapod.com / Admin@123; seller1@test.com & buyer1@test.com / Test@123).

## Backlog / Next
- P1: Real Bangladeshi payment gateway (bKash/Nagad PGW) — currently MOCKED.
- P1: Image upload via object storage for listings (currently image URLs).
- P2: In-app chat between buyer/seller; notifications/email (Resend).
- P2: Ratings & reviews; seller storefront pages.
- P2: Refactor server.py into modules; MongoDB aggregation for stats; brute-force lockout; phone normalization (+88).
