# Grace Basket 2026

> **"…inasmuch as you did it to one of the least of these My brethren, you did it to Me." — Matthew 25:40**

[![React](https://img.shields.io/badge/React-19.0-blue?logo=react)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.x-blue?logo=typescript)](https://www.typescriptlang.org/)
[![Vite](https://img.shields.io/badge/Vite-8.x-646CFF?logo=vite)](https://vitejs.dev/)
[![Tailwind CSS](https://img.shields.io/badge/TailwindCSS-v4-38B2AC?logo=tailwindcss)](https://tailwindcss.com/)
[![Express](https://img.shields.io/badge/Express-4.21-lightgrey?logo=express)](https://expressjs.com/)

---

## 📖 About The Project

**Grace Basket 2026** is the official landing page and outreach platform for **Global Harvest Church Island's** annual Christmas food outreach initiative.

During the festive season, when many gather around full tables with family, thousands of underprivileged households struggle to afford basic meals. Grace Basket exists to bridge that divide by providing standard, wholesome holiday food hampers directly to families in need.

### Key Highlights
* **550+ Families Fed to Date**: Ongoing outreach bringing real food relief and hope to communities.
* **100% Direct Impact**: Every naira donated goes directly toward purchasing, packaging, and distributing food items.
* **Streamlined Giving**: Simplified bank transfer details modal with one-click account copying.

---

## 🧭 Application & User Flow

The web application is designed as an interactive, single-page application (SPA) with smooth contextual view switching and modal overlays.

```
                              ┌────────────────────────────────────────┐
                              │               User Visits              │
                              └───────────────────┬────────────────────┘
                                                  │
                                                  ▼
                        ┌────────────────────────────────────────────────────┐
                        │             Main Landing Experience                │
                        │                                                    │
                        │  • Hero Section with dynamic photo carousel        │
                        │  • "Our Mandate" & 3 Guiding Pillars               │
                        │  • Verified Impact Statistics (550+ fed, 100%)     │
                        │  • Interactive Donation Tiers (1, 5, 10, 20+)      │
                        │  • Sticky Navigation & Floating Action Triggers    │
                        └─────────┬────────────────────────────────┬─────────┘
                                  │                                │
            Click "What’s in a    │                                │ Click "Sponsor a Basket" /
            Family Basket?"       │                                │ "Bank Transfer Details"
                                  ▼                                │
            ┌───────────────────────────────────┐                  │
            │     Service Detail Sub-View       │                  │
            │  (`ServiceDetailView.tsx`)        │                  │
            │                                   │                  │
            │  • Full hamper itemized contents  │                  │
            │  • High-resolution hamper photo   │                  │
            │  • Integrated transfer details    │                  │
            │  • "Back to Home" navigation      │                  │
            └─────────────────┬─────────────────┘                  │
                              │                                    │
                              │                                    ▼
                              │                   ┌───────────────────────────────────┐
                              │                   │      Payment Details Modal        │
                              │                   │         (`Modals.tsx`)            │
                              │                   │                                   │
                              │                   │  • Providus Unity Bank info       │
                              │                   │  • Account name & number          │
                              └──────────────────►│  • 1-Click copy to clipboard      │
                                                  │  • Transfer reference guidance    │
                                                  └───────────────────────────────────┘
```

### Detailed Flow Breakdown

1. **Sticky Header (`Navbar.tsx`)**:
   - Provides brand identity with custom Midnight Blue (`#0B192C`) and Champagne Gold (`#D4AF37`) themes.
   - Smooth-scrolls to the `#mandate` or `#donation-tiers` sections.
   - Features a responsive mobile drawer menu and instant "Sponsor a Basket" modal CTA.

2. **Hero Section (`Hero.tsx`)**:
   - Rotates through photography from past Christmas distributions.
   - Highlights the scripture from Matthew 25:40 and the call to action.
   - Offers dual actions: immediate sponsorship modal launch or direct bank transfer inspection.

3. **Mandate & Guiding Pillars (`AboutSection.tsx`)**:
   - Details the spiritual and operational foundations:
     - **Fulfil Christ’s Mandate**: Putting love for God and neighbour into action.
     - **Help more Families**: Following Christ's example of feeding the hungry.
     - **Inherit His Promises**: Sowing seeds in faith and remembering God's promises.
   - Displays real-time impact numbers (550+ families, 100% direct impact).

4. **Interactive Donation Showcase (`ServicesSection.tsx`)**:
   - Interactive hover cards letting donors explore sponsorship levels.
   - Image updates dynamically as the user hovers over different tiers.
   - Direct button link transitioning into the Hamper Breakdown sub-view.

5. **Hamper Breakdown View (`ServiceDetailView.tsx`)**:
   - In-depth look into what each sponsored family receives in their Christmas hamper.
   - Includes full food item checklist and an inline bank transfer card.

6. **Payment Details Modal (`Modals.tsx`)**:
   - Accessible from any CTA across the application.
   - Shows church account details (Providus Unity Bank, Account No: `1309155927`).
   - One-click clipboard copy button with visual confirmation to facilitate mobile banking transfers.

7. **Micro-Interactions (`CustomCursor.tsx`)**:
   - On desktop/fine-pointer devices, a hardware-accelerated (LERP-based, 60–120 FPS) floating basket indicator softly follows the mouse cursor without obstructing interactions.

---

## 🎁 Donation Tiers & Basket Contents

Donors can choose from flexible sponsorship packages:

| Tier | Package | Amount | Impact |
| :--- | :--- | :--- | :--- |
| **01** | Feed 1 Family | ₦30,000 | 1 Full Christmas Food Hamper |
| **02** | Feed 5 Families | ₦150,000 | 5 Standard Hampers for 5 Distinct Households |
| **03** | Feed 10 Families | ₦300,000 | 10 Abundant Christmas Hampers |
| **04** | Community Outreach Partner | ₦600,000+ | 20+ Food Baskets for Wide-Scale Community Reach |

### What is in Each Standard Christmas Hamper?
* 4kg Premium Parboiled Rice
* 1L Vegetable Cooking Oil
* 1kg Beans
* 2kg Garri
* 2 packs of Spaghetti
* Seasoning cubes, Tomato paste & Salt

---

## 🏗️ Project Architecture & File Structure

```
gracebasket-main/
├── dist/                   # Production build outputs (created on build)
├── src/
│   ├── assets/             # Local images and static assets
│   ├── components/
│   │   ├── AboutSection.tsx        # Mandate, scripture, 3 pillars, & impact stats
│   │   ├── CustomCursor.tsx        # Smooth LERP pointer follower with Grace Basket icon
│   │   ├── FloatingFramerBar.tsx   # Auxiliary floating action widget
│   │   ├── Footer.tsx              # Footer with scripture, quick links, & copyrights
│   │   ├── Hero.tsx                # Dynamic image carousel, hero typography & CTAs
│   │   ├── Modals.tsx              # Account details modal with copy-to-clipboard
│   │   ├── Navbar.tsx              # Sticky navigation capsule & responsive mobile menu
│   │   ├── ServiceDetailView.tsx   # Detailed "What's in a Family Basket" breakdown view
│   │   └── ServicesSection.tsx     # Interactive donation tiers showcase
│   ├── App.tsx             # Root component managing view state, scroll, & modal state
│   ├── data.ts             # Static data store: tiers, pillars, bank info, images
│   ├── index.css           # Tailwind CSS imports and typography variables
│   ├── main.tsx            # React application entry point
│   └── types.ts            # TypeScript interfaces (DonationTier, BankAccountDetails)
├── index.html              # HTML shell with Google Fonts preloading
├── package.json            # Node.js dependencies and script definitions
├── server.js               # Lightweight Express production server for hosting
├── tsconfig.json           # TypeScript configuration
├── vercel.json             # Vercel SPA routing configuration
└── vite.config.ts          # Vite build and plugin configuration
```

---

## 🛠️ Technology Stack

* **Frontend Framework**: [React 19](https://react.dev/) with [TypeScript](https://www.typescriptlang.org/)
* **Build Tooling**: [Vite 8](https://vitejs.dev/)
* **CSS & Design System**: [Tailwind CSS v4](https://tailwindcss.com/)
* **Typography**: Plus Jakarta Sans & Playfair Display
* **Icons**: [Lucide React](https://lucide.dev/)
* **Animation & Polish**: [Motion](https://motion.dev/) & hardware-accelerated requestAnimationFrame loops
* **Production Static Server**: [Express](https://expressjs.com/) (Node.js)

---

## 🚀 Getting Started

### Prerequisites
* **Node.js**: `v22.12.0` or later
* **npm**: `v10.x` or later

### Installation

1. Clone or navigate to the repository directory:
   ```bash
   cd gracebasket-main
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Start the local development server:
   ```bash
   npm run dev
   ```
   The application will be accessible at `http://localhost:3000`.

### Available Scripts

* `npm run dev`: Runs Vite in development mode with HMR (`--port=3000 --host=0.0.0.0`).
* `npm run lint`: Performs type checking without emitting files (`tsc --noEmit`).
* `npm run build`: Compiles and bundles production assets into `dist/`.
* `npm run preview`: Previews the production build locally via Vite.
* `npm start`: Runs the Node.js Express server (`server.js`) to serve the production build on the configured `PORT`.

---

## 🌐 Deployment

### Vercel
1. Import the repository into [Vercel](https://vercel.com/).
2. The included `vercel.json` automatically configures single-page rewrite rules to route all traffic to `index.html`.
3. Build command: `npm run build`
4. Output directory: `dist`

### Firebase App Hosting / Google Cloud Run / Docker
1. The project includes a production Node server in `server.js`.
2. App hosting platforms run `npm run build` followed by `npm start`.
3. The server automatically binds to `0.0.0.0` on the port assigned by `process.env.PORT` (defaults to `8080`).

---

## 🏛️ Organization & Contact

* **Organization**: Global Harvest Church Island
* **Initiative**: Grace Basket 2026
* **Purpose**: Spreading the joy and love of Christ to families through Christmas food hampers.
