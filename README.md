# Dcng

# MASTER BUILD PROMPT: DIRECT CONNECTION NG (DC NG) — VERSION 1 PROTOTYPE

## 1. PROJECT OVERVIEW & SUPPORTING ATTACHMENTS

Build a mobile-first web application prototype (PWA-ready) for **Direct Connection NG (DC NG)** — tagline: *"Find a home directly. No agent wahala."*

**Attached Reference Documents:**

- **`DC_NG_PRD.pdf`**: Use as the supporting source for user personas, detailed user journeys, business rules, and launch KPIs.

- **`DC_NG_Design_Spec.pdf`**: Use as the supporting source for visual color swatches, shade ramps, typography hierarchy, spacing, and component styling.

**Core Mission:** Connect verified landlords directly with verified tenants in **Calabar, Cross River State, Nigeria** (specifically State Housing, Parliamentary Extension, CICC, and Marian Road) to eliminate the 20% agent and legal fee stack.

---

## 2. STRICT SCOPE GUARDRAILS (DO NOT GO OUTSIDE CONTEXT)

Follow these exact Version 1 boundaries. Do NOT add unrequested features:

- **Location Scope:** Calabar ONLY (State Housing, Parliamentary Extension, CICC, Marian Road). Do NOT include Abuja, Lagos, or other states.

- **Property Category:** Residential rentals ONLY. Do NOT include hotels, short-lets, or property sales.

- **Communication:** Do NOT build a custom in-app chat or calling engine. Once a tenant unlocks a landlord, hand off directly to the landlord's phone number (`tel:`) and WhatsApp (`https://wa.me/...`).

- **Verification:** Do NOT integrate paid live NIN or land registry APIs. All landlord ownership documents and tenant IDs go into the Admin Verification Queue for manual approval.

- **Pricing Rules (Fixed):**

  - Tenant Unlock Fee: **₦3,000** per landlord unlock (one-time payment per property).

  - Landlord Verification Fee: **₦5,000** standard fee, with a **"Founding 50 Calabar Landlord (₦0 Free Waiver)"** promo option.

---

## 3. VISUAL DESIGN & MOBILE-FIRST UI SYSTEM

Follow `DC_NG_Design_Spec.pdf` strictly:

- **Viewport:** Mobile-first layout (full-width on mobile; centered clean 480px–520px mobile app frame on desktop screens with subtle side margins). Minimum 44px height for all buttons and tap targets.

- **Color Palette:**

  - Primary Brand (Trust Emerald): `#0F766E` (primary buttons, active filters, header accents)

  - Verified / Available Green: `#16A34A` on `#DCFCE7` soft mint pill background

  - Taken / Locked Red: `#DC2626` on `#FEE2E2` soft rose pill background

  - Pending / Warning Amber: `#D97706` on `#FEF3C7` soft amber pill background

  - Page Background: `#F8FAFC`

  - Card Surface: `#FFFFFF` with `1px solid #E2E8F0` border and `12px` border radius

  - Text Primary: `#0F172A` | Text Secondary: `#475569`

- **Typography:** `Inter` or `Plus Jakarta Sans`. Always format currency clearly in Nigerian Naira (`₦1,500,000 / yr`, `₦3,000`). Make the annual rent the boldest, most scannable text on every property card (`20px–22px`, Bold).

- **Persistent Top Demo Role Switcher:** Place a compact, high-contrast pill bar at the very top of the screen so the presenter can switch seamlessly between:

  `[ Tenant View ]` | `[ Landlord View ]` | `[ Admin View ]`

  All changes made in one role MUST appear immediately when switching to another role.

---

## 4. LOCAL STORAGE DATA MODEL & PRE-POPULATED CALABAR SEED DATA

Keep the following entities in the browser's versioned `localStorage` state. The first visit seeds
exactly six Calabar listings. No database, backend, login, or environment variables are required;
state is local to the current browser and does not sync across devices. Clearing this site's storage
restores the seed data. This is a demo only: do not enter real identity or ownership documents.

1. **`Property`**

   - `id`, `title`, `area` (`"State Housing" | "Parliamentary Extension" | "CICC" | "Marian Road"`)

   - `property_type` (`"Self-Contained" | "1-Bedroom Flat" | "2-Bedroom Flat" | "3-Bedroom Flat"`)

   - `annual_rent_ngn` (number)

   - `condition` (string, e.g., "Newly Renovated", "Newly Built", "Well Maintained")

   - `security_features` (string, e.g., "Fenced & Gated, 24/7 Security Guard, Streetlight")

   - `description` (string)

   - `image_url` (string)

   - `landlord_name` (string), `landlord_phone` (string, format `+234...`), `landlord_nin` (string)

   - `ownership_doc_type` (`"C of O" | "Deed of Assignment" | "Power of Attorney" | "Survey & Building Plan" | "Utility Bill + Tenement Rate"`)

   - `ownership_doc_file` (string/file reference)

   - `founding_50_waiver` (boolean)

   - `verification_status` (`"Verified" | "Pending" | "Rejected"`)

   - `availability_status` (`"Available" | "Taken" | "Paused"`)

   - `last_confirmed_at` (timestamp)

   - `unlock_count` (number, default 0)

2. **`UnlockTransaction`**

   - `id`, `property_id`, `tenant_name`, `tenant_id_type` (`"NIN" | "Voter's Card" | "Passport"`), `tenant_id_number`, `amount_ngn` (`3000`), `payment_status` (`"Paid"`), `payment_reference`, `unlocked_at`

3. **`AvailabilityLog`**

   - `id`, `property_id`, `landlord_name`, `response` (`"YES" | "NO"`), `responded_at`

4. **`Report`**

   - `id`, `property_id`, `property_title`, `reason` (`"House is already taken" | "Landlord unreachable" | "Suspected fake listing" | "Price mismatch"`), `details`, `status` (`"Open" | "Resolved"`), `created_at`

**Pre-Populate Exactly 6 Realistic Calabar Listings:**

1. **Modern Self-Contained Room** | Marian Road | Self-Contained | `₦1,500,000/yr` | Status: `Verified`, `Available` (Confirmed Today, 8:02 AM) | Landlord: Mr. Bassey Ekpo (`+2348030001111`) | Doc: Deed of Assignment | Unlocks: 4

2. **Spacious 2-Bedroom Flat (POP & Tiled)** | State Housing | 2-Bedroom Flat | `₦2,200,000/yr` | Status: `Verified`, `Available` (Confirmed Today, 8:05 AM) | Landlord: Mrs. Ekaette Okon (`+2348030002222`) | Doc: C of O | Unlocks: 6

3. **Executive 1-Bedroom Apartment** | Parliamentary Extension | 1-Bedroom Flat | `₦2,000,000/yr` | Status: `Verified`, `Available` (Confirmed Today, 8:10 AM) | Landlord: Chief Ita Henshaw (`+2348030003333`) | Doc: Power of Attorney | Unlocks: 3

4. **Newly Built 2-Bedroom Flat** | CICC | 2-Bedroom Flat | `₦2,500,000/yr` | Status: `Verified`, `Taken` (Updated Today, 8:01 AM) | Landlord: Engr. Etim Udoh (`+2348030004444`) | Doc: Survey & Building Plan | Unlocks: 7

5. **Clean Self-Contained Studio** | Marian Road | Self-Contained | `₦1,350,000/yr` | Status: `Verified`, `Available` (Confirmed Today, 8:15 AM) | Landlord: Mr. Effiong Archibong (`+2348030005555`) | Doc: Utility Bill + Tenement Rate | Unlocks: 2

6. **3-Bedroom Family Flat** | Parliamentary Extension | 3-Bedroom Flat | `₦2,800,000/yr` | Status: `Pending`, `Available` | Landlord: Dr. Nsa Orok (`+2348030006666`) | Doc: Deed of Assignment | Unlocks: 0

---

## 5. SCREEN-BY-SCREEN FUNCTIONAL SPECIFICATIONS

### VIEW A: TENANT VIEW

**1. Property Feed (Home Screen)**

- Clean compact header: **DC NG** logo + subtitle *"Verified landlords in Calabar. ₦0 agent fees."*

- Filter Bar (no clutter):

  - Horizontal scrollable Area Chips: `All`, `State Housing`, `Parliamentary Extension`, `CICC`, `Marian Road`.

  - Property Type dropdown (`All Types`, `Self-Contained`, `1-Bedroom Flat`, `2-Bedroom Flat`, `3-Bedroom Flat`).

  - Max Annual Rent filter dropdown (`Any`, `Up to ₦1.5M`, `Up to ₦2.0M`, `Up to ₦2.5M`, `Up to ₦3.0M`).

- **Strict Visibility Rule:** Only display properties where `verification_status === "Verified"`. Do NOT show `Pending` or `Rejected` properties to tenants.

- **Property Card Layout:**

  - 16:10 property photo with two clean overlay badges:

    - Top-left: `✓ Verified Owner` (Green pill)

    - Top-right: `● Available Today` (Green pill) OR `✕ Taken` (Red pill) OR `⏸ Unconfirmed (Paused)` (Amber pill)

  - Bold Annual Rent (`₦1,500,000 / yr`) + small green savings tag (`Save ~₦300,000 in agent fees` calculated as 20% of annual rent).

  - Property Title, Area pin (`Marian Road, Calabar`), Condition & Security tags, and live availability timestamp (`Confirmed Available Today at 8:02 AM`).

**2. Property Detail & ₦3,000 Unlock Flow**

- Full property photo, Verified Owner badge, live availability status banner, full description, condition, security features, and a **"Report Listing"** button (opens a modal to submit a `Report` record).

- **Sticky Bottom Action Bar (Enforce Availability Rules Strictly):**

  - **State 1 — `Available` and NOT yet unlocked:**

    - Left side: `₦3,000 one-time unlock · ₦0 agent fee`

    - Right side: Primary Emerald button: **"Pay ₦3,000 to Unlock Owner"**

  - **State 2 — `Taken` OR `Paused`:**

    - Disable and lock the button completely. Show muted red/grey bar: **"House Taken — Contact Locked (No Payment Allowed)"** (or **"Listing Paused Pending Landlord Confirmation"**). Tenants must NEVER be able to pay ₦3,000 for an unavailable property.

  - **State 3 — Unlocked (After ₦3,000 Payment):**

    - Replace the payment bar with a green **"Owner Contact Unlocked"** card showing:

      - Landlord's Full Name & Verified Badge

      - Landlord's Phone Number with a **"Call Owner"** button (`tel:[phone]`)

      - A prominent green **"Chat on WhatsApp"** button (`https://wa.me/[phone]?text=Hello, I unlocked your [Property Title] listing on Direct Connection NG...`)

- **2-Step Checkout Modal (Triggered by "Pay ₦3,000 to Unlock Owner"):**

  - *Step 1 — Tenant Identity Check:* Input Full Name, select ID Type (`NIN`, `Voter's Card`, or `Passport`), enter ID Number, and optional ID image upload. Validate inputs before proceeding.

  - *Step 2 — Simulated Paystack Payment:* Summary showing Property Title, `Unlock Fee: ₦3,000`, `Agent Fee: ₦0`, and a **"Pay ₦3,000 Now"** button.

  - *On Success:* Create an `UnlockTransaction` record, increment the property's `unlock_count` by `1`, mark this property as unlocked for the current tenant session, close modal, and reveal the Call & WhatsApp buttons immediately.

---

### VIEW B: LANDLORD VIEW

**1. The 8:00 AM Daily Availability Pop-Up (Google 2FA Prompt Style)**

- Include a prominent demo trigger button at the top of the Landlord Dashboard: **"Simulate 8:00 AM Daily Availability Prompt"**.

- Clicking it opens a clean, centered, high-focus modal designed like a Google 2-Step Verification screen prompt (no login required, instant 1-tap action):

  - Top Shield Icon + Header: **Daily Availability Check (8:00 AM)**

  - Property selector (if landlord has multiple listings) + clear question: *"Is your **[Property Title]** in **[Area]** still available for rent today?"*

  - Two large, full-width, side-by-side buttons:

    - **YES — Still Available** (Solid Green `#16A34A`): Immediately sets `availability_status = "Available"`, updates `last_confirmed_at` to the current exact time, logs an `AvailabilityLog` entry (`YES`), and shows a brief confirmation toast.

    - **NO — It's Taken** (Solid Red `#DC2626`): Immediately sets `availability_status = "Taken"`, logs an `AvailabilityLog` entry (`NO`), and immediately locks the ₦3,000 payment button on the Tenant View.

- Include a short note beneath the buttons: *"Note: Listings unconfirmed for 48 hours are automatically paused so tenants never pay for taken houses."*

**2. My Listings & Interest Counter**

- Display the landlord's submitted properties showing:

  - Verification Badge (`Verified`, `Pending`, or `Rejected`)

  - Live Availability Badge (`Available`, `Taken`, or `Paused`) + `last_confirmed_at` timestamp

  - **Tenant Interest Counter:** e.g., *"6 Verified Tenants Unlocked Your Contact"*

  - Quick toggle button to manually mark as `Available` or `Taken` anytime.

**3. List a New Property (Onboarding Form)**

- Form fields:

  - Property Title, Calabar Area dropdown (`State Housing`, `Parliamentary Extension`, `CICC`, `Marian Road`), Property Type, Annual Rent in ₦, Condition, Security Features, Description, Property Photo upload/URL.

  - **Tiered Proof of Ownership Section:** Landlord Full Name, WhatsApp Phone Number, Landlord NIN, Ownership Document Type dropdown (`C of O`, `Deed of Assignment`, `Power of Attorney`, `Survey & Building Plan`, `Utility Bill + Tenement Rate`), and Document Upload field.

  - **Fee Toggle:** Radio/toggle selector between:

    - `Founding 50 Calabar Landlord Promo (₦0 Waiver — First Year Free)` (default selected)

    - `Standard Verification Fee (₦5,000)`

- Submitting saves the property to browser storage with `verification_status: "Pending"`, `availability_status: "Available"`, and shows a confirmation message that DC NG Admin will review and grant the Verified Badge.

---

### VIEW C: ADMIN VIEW (DC NG OPERATIONS)

**1. Top KPI Dashboard (4 Cards — Live Calculated from Browser Storage)**

- **Verified Landlords:** `[Count of Verified] / 200 Calabar Target` (with progress bar)

- **Active Available Homes:** Count of properties where `verification_status === "Verified"` AND `availability_status === "Available"`

- **Total Tenant Unlocks:** Sum of all `unlock_count` / `UnlockTransaction` records

- **Total Unlock Revenue:** `Total Unlocks × ₦3,000` (formatted in ₦)

**2. Pending Verification Queue**

- Lists all properties where `verification_status === "Pending"` (pre-seeded with Dr. Nsa Orok's 3-Bedroom Flat plus any new property submitted from Landlord View).

- Displays landlord name, phone, NIN, submitted `ownership_doc_type`, and whether they used the Founding 50 Waiver.

- Two action buttons per item:

  - **"Approve & Grant Verified Badge"** (Sets `verification_status = "Verified"` so it immediately appears on the Tenant View feed).

  - **"Reject"** (Sets `verification_status = "Rejected"`).

**3. All Listings Control & Tenant Reports**

- Compact table/list of all properties with quick status dropdown (`Available`, `Taken`, `Paused`) so Admin can manually pause stale or flagged listings.

- **Tenant Reports Panel:** Displays all submitted `Report` entries with property title, reason, timestamp, and a **"Mark Resolved"** / **"Pause Listing"** button.

---

## 6. INTERACTIVE VERIFICATION CHECKLIST (MUST WORK END-TO-END)

Before finishing, ensure these 4 live demo loops work without page refreshes breaking state:

1. **Admin Approval Loop:** Submit a new house in Landlord View -> Switch to Admin View -> Approve it -> Switch to Tenant View and confirm it appears with a green `✓ Verified Owner` badge.

2. **8:00 AM Pop-Up Lock Loop:** In Landlord View, click "Simulate 8:00 AM Daily Availability Prompt" -> Tap **"NO — It's Taken"** -> Switch to Tenant View and confirm the listing now shows `✕ Taken` and the ₦3,000 button is locked/disabled.

3. **₦3,000 Tenant Unlock Loop:** In Tenant View, open an `Available` house -> Complete Step 1 (NIN/ID) and Step 2 (₦3,000 Payment) -> Confirm the Landlord's phone number and WhatsApp button appear immediately, and check Admin View to confirm Total Unlocks and Revenue increased by ₦3,000.

4. **Report Loop:** In Tenant View, submit a Report on a listing -> Switch to Admin View and confirm the report appears in the Tenant Reports Panel.

This project was built with [Lovable](https://lovable.dev).

**Live app**: https://dcng.lovable.app

## Build with Lovable

Continue developing this project in the [Lovable editor](https://lovable.dev/projects/53cd41e9-e761-4fd3-b1ad-f2d253391a7c).

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: every change made in Lovable is committed straight to this repository.
- **Full ownership**: this code is yours. Push to `main` on GitHub and your changes sync back into Lovable, ready for your next prompt.

## Development

Prefer working locally? You need Node.js and npm — [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
```
