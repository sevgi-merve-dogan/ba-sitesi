import * as StellarSdk from "@stellar/stellar-sdk";
import { horizon, config } from "./stellar";

export async function buildChangeTrustTx(
  sourceAddress: string,
  asset: StellarSdk.Asset,
  limit = "100000"
) {
  const account = await horizon.loadAccount(sourceAddress);
  const tx = new StellarSdk.TransactionBuilder(account, {
    fee: StellarSdk.BASE_FEE,
    networkPassphrase: config.networkPassphrase,
  })
    .addOperation(StellarSdk.Operation.changeTrust({ asset, limit }))
    .setTimeout(180)
    .build();
  return tx.toXDR();
}

export async function buildPaymentTx(
  sourceAddress: string,
  destinationAddress: string,
  amount: string,
  asset: StellarSdk.Asset
) {
  const account = await horizon.loadAccount(sourceAddress);
  const tx = new StellarSdk.TransactionBuilder(account, {
    fee: StellarSdk.BASE_FEE,
    networkPassphrase: config.networkPassphrase,
  })
    .addOperation(
      StellarSdk.Operation.payment({
        destination: destinationAddress,
        asset,
        amount,
      })
    )
    .setTimeout(180)
    .build();
  return tx.toXDR();
}

export async function submitTransaction(signedXdr: string) {
  const tx = StellarSdk.TransactionBuilder.fromXDR(
    signedXdr,
    config.networkPassphrase
  ) as StellarSdk.Transaction;
  const result = await horizon.submitTransaction(tx);
  return { hash: result.hash, ledger: result.ledger };
}

type PaymentRecord = {
  id: string;
  type: string;
  from: string;
  to: string;
  amount: string;
  asset_code?: string;
  created_at: string;
  transaction_hash: string;
};

export async function getRecentPayments(
  address: string,
  limit = 10
): Promise<PaymentRecord[]> {
  try {
    const payments = await horizon
      .payments()
      .forAccount(address)
      .order("desc")
      .limit(limit)
      .call();

    return (payments.records as unknown[])
      .filter((r) => (r as { type: string }).type === "payment")
      .map((r) => {
        const p = r as PaymentRecord;
        return {
          id: p.id,
          type: p.type,
          from: p.from,
          to: p.to,
          amount: p.amount,
          asset_code: p.asset_code,
          created_at: p.created_at,
          transaction_hash: p.transaction_hash,
        };
      });
  } catch {
    return [];
  }
}
