import { api } from "encore.dev/api";
import { secret } from "encore.dev/config";

const btcAddress = secret("DonationBTC");
const ethAddress = secret("DonationETH");
const baseAddress = secret("DonationBase");
const usdcAddress = secret("DonationUSDC");
const safeAddress = secret("TreasurySafeAddress");

interface WalletInfo {
  chain: string;
  symbol: string;
  address: string;
  purpose: string;
}

interface GetWalletsResponse {
  wallets: WalletInfo[];
  treasury?: string;
  note: string;
}

export const getWallets = api(
  { expose: true, method: "GET", path: "/funding/wallets" },
  async (): Promise<GetWalletsResponse> => {
    const wallets: WalletInfo[] = [
      {
        chain: "Bitcoin",
        symbol: "BTC",
        address: btcAddress() || "bc1q-kinderstimme-placeholder",
        purpose: "Plattformbetrieb & Familienunterstützung",
      },
      {
        chain: "Ethereum",
        symbol: "ETH",
        address: ethAddress() || "0x0000000000000000000000000000000000000000",
        purpose: "Plattformbetrieb & Familienunterstützung",
      },
      {
        chain: "Base",
        symbol: "ETH",
        address: baseAddress() || "0x0000000000000000000000000000000000000000",
        purpose: "Hash-Anker & günstige Transaktionen",
      },
      {
        chain: "Base",
        symbol: "USDC",
        address: usdcAddress() || baseAddress() || "0x0000000000000000000000000000000000000000",
        purpose: "Transparente Spenden (Stablecoin)",
      },
    ];

    const treasury = safeAddress();
    return {
      wallets,
      ...(treasury ? { treasury } : {}),
      note: "Spenden sind von Fall-Identitäten getrennt. On-chain Transparenz nur für Finanzen.",
    };
  },
);

export const getPools = api(
  { expose: true, method: "GET", path: "/funding/pools" },
  async (): Promise<{
    pools: { name: string; description: string; onChainVisible: boolean }[];
  }> => {
    return {
      pools: [
        { name: "Anwälte", description: "Unterstützung für anwaltliche Vertretung", onChainVisible: true },
        { name: "Gutachten", description: "Finanzierung von Sachverständigengutachten", onChainVisible: true },
        { name: "Psychologen", description: "Therapie und psychologische Unterstützung", onChainVisible: true },
        { name: "Plattformbetrieb", description: "Infrastruktur, IPFS, Entwicklung", onChainVisible: true },
      ],
    };
  },
);
