# Student Aid Platform — Stellar Blockchain

A transparent, blockchain-based student aid platform built on the **Stellar testnet**. Verified university students can receive FOODAID and BOOKAID tokens from donors, save them in a personal piggy bank, and spend them at approved merchants, pay telecom bills, or shop in the marketplace.

---

## Screenshots

| Home / Aid Requests | Donation Modal | Marketplace |
|---|---|---|
| ![Home](docs/screenshots/home.png) | ![Donate](docs/screenshots/donate.png) | ![Market](docs/screenshots/market.png) |

| Piggy Bank (Kumbara) | Bill Payment | Transactions |
|---|---|---|
| ![Kumbara](docs/screenshots/kumbara.png) | ![Bills](docs/screenshots/bills.png) | ![Transactions](docs/screenshots/transactions.png) |

> Add screenshots to `docs/screenshots/` and the table above will render automatically on GitHub.

---

## Live Transaction (Testnet)

A real test donation was submitted on the Stellar testnet:

| | |
|---|---|
| **Transaction Hash** | `10113209168044032` |
| **Network** | Stellar Testnet |
| **Explorer** | [View on stellar.expert](https://stellar.expert/explorer/testnet/tx/10113209168044032#10113209168044033) |

---

## Features

| Feature | Description |
|---|---|
| 🎓 Student Verification | `.edu` / `.edu.tr` email verification flow |
| 💝 Donations | Donors send FOODAID or BOOKAID tokens on-chain with **8.5% platform commission** |
| 🐷 Savings (Kumbara) | Students choose to save received aid or spend immediately |
| 🛒 Marketplace | Öncü Döner, Burger King, İşler Kitap Evi, Kitapyurdu, Migros, A101, BİM, Hakmar, Şok |
| 📲 Telecom Bills | Pay Turkcell / Vodafone / Türk Telekom bills with FOODAID tokens |
| 📱 Communication Aid | Aid requests for phone & internet bills |
| 📋 History | Per-wallet activity log + received aid + donations made |
| 🔑 Freighter Wallet | Browser wallet integration (Freighter extension) |
| 🎭 Demo Mode | Full demo without a real wallet |

---

## Tech Stack

- **Frontend**: Next.js 16 (App Router, Turbopack), TypeScript, Tailwind CSS
- **Blockchain**: Stellar Testnet — FOODAID & BOOKAID as classic Stellar Assets
- **Wallet**: Freighter API v6 (`@stellar/freighter-api`)
- **Smart Contract**: Soroban (Rust, `#![no_std]`) — student registry, aid requests, merchant whitelist
- **State**: React Context + localStorage (demo / savings / activity log)
- **Backend**: Next.js API Routes with in-memory store (swap for PostgreSQL in production)

---

## Project Structure

```
src/
├── app/
│   ├── food/          # Food aid requests
│   ├── book/          # Book aid requests
│   ├── iletisim/      # Telecom aid requests
│   ├── market/        # Marketplace (restaurants + grocery + bookstores)
│   ├── bills/         # Telecom bill payment (Turkcell, Vodafone, Türk Telekom)
│   ├── spend/         # Spend savings at approved merchants
│   ├── request/       # Create new aid request
│   ├── verify/        # Student email verification wizard
│   ├── transactions/  # History: received aid, donations, blockchain txs
│   └── api/           # API routes
├── components/
│   ├── Sidebar.tsx
│   ├── AidRequestCard.tsx
│   ├── DonateModal.tsx    # Donation + kumbara choice modal
│   └── SavingsWidget.tsx  # Floating piggy-bank widget
├── context/
│   └── WalletContext.tsx
├── hooks/
│   ├── useActivity.ts
│   └── useSavings.ts
├── lib/
│   ├── stellar.ts
│   ├── transactions.ts
│   └── store.ts
└── types/index.ts

contracts/student_aid/   # Soroban smart contract (Rust)
scripts/
├── setup-testnet.mjs    # Issues FOODAID + BOOKAID on Stellar testnet
└── distribute-tokens.mjs
docs/
└── screenshots/         # Add your screenshots here
```

---

## Quick Start (Demo Mode)

```bash
git clone https://github.com/YOUR_USERNAME/student-aid-platform.git
cd student-aid-platform
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) → click **🎭 Demo Girişi** to explore without any wallet.

---

## Stellar Testnet Setup (Real Transactions)

### 1. Run the setup script

```bash
node scripts/setup-testnet.mjs
```

This generates FOODAID and BOOKAID issuer keypairs, funds them via Friendbot, issues 1,000,000 of each token, and writes the addresses to `.env.local`.

### 2. Restart the dev server

```bash
npm run dev
```

Now the app will build real Stellar transactions instead of simulating them.

---

## Commission System

Every donation carries an **8.5% platform commission**:

| | |
|---|---|
| Donor pays | `base + ceil(base × 0.085)` |
| Student receives | `base` (the requested amount) |
| Platform receives | `commission` (sent to `NEXT_PUBLIC_PLATFORM_WALLET`) |

Set `NEXT_PUBLIC_PLATFORM_WALLET` in `.env.local` to collect commissions on-chain.

---

## Smart Contract (Soroban)

### Prerequisites

```bash
# Install Rust
curl --proto '=https' --tlsv1.2 -sSf https://sh.rustup.rs | sh
rustup target add wasm32-unknown-unknown

# Install Stellar CLI
cargo install --locked stellar-cli --features opt
```

### Deploy

```bash
# 1. Create and fund a testnet identity
stellar keys generate --global admin --network testnet --fund

# 2. Check your admin address
stellar keys address admin

# 3. Build the contract
cd contracts/student_aid
stellar contract build

# 4. Deploy (replace placeholders with your actual issuer addresses)
stellar contract deploy \
  --wasm target/wasm32-unknown-unknown/release/student_aid.wasm \
  --source admin \
  --network testnet \
  -- \
  --admin $(stellar keys address admin) \
  --food_issuer YOUR_FOOD_ISSUER_ADDRESS \
  --book_issuer YOUR_BOOK_ISSUER_ADDRESS
```

The deploy command prints your **contract address** (starts with `C...`). Save it.

### Invoke the contract

```bash
# Check if a student is verified
stellar contract invoke \
  --id YOUR_CONTRACT_ID \
  --source admin \
  --network testnet \
  -- is_verified \
  --student WALLET_ADDRESS

# Register a student (admin only)
stellar contract invoke \
  --id YOUR_CONTRACT_ID \
  --source admin \
  --network testnet \
  -- register_student \
  --student WALLET_ADDRESS \
  --student_name "Ali Yilmaz"
```

---

## Environment Variables

Create `.env.local` in the project root:

```env
# Generated by setup-testnet.mjs
NEXT_PUBLIC_FOOD_AID_ISSUER=G...
NEXT_PUBLIC_BOOK_AID_ISSUER=G...

# Generated after contract deploy
NEXT_PUBLIC_CONTRACT_ID=C...

# Platform wallet for commission collection
NEXT_PUBLIC_PLATFORM_WALLET=G...
```

---

## Deploy to Vercel

```bash
npm install -g vercel
vercel
```

Add the environment variables above in **Vercel Dashboard → Settings → Environment Variables**.

---

## Explore Transactions

All testnet activity is publicly visible:

```
https://stellar.expert/explorer/testnet/account/YOUR_ADDRESS
https://stellar.expert/explorer/testnet/tx/TX_HASH
```

---

## Token Reference

| Token | Used For | Accepted At |
|---|---|---|
| **FOODAID** | Food + telecom assistance | Restaurants, grocery stores, telecom bills |
| **BOOKAID** | Book assistance | İşler Kitap Evi, Kitapyurdu |

---

## License

MIT
