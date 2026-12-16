# Direct Connection NG (DC NG)

**Find a home directly. No agent wahala.**

**Live Demo:** [https://dcng-beta.vercel.app](https://dcng-beta.vercel.app)

---

## Overview

Direct Connection NG (DC NG) is a mobile-first web application that connects verified landlords directly with verified tenants—starting in **Calabar, Cross River State** (State Housing, Parliamentary Extension, CICC, and Marian Road) before scaling across Nigeria.

### The Problem
Renting a home in Nigeria is expensive and stressful. Tenants frequently pay up to **20% of a year's rent** in stacked agent and legal fees on top of already high rent (e.g., ₦1.5m/yr for a self-contained room on Marian Road or ₦2m+/yr for a 1–2 bedroom flat in State Housing, Parliamentary Extension, and CICC).

### The Solution
* **For Tenants:** Browse verified Calabar homes for free, check live daily availability before paying, verify identity (NIN, Voter's Card, or Passport), and pay a flat **₦3,000** one-time fee to unlock the landlord's direct phone number and WhatsApp chat—with **₦0 agent fees**.
* **For Landlords:** Onboard with valid ID and tiered proof of ownership (C of O, Deed of Assignment, Power of Attorney, Survey & Building Plan, or Utility Bill + Tenement Rate). Confirm property availability in one tap via a **Daily 8:00 AM YES/NO Availability Prompt** so tenants never pay for taken houses.
* **For Admin (DC NG Operations):** Review pending landlord ownership documents, grant or reject Verified Badges, monitor unlock revenue, and resolve tenant reports.

---

## Team Members

1. **Favour Epeke Ele**
2. **Augustine Ishubel Udie**
3. **Favour Igieye Item**
4. **Mary-Ann Chiamaka Ikeh**

---

## AI Tools Used

In accordance with the competition rules, the following AI tools were used during this project:

1. **Gemini** — Used for product brainstorming, unit economics and pricing validation, drafting the Product Requirements Document (PRD), Design Specification, and Master Build Prompt, troubleshooting GitHub/Vercel deployment issues, and writing this README.
2. **Lovable** — Used to generate the initial web application codebase, mobile-first UI components, routing structure, and interactive views.

---

## Key Features (Version 1 Prototype)

* **Demo Role Switcher:** Switch seamlessly between **Tenant View**, **Landlord View**, and **Admin View** with no login required.
* **Verified Calabar Feed:** Filter pre-seeded Calabar listings by area, property type, and maximum annual rent.
* **Live Availability Lock:** When a landlord taps **NO — It's Taken** on the 8:00 AM availability prompt, the ₦3,000 unlock button is immediately locked on the Tenant View.
* **₦3,000 Unlock Flow:** 2-step tenant ID check and simulated Paystack payment that reveals the landlord's direct Call (`tel:`) and WhatsApp (`wa.me`) buttons.
* **Standalone Persistence:** Runs 100% standalone on Vercel using browser `localStorage`, so all approvals, unlocks, availability updates, and reports persist live during testing.

---

## Tech Stack

* **Frontend:** React, TanStack Start, TypeScript, Tailwind CSS, Shadcn UI
* **State & Data:** TanStack Query, browser
