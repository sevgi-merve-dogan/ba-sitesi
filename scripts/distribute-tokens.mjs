#!/usr/bin/env node
/**
 * Token Dağıtım Scripti
 *
 * Bir cüzdan adresine FOODAID veya BOOKAID gönderir.
 * Bağışçılara ya da test için kullanılır.
 *
 * Kullanım:
 *   node scripts/distribute-tokens.mjs <WALLET_ADDRESS> <AMOUNT> <food|book>
 *
 * Örnek:
 *   node scripts/distribute-tokens.mjs GABCDEF... 100 food
 */

import * as StellarSdk from "@stellar/stellar-sdk";
import dotenv from "dotenv";
import { fileURLToPath } from "url";
import path from "path";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: path.join(__dirname, "..", ".env.local") });

const HORIZON_URL = "https://horizon-testnet.stellar.org";
const server = new StellarSdk.Horizon.Server(HORIZON_URL);

async function main() {
  const [, , recipient, amount, category] = process.argv;

  if (!recipient || !amount || !category) {
    console.error("Kullanım: node scripts/distribute-tokens.mjs <WALLET> <AMOUNT> <food|book>");
    process.exit(1);
  }

  const isFood = category === "food";
  const assetCode = isFood ? "FOODAID" : "BOOKAID";
  const issuerPub = isFood
    ? process.env.NEXT_PUBLIC_FOOD_AID_ISSUER
    : process.env.NEXT_PUBLIC_BOOK_AID_ISSUER;
  const distSecret = isFood
    ? process.env.FOOD_AID_DISTRIBUTOR_SECRET
    : process.env.BOOK_AID_DISTRIBUTOR_SECRET;

  if (!issuerPub || !distSecret) {
    console.error("❌ .env.local'da issuer bilgileri eksik. Önce: node scripts/setup-testnet.mjs");
    process.exit(1);
  }

  const distributorKp = StellarSdk.Keypair.fromSecret(distSecret);
  const asset = new StellarSdk.Asset(assetCode, issuerPub);

  // Check if recipient has trustline
  try {
    const recipientAccount = await server.loadAccount(recipient);
    const hasTrustline = recipientAccount.balances.some(
      (b) => b.asset_type !== "native" && b.asset_code === assetCode
    );

    if (!hasTrustline) {
      console.error(`❌ ${recipient.slice(0, 8)}... adresinin ${assetCode} trustline'ı yok.`);
      console.error("Önce kullanıcı Freighter ile trustline kurmalıdır.");
      process.exit(1);
    }
  } catch {
    console.error(`❌ Alıcı adres bulunamadı: ${recipient}`);
    process.exit(1);
  }

  console.log(`📤 ${amount} ${assetCode} gönderiliyor → ${recipient.slice(0, 12)}...`);

  const distAccount = await server.loadAccount(distributorKp.publicKey());
  const tx = new StellarSdk.TransactionBuilder(distAccount, {
    fee: StellarSdk.BASE_FEE,
    networkPassphrase: StellarSdk.Networks.TESTNET,
  })
    .addOperation(
      StellarSdk.Operation.payment({
        destination: recipient,
        asset,
        amount: amount.toString(),
      })
    )
    .setTimeout(180)
    .build();

  tx.sign(distributorKp);
  const result = await server.submitTransaction(tx);

  console.log(`✅ Başarılı!`);
  console.log(`   TX Hash: ${result.hash}`);
  console.log(`   Explorer: https://stellar.expert/explorer/testnet/tx/${result.hash}`);
}

main().catch((err) => {
  console.error("❌ Hata:", err.message);
  process.exit(1);
});
