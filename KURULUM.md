# Student Aid Platform — Kurulum Rehberi

## Hızlı Başlangıç (Frontend)

```bash
# 1. Bağımlılıkları yükle
npm install

# 2. Geliştirme sunucusunu başlat (demo verileriyle)
npm run dev
```

Tarayıcıda http://localhost:3000 aç.

---

## Stellar Testnet Token Kurulumu

Gerçek blockchain özelliği için:

```bash
# FOODAID ve BOOKAID tokenlerini oluştur, Testnet'e deploy et
node scripts/setup-testnet.mjs
```

Bu script:
- İki keypair oluşturur (FOODAID issuer + BOOKAID issuer)
- Her hesabı Friendbot ile fonlar
- 1,000,000'ar token ihraç eder
- `.env.local` dosyasını günceller

Ardından:
```bash
npm run dev
```

---

## Token Dağıtımı (Test İçin)

Bir cüzdana token göndermek için:

```bash
# Önce kullanıcı Freighter'da trustline kurmalı (UI'dan yapılır)
# Sonra:
node scripts/distribute-tokens.mjs <WALLET_ADRESI> 100 food
node scripts/distribute-tokens.mjs <WALLET_ADRESI> 80 book
```

---

## Soroban Akıllı Sözleşme (Opsiyonel)

Tam on-chain doğrulama için:

### 1. Rust Kur

```bash
winget install Rustlang.Rustup
# Yeni terminal aç
rustup target add wasm32-unknown-unknown
```

### 2. Stellar CLI Kur

```bash
winget install Stellar.StellarCLI
# veya:
cargo install stellar-cli --features opt
```

### 3. Sözleşmeyi Derle ve Deploy Et

```bash
cd contracts/student_aid

# Derle
stellar contract build

# Test Et
cargo test

# Deploy Et (Testnet)
stellar keys generate --global deployer --network testnet --fund

stellar contract deploy \
  --wasm target/wasm32-unknown-unknown/release/student_aid.wasm \
  --source deployer \
  --network testnet \
  -- \
  --admin <ADMIN_WALLET> \
  --food_issuer <FOOD_ISSUER_PUBLIC> \
  --book_issuer <BOOK_ISSUER_PUBLIC>
```

Deploy edilen CONTRACT_ID'yi `.env.local`'a ekle:
```
NEXT_PUBLIC_CONTRACT_ID=<CONTRACT_ID>
```

---

## Proje Yapısı

```
etkinlik/
├── src/
│   ├── app/
│   │   ├── page.tsx              # Ana sayfa
│   │   ├── food/                 # Yemek yardımı sayfası
│   │   ├── book/                 # Kitap yardımı sayfası
│   │   ├── verify/               # Öğrenci doğrulama
│   │   ├── request/              # Talep oluşturma
│   │   ├── spend/                # Token harcama
│   │   ├── transactions/         # İşlem geçmişi
│   │   └── api/                  # API routes
│   ├── components/
│   │   ├── Sidebar.tsx           # Sol menü
│   │   ├── ConnectButton.tsx     # Freighter bağlantı butonu
│   │   ├── AidRequestCard.tsx    # Yardım talep kartı
│   │   ├── DonateModal.tsx       # Bağış modal
│   │   └── TrustlineSetup.tsx    # Trustline kurulum
│   ├── hooks/
│   │   ├── useFreighter.ts       # Freighter wallet hook
│   │   └── usePlatform.ts        # Platform state hook
│   └── lib/
│       ├── stellar.ts            # Stellar SDK config
│       ├── transactions.ts       # Transaction builders
│       └── store.ts              # In-memory data store
├── contracts/
│   └── student_aid/              # Soroban akıllı sözleşme
│       └── src/lib.rs
└── scripts/
    ├── setup-testnet.mjs         # Token kurulum scripti
    └── distribute-tokens.mjs    # Token dağıtım scripti
```

---

## Nasıl Çalışır?

### Bağışçı Akışı
1. Freighter cüzdanı bağla
2. Food veya Book sayfasına git
3. Öğrenci taleplerini gör
4. "Bağış Yap" butonuna tıkla
5. Freighter'da imzala → Stellar'da işlem gerçekleşir

### Öğrenci Akışı
1. Freighter cüzdanı bağla
2. `/verify` sayfasında edu mail gir
3. Doğrulama kodu ile onayla
4. `/request` sayfasında talep oluştur
5. `/spend` sayfasında onaylı mağazalardan harca

### Token Akışı
```
Bağışçı → (FOODAID/BOOKAID) → Öğrenci cüzdanı
Öğrenci → (FOODAID/BOOKAID) → Onaylı mağaza cüzdanı
```

Her işlem Stellar Testnet'te kayıtlıdır.
Explorer: https://stellar.expert/explorer/testnet
