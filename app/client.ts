import { createPublicClient, createWalletClient, custom, http } from "viem";
import { sepolia } from "viem/chains";
import "viem/window";

export const targetChain = sepolia;

function getInjectedProvider() {
  if (typeof window === "undefined") {
    return undefined;
  }

  return window.ethereum;
}

export function ConnectPublicClient() {
  return createPublicClient({
    chain: targetChain,
    transport: http(),
  });
}

export function ConnectWalletClient() {
  const provider = getInjectedProvider();

  if (!provider) {
    throw new Error(
      "Web3 wallet is not installed. Please install MetaMask or another EVM wallet.",
    );
  }

  return createWalletClient({
    chain: targetChain,
    transport: custom(provider),
  });
}
