import { pickProvider, type Eip1193Provider } from "./wallet";

declare global {
  interface Window {
    ethereum?: {
      request: (args: { method: string; params?: unknown[] }) => Promise<unknown>;
      on?: (event: string, handler: (...args: unknown[]) => void) => void;
      removeListener?: (event: string, handler: (...args: unknown[]) => void) => void;
    };
  }
}

/**
 * Numeric identifier for the ARC test network.
 * Wallet requests use its hexadecimal representation below.
 */
export const ARC_CHAIN_ID = 5042002;

/**
 * Chain identifier encoded for EIP-1193 wallet requests.
 * This value is derived from the numeric ARC testnet ID.
 */
export const ARC_CHAIN_HEX = `0x${ARC_CHAIN_ID.toString(16)}`;

/**
 * Public RPC endpoint used by the application.
 * Keep it aligned with the wallet registration payload.
 */
export const ARC_RPC = "https://rpc.testnet.arc.network";

/**
 * Explorer base URL for ARC testnet links.
 * Components append address paths to this value.
 */
export const ARCSCAN = "https://testnet.arcscan.app";

function buildArcRegistrationPayload() {
  return {
    chainId: ARC_CHAIN_HEX,
    chainName: "ARC Testnet",
    nativeCurrency: { name: "USDC", symbol: "USDC", decimals: 18 },
    rpcUrls: [ARC_RPC],
    blockExplorerUrls: [ARCSCAN],
  };
}

/**
 * Wallet metadata for adding ARC testnet.
 * The same endpoints are exported for application RPC and explorer links.
 */
export const ARC_NETWORK_PARAMS = buildArcRegistrationPayload();

function validateArcWalletProvider(provider?: Eip1193Provider): Eip1193Provider {
  const selectedProvider = provider ?? pickProvider();
  if (selectedProvider) return selectedProvider;
  throw new Error("No wallet detected");
}

/**
 * Register ARC testnet when needed, then select it in the wallet.
 * A supplied provider takes precedence over the discovered provider.
 */
export async function buildArcNetworkConnection(provider?: Eip1193Provider): Promise<void> {
  const walletProvider = validateArcWalletProvider(provider);
  try {
    const registrationResult = await walletProvider.request({
      method: "wallet_addEthereumChain",
      params: [ARC_NETWORK_PARAMS],
    });
    void registrationResult;
  } catch {
    // Wallets may reject a registration request for an existing chain.
  }

  const selectionResult = await walletProvider.request({
    method: "wallet_switchEthereumChain",
    params: [{ chainId: ARC_CHAIN_HEX }],
  });
  void selectionResult;
}
