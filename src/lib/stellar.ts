import * as StellarSdk from "@stellar/stellar-sdk";

export const config = {
  networkPassphrase: StellarSdk.Networks.TESTNET,
  horizonUrl: "https://horizon-testnet.stellar.org",
  rpcUrl: "https://soroban-testnet.stellar.org",
  friendbotUrl: "https://friendbot.stellar.org",
};

export const horizon = new StellarSdk.Horizon.Server(config.horizonUrl);

export const FOOD_AID_CODE = "FOODAID";
export const BOOK_AID_CODE = "BOOKAID";

export const FOOD_AID_ISSUER = process.env.NEXT_PUBLIC_FOOD_AID_ISSUER || "";
export const BOOK_AID_ISSUER = process.env.NEXT_PUBLIC_BOOK_AID_ISSUER || "";

export function getFoodAidAsset(): StellarSdk.Asset | null {
  if (!FOOD_AID_ISSUER) return null;
  return new StellarSdk.Asset(FOOD_AID_CODE, FOOD_AID_ISSUER);
}

export function getBookAidAsset(): StellarSdk.Asset | null {
  if (!BOOK_AID_ISSUER) return null;
  return new StellarSdk.Asset(BOOK_AID_CODE, BOOK_AID_ISSUER);
}

type BalanceLine = StellarSdk.Horizon.HorizonApi.BalanceLine;

function isAssetBalance(
  b: BalanceLine
): b is StellarSdk.Horizon.HorizonApi.BalanceLineAsset {
  return b.asset_type === "credit_alphanum4" || b.asset_type === "credit_alphanum12";
}

export async function getBalances(
  address: string
): Promise<Record<string, string>> {
  try {
    const account = await horizon.loadAccount(address);
    const balances: Record<string, string> = {};
    for (const b of account.balances) {
      if (b.asset_type === "native") {
        balances["XLM"] = b.balance;
      } else if (isAssetBalance(b)) {
        balances[b.asset_code] = b.balance;
      }
    }
    return balances;
  } catch {
    return {};
  }
}

export async function hasTrustline(
  address: string,
  assetCode: string
): Promise<boolean> {
  try {
    const account = await horizon.loadAccount(address);
    return account.balances.some(
      (b) => isAssetBalance(b) && b.asset_code === assetCode
    );
  } catch {
    return false;
  }
}

export async function fundWithFriendbot(address: string) {
  const res = await fetch(`${config.friendbotUrl}?addr=${address}`);
  if (!res.ok) throw new Error("Friendbot failed");
  return res.json();
}

export function shortAddress(address: string): string {
  return `${address.slice(0, 4)}...${address.slice(-4)}`;
}
