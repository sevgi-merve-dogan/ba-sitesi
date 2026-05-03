#!/usr/bin/env node
/**
 * Stellar Testnet Setup Script
 *
 * Bu script:
 * 1. FOODAID issuer keypair oluşturur ve Friendbot ile fonlar
 * 2. BOOKAID issuer keypair oluşturur ve Friendbot ile fonlar
 * 3. .env.local dosyasını günceller
 *
 * Çalıştır: node scripts/setup-testnet.mjs
 */

import * as StellarSdk from "@stellar/stellar-sdk";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ENV_FILE = path.join(__dirname, "..", ".env.local");

const HORIZON_URL = "https://horizon-testnet.stellar.org";
const FRIENDBOT_URL = "https://friendbot.stellar.org";

const server = new StellarSdk.Horizon.Server(HORIZON_URL);

async function fundAccount(address) {
  console.log(`  Funding ${address.slice(0, 8)}... via Friendbot`);
  const res = await fetch(`${FRIENDBOT_URL}?addr=${address}`);
  if (!res.ok) {
    throw new Error(`Friendbot failed: ${res.statusText}`);
  }
  await new Promise((r) => setTimeout(r, 3000)); // wait for ledger
}

async function setupAsset(code, issuerKeypair, distributorKeypair) {
  const asset = new StellarSdk.Asset(code, issuerKeypair.publicKey());

  // Create trustline from distributor to issuer
  const distAccount = await server.loadAccount(distributorKeypair.publicKey());
  const trustTx = new StellarSdk.TransactionBuilder(distAccount, {
    fee: StellarSdk.BASE_FEE,
    networkPassphrase: StellarSdk.Networks.TESTNET,
  })
    .addOperation(StellarSdk.Operation.changeTrust({ asset, limit: "10000000" }))
    .setTimeout(180)
    .build();
  trustTx.sign(distributorKeypair);
  await server.submitTransaction(trustTx);
  console.log(`  ${code}: Trustline created`);

  // Issue tokens to distributor
  const issuerAccount = await server.loadAccount(issuerKeypair.publicKey());
  const issueTx = new StellarSdk.TransactionBuilder(issuerAccount, {
    fee: StellarSdk.BASE_FEE,
    networkPassphrase: StellarSdk.Networks.TESTNET,
  })
    .addOperation(
      StellarSdk.Operation.payment({
        destination: distributorKeypair.publicKey(),
        asset,
        amount: "1000000",
      })
    )
    .setTimeout(180)
    .build();
  issueTx.sign(issuerKeypair);
  await server.submitTransaction(issueTx);
  console.log(`  ${code}: 1,000,000 tokens issued to distributor`);

  return asset;
}

async function main() {
  console.log("🚀 Stellar Testnet Setup\n");

  // Generate keypairs
  const foodIssuer = StellarSdk.Keypair.random();
  const foodDistributor = StellarSdk.Keypair.random();
  const bookIssuer = StellarSdk.Keypair.random();
  const bookDistributor = StellarSdk.Keypair.random();

  console.log("Generated keypairs:");
  console.log(`  FOODAID Issuer:      ${foodIssuer.publicKey()}`);
  console.log(`  FOODAID Distributor: ${foodDistributor.publicKey()}`);
  console.log(`  BOOKAID Issuer:      ${bookIssuer.publicKey()}`);
  console.log(`  BOOKAID Distributor: ${bookDistributor.publicKey()}\n`);

  // Fund all accounts
  console.log("Funding accounts via Friendbot...");
  await fundAccount(foodIssuer.publicKey());
  await fundAccount(foodDistributor.publicKey());
  await fundAccount(bookIssuer.publicKey());
  await fundAccount(bookDistributor.publicKey());
  console.log("  All accounts funded ✓\n");

  // Setup assets
  console.log("Setting up FOODAID token...");
  await setupAsset("FOODAID", foodIssuer, foodDistributor);

  console.log("Setting up BOOKAID token...");
  await setupAsset("BOOKAID", bookIssuer, bookDistributor);

  // Update .env.local
  const envContent = `NEXT_PUBLIC_STELLAR_NETWORK=testnet
NEXT_PUBLIC_STELLAR_HORIZON_URL=https://horizon-testnet.stellar.org
NEXT_PUBLIC_STELLAR_RPC_URL=https://soroban-testnet.stellar.org

# FOODAID Token
NEXT_PUBLIC_FOOD_AID_ISSUER=${foodIssuer.publicKey()}
FOOD_AID_ISSUER_SECRET=${foodIssuer.secret()}
FOOD_AID_DISTRIBUTOR_PUBLIC=${foodDistributor.publicKey()}
FOOD_AID_DISTRIBUTOR_SECRET=${foodDistributor.secret()}

# BOOKAID Token
NEXT_PUBLIC_BOOK_AID_ISSUER=${bookIssuer.publicKey()}
BOOK_AID_ISSUER_SECRET=${bookIssuer.secret()}
BOOK_AID_DISTRIBUTOR_PUBLIC=${bookDistributor.publicKey()}
BOOK_AID_DISTRIBUTOR_SECRET=${bookDistributor.secret()}
`;

  fs.writeFileSync(ENV_FILE, envContent);
  console.log("\n✅ .env.local güncellendi!");
  console.log("\n📋 Özet:");
  console.log(`  FOODAID: ${foodIssuer.publicKey().slice(0, 12)}...`);
  console.log(`  BOOKAID: ${bookIssuer.publicKey().slice(0, 12)}...`);
  console.log("\n⚠️  Gizli anahtarları paylaşmayın!");
  console.log("\n▶  npm run dev ile başlatın");
}

main().catch((err) => {
  console.error("❌ Hata:", err.message);
  process.exit(1);
});
