"use client";

import {
  createContext,
  type ReactNode,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { type Address } from "viem";
import { ConnectPublicClient, ConnectWalletClient, targetChain } from "./client";

type WalletContextValue = {
  address: Address | null;
  balance: bigint;
  error: string;
  isConnecting: boolean;
  refreshWallet: () => Promise<void>;
  connectWallet: () => Promise<Address>;
  clearError: () => void;
};

const WalletContext = createContext<WalletContextValue | null>(null);

async function readWalletState(requestAccess: boolean) {
  const walletClient = ConnectWalletClient();
  const publicClient = ConnectPublicClient();
  const addresses = requestAccess
    ? await walletClient.requestAddresses()
    : await walletClient.getAddresses();
  const account = addresses[0] ?? null;

  if (!account) {
    return {
      address: null,
      balance: BigInt(0),
    };
  }

  const balance = await publicClient.getBalance({
    address: account,
  });

  return {
    address: account,
    balance,
  };
}

export function WalletProvider({ children }: { children: ReactNode }) {
  const [address, setAddress] = useState<Address | null>(null);
  const [balance, setBalance] = useState<bigint>(BigInt(0));
  const [error, setError] = useState("");
  const [isConnecting, setIsConnecting] = useState(false);

  async function refreshWallet() {
    try {
      const state = await readWalletState(false);
      setAddress(state.address);
      setBalance(state.balance);
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      setAddress(null);
      setBalance(BigInt(0));
      setError(message);
    }
  }

  async function connectWallet() {
    setIsConnecting(true);
    setError("");

    try {
      const state = await readWalletState(true);

      if (!state.address) {
        throw new Error("No wallet account was returned.");
      }

      setAddress(state.address);
      setBalance(state.balance);
      return state.address;
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      setAddress(null);
      setBalance(BigInt(0));
      setError(message);
      throw error;
    } finally {
      setIsConnecting(false);
    }
  }

  function clearError() {
    setError("");
  }

  useEffect(() => {
    async function initializeWallet() {
      try {
        const state = await readWalletState(false);
        setAddress(state.address);
        setBalance(state.balance);
      } catch (error) {
        const message = error instanceof Error ? error.message : String(error);
        setAddress(null);
        setBalance(BigInt(0));
        setError(message);
      }
    }

    void initializeWallet();

    if (typeof window === "undefined" || !window.ethereum) {
      return;
    }

    async function handleAccountsChanged(accounts: string[]) {
      const nextAddress = (accounts[0] as Address | undefined) ?? null;

      if (!nextAddress) {
        setAddress(null);
        setBalance(BigInt(0));
        return;
      }

      const publicClient = ConnectPublicClient();
      const nextBalance = await publicClient.getBalance({
        address: nextAddress,
      });

      setAddress(nextAddress);
      setBalance(nextBalance);
    }

    async function handleChainChanged() {
      await refreshWallet();
    }

    window.ethereum.on("accountsChanged", handleAccountsChanged);
    window.ethereum.on("chainChanged", handleChainChanged);

    return () => {
      window.ethereum?.removeListener("accountsChanged", handleAccountsChanged);
      window.ethereum?.removeListener("chainChanged", handleChainChanged);
    };
  }, []);

  const value = useMemo(
    () => ({
      address,
      balance,
      error,
      isConnecting,
      refreshWallet,
      connectWallet,
      clearError,
    }),
    [address, balance, error, isConnecting],
  );

  return (
    <WalletContext.Provider value={value}>{children}</WalletContext.Provider>
  );
}

export function useWallet() {
  const context = useContext(WalletContext);

  if (!context) {
    throw new Error(
      `useWallet must be used inside WalletProvider on ${targetChain.name}.`,
    );
  }

  return context;
}
