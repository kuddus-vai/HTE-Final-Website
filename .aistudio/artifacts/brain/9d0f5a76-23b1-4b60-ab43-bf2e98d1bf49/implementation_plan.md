# Universal Onboarding & 1-Click Permanent NFC Card Binding — Implementation Plan

Comprehensive blueprint to implement the **Universal Packaging QR Code (`/setup`)** and **1-Click Physical Card Binding & Permanent Lock** system for High-Tech Enterprise BD (`hightechenterprise.xyz`).

---

## 1. Operational & Architectural Architecture

### The Zero-Custom-Paperwork Problem & Solution
- **The Challenge**: Printing custom paper slips or unique activation instructions for each card increases manufacturing costs, slows fulfillment, and introduces human packing errors.
- **The Solution**: 
  1. **One Universal QR Code** printed identically on the back of every box/envelope: `https://hightechenterprise.xyz/setup`.
  2. **Hardware UID Encoded Chip**: Every physical chip is laser-marked and encoded with its hardware URL: `https://hightechenterprise.xyz/{card_uid}` (e.g. `HTC-BLANK-1001`).
  3. **1-Click Permanent Claim**: When the client taps their physical card while logged in, they claim permanent ownership with a single tap. Zero scratch-off PINs, zero custom paperwork.

```
┌────────────────────────────────────────────────────────────────────────┐
│                   STANDARDIZED PACKAGING (100% IDENTICAL)              │
│                                                                        │
│   Box Back Print: Universal QR Code ──► https://hightechenterprise.xyz/setup
│   Inside: Physical Card with Chip   ──► https://hightechenterprise.xyz/{card_uid}
└───────────────────────────────────┬────────────────────────────────────┘
                                    │
                                    ▼
┌────────────────────────────────────────────────────────────────────────┐
│               PHASE 1: CLIENT SETS UP PROFILE (/setup)                 │
│                                                                        │
│   1. Client scans universal QR code on box.                            │
│   2. Registers account with Email & Password.                          │
│   3. Fills in profile: Name, Title, Company, WhatsApp, Website, Avatar. │
│   4. Prompted: "Profile Ready! Now tap your physical card to bind."    │
└───────────────────────────────────┬────────────────────────────────────┘
                                    │
                                    ▼
┌────────────────────────────────────────────────────────────────────────┐
│          PHASE 2: FIRST PHYSICAL CARD TAP (1-CLICK CLAIM)              │
│                                                                        │
│   1. Client taps physical card on phone ──► /{card_uid}                │
│   2. System detects card is unassigned & client is authenticated.      │
│   3. Shows 1-click modal: "Bind HTC-BLANK-1001 to [Your Name]?"        │
│   4. Client taps "Claim & Activate Permanently".                       │
└───────────────────────────────────┬────────────────────────────────────┘
                                    │
                                    ▼
┌────────────────────────────────────────────────────────────────────────┐
│             PHASE 3: PERMANENT DATABASE LOCK & RESOLUTION              │
│                                                                        │
│   In Supabase 'nfc_cards':                                             │
│     - assigned_profile_id = client_profile.id                          │
│     - assigned_user_id    = client_user.id                             │
│     - status              = 'active'                                   │
│   In Supabase 'profiles':                                              │
│     - card_uid            = 'HTC-BLANK-1001'                           │
│                                                                        │
│   Permanent Routing:                                                   │
│   Any future tap to /HTC-BLANK-1001 loads client's live profile instantly!
│   Security Lockout: No other person can rebind or steal the card.       │
└────────────────────────────────────────────────────────────────────────┘
```

---

## 2. Key User Flows & Deliverables

### A. Dedicated Universal Setup Portal (`src/pages/SetupPage.tsx`)
- Route: `/setup`
- Mobile-first, guided 3-step onboarding experience:
  - **Step 1: Account Creation**: Email & Password setup (or fast login for returning clients).
  - **Step 2: Profile Persona Builder**: Name, Designation, Company, WhatsApp number, Website, Avatar image upload, and bio.
  - **Step 3: Ready to Tap Guide**: Visual interactive animation showing how to tap their physical card (iPhone top edge / Android center-back) to complete binding.
- Includes a **"Packaging Studio / Download Universal QR"** tool in the Admin dashboard so HTE can download crisp SVG/PNG packaging print files for box manufacturers.

### B. 1-Click Permanent Card Binding (`src/components/PublicNfcProfileView.tsx` & `src/services/nfcService.ts`)
- When a user navigates to `/{card_uid}` (e.g. `/HTC-BLANK-1001`):
  - **If Unassigned & User is Logged In**:
    - Renders an interactive Claim Card dialog:
      - *"Unassigned NFC Card Detected: HTC-BLANK-1001"*
      - Shows current user's profile badge.
      - **"Claim & Bind to My Profile (1-Click)"** button.
      - On click: Immediately writes permanent binding to Supabase, updates local cache, and transitions directly to the active live profile.
  - **If Unassigned & User is NOT Logged In**:
    - Shows: *"Blank NFC Smart Card. Log in or scan packaging QR to claim."*
    - Button: *"Sign In & Claim This Card"*, passing `?claim={card_uid}` so it binds immediately after login.
  - **If Already Assigned**:
    - Resolves directly to the owner's live digital profile with full contact save, WhatsApp, and website features.
    - Displays a discrete footer link for the card owner: *"Manage / Edit Profile"* linking to `/dashboard`.

### C. Backend & Supabase Service Extensions (`src/services/nfcService.ts`)
- **`bindCardPermanently(cardUid: string, profileId: string, userId: string)`**:
  - Validates card is not already owned by another user.
  - Updates `nfc_cards` record: `assigned_profile_id = profileId`, `assigned_user_id = userId`, `status = 'active'`.
  - Updates `profiles` record: `card_uid = cardUid`.
  - Broadcasts `htc_nfc_update` event so all tabs sync in real time.
- **`unbindCard(cardUid: string, userId: string)`**:
  - Allows the verified owner to release or transfer the card if needed.

### D. App Router & Navigation (`src/App.tsx`)
- Add page route: `page === 'setup'` accessible at `/setup`.
- Synchronize history and URL query parameters for seamless `claim={card_uid}` flow.

---

## 3. Implementation Sequence & Status
- [x] **Step 1: Service Methods (`src/services/nfcService.ts`)** — COMPLETED
  - Implemented `bindCardPermanently(cardUid, profileId, userId)` with Supabase sync and local persistence.
  - Enhanced `getProfileBySlug` to automatically recognize any `HTC-*` hardware code.
  - Added `unbindCard(cardUid, userId)` for release/transfer capabilities.
- [x] **Step 2: Universal Setup Portal (`src/pages/SetupPage.tsx`)** — COMPLETED
  - Built responsive 3-step setup wizard with account creation, real-time mobile glassmorphism profile builder, and 1-click binding.
  - Added `/setup` to `VALID_PAGES`, `PAGE_TITLES`, and dynamic routing in `src/App.tsx`.
- [x] **Step 3: 1-Click Claim Experience (`src/components/PublicNfcProfileView.tsx`)** — COMPLETED
  - Upgraded unassigned card state with instantaneous 1-Click permanent claim for authenticated clients (no PIN required).
  - Added fallback routing to `/setup?claim={card_uid}` and `/login?claim={card_uid}` for unauthenticated taps.
  - Added discrete Card Owner quick access bar linking directly to `/dashboard`.
- [x] **Step 4: Universal Packaging QR Studio & Pre-Assignment Tool (`src/pages/DashboardPage.tsx`)** — COMPLETED
  - Added Universal Packaging QR Studio in Tab 3 with live vector PNG download and setup URL copy.
  - Added 1-Click Pre-assign to Client modal tool in Hardware Pool.
- [x] **Step 5: End-to-End Build & Lint Verification** — COMPLETED
  - Co-executed `compile_applet` and `lint_applet` (`tsc --noEmit`): 0 errors, build succeeded.
  - Verified local dev server serving `/setup` and `/HTC-BLANK-1001` with HTTP 200.
