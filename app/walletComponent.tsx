"use client";

import { formatEther } from "viem";
import { targetChain } from "./client";
import { useWallet } from "./wallet-provider";

export default function WalletComponent() {
  const {
    address,
    balance,
    error,
    isConnecting,
    connectWallet,
    clearError,
  } = useWallet();

  async function handleClick() {
    try {
      clearError();
      await connectWallet();
    } catch {}
  }

  return (
    <section className="card">
      <div className="mb-6 flex flex-col gap-2">
        <p className="text-xs font-semibold uppercase tracking-[0.28em] text-sky-700">
          Step 1
        </p>
        <h2 className="text-2xl font-semibold text-slate-950">Connect wallet</h2>
        <p className="text-sm leading-6 text-slate-600">
          Reads the selected wallet address and its balance on {targetChain.name}.
        </p>
      </div>

      <Status address={address} balance={balance} />

      <button
        className="mt-6 inline-flex items-center justify-center rounded-xl bg-slate-950 px-5 py-3 text-sm font-medium text-white transition hover:bg-slate-800 disabled:opacity-70"
        onClick={handleClick}
        disabled={isConnecting}
      >
        {isConnecting ? "Connecting..." : address ? "Refresh Balance" : "Connect Wallet"}
      </button>

      {error ? (
        <p className="mt-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </p>
      ) : null}

      {!address ? (
        <p className="mt-4 text-sm leading-6 text-slate-500">
          For your final screenshot, this section should say{" "}
          <span className="font-semibold text-slate-700">Connected</span> and
          show your address.
        </p>
      ) : null}
    </section>
  );
}

function Status({
  address,
  balance,
}: {
  address: `0x${string}` | null;
  balance: bigint;
}) {
  if (!address) {
    return (
      <div className="flex items-center gap-3 rounded-2xl bg-slate-100 px-4 py-4 text-slate-700">
        <span className="h-3 w-3 rounded-full bg-red-500" />
        <span>Disconnected</span>
      </div>
    );
  }

  return (
    <div className="rounded-2xl bg-emerald-50 px-4 py-4 text-slate-800">
      <div className="mb-3 flex items-center gap-3">
        <span className="h-3 w-3 rounded-full bg-emerald-500" />
        <span className="font-medium">Connected</span>
      </div>
      <p className="break-all text-sm leading-6">
        <span className="font-semibold">Address:</span> {address}
      </p>
      <p className="mt-2 text-sm leading-6">
        <span className="font-semibold">Balance:</span> {formatEther(balance)} ETH
      </p>
      <p className="text-sm leading-6 text-slate-600">
        <span className="font-semibold">Wei:</span> {balance.toString()}
      </p>
    </div>
  );
}
