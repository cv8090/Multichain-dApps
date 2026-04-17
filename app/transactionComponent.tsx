"use client";

import { useState } from "react";
import { type Address, isAddress, parseGwei } from "viem";
import { ConnectWalletClient, targetChain } from "./client";
import { useWallet } from "./wallet-provider";

export default function TransactionComponent() {
  const { address, balance, connectWallet, refreshWallet } = useWallet();
  const [amount, setAmount] = useState("");
  const [recipient, setRecipient] = useState("");
  const [error, setError] = useState("");
  const [transactionHash, setTransactionHash] = useState("");
  const [isSending, setIsSending] = useState(false);

  async function handleClick() {
    setIsSending(true);
    setError("");
    setTransactionHash("");

    try {
      if (!amount.trim()) {
        throw new Error("Enter an amount in GWei.");
      }

      if (!isAddress(recipient)) {
        throw new Error("Enter a valid recipient address.");
      }

      if (address && recipient.toLowerCase() === address.toLowerCase()) {
        throw new Error("Send to another Sepolia address, not the same account.");
      }

      const walletClient = ConnectWalletClient();
      const account = address ?? (await connectWallet());

      await walletClient.switchChain({ id: targetChain.id });

      const hash = await walletClient.sendTransaction({
        account,
        to: recipient as Address,
        value: parseGwei(amount),
      });

      setTransactionHash(hash);
      await refreshWallet();
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      setError(message);
    } finally {
      setIsSending(false);
    }
  }

  return (
    <section className="card">
      <div className="mb-6 flex flex-col gap-2">
        <p className="text-xs font-semibold uppercase tracking-[0.28em] text-sky-700">
          Step 2
        </p>
        <h2 className="text-2xl font-semibold text-slate-950">Send transaction</h2>
        <p className="text-sm leading-6 text-slate-600">
          Sends a test transfer on {targetChain.name} using an amount in GWei.
        </p>
      </div>

      <div className="mb-4 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900">
        <p>
          Use a tiny amount like <span className="font-semibold">10</span> or{" "}
          <span className="font-semibold">100</span> GWei, and send it to a
          different Sepolia address.
        </p>
        <p className="mt-1">
          Current connected balance:{" "}
          <span className="font-semibold">
            {address ? `${balance.toString()} Wei` : "connect wallet first"}
          </span>
        </p>
        <p className="mt-2">
          Need free SepoliaETH? Use a faucet, then come back and press{" "}
          <span className="font-semibold">Refresh Balance</span>.
        </p>
        <div className="mt-2 flex flex-wrap gap-2">
          <a
            className="rounded-full bg-white px-3 py-1 text-xs font-medium text-slate-800 shadow-sm ring-1 ring-slate-200 transition hover:bg-slate-50"
            href="https://docs.metamask.io/developer-tools/faucet/"
            target="_blank"
            rel="noreferrer"
          >
            MetaMask Faucet
          </a>
          <a
            className="rounded-full bg-white px-3 py-1 text-xs font-medium text-slate-800 shadow-sm ring-1 ring-slate-200 transition hover:bg-slate-50"
            href="https://www.alchemy.com/faucets"
            target="_blank"
            rel="noreferrer"
          >
            Alchemy Faucet
          </a>
          <a
            className="rounded-full bg-white px-3 py-1 text-xs font-medium text-slate-800 shadow-sm ring-1 ring-slate-200 transition hover:bg-slate-50"
            href="https://ethereum.org/developers/docs/networks/"
            target="_blank"
            rel="noreferrer"
          >
            Ethereum Faucet List
          </a>
        </div>
      </div>

      <div className="grid gap-4">
        <label className="text-sm font-medium text-slate-700">
          Amount
          <input
            placeholder="100"
            value={amount}
            onChange={(event) => setAmount(event.target.value)}
          />
        </label>

        <label className="text-sm font-medium text-slate-700">
          Recipient
          <input
            placeholder="0x..."
            value={recipient}
            onChange={(event) => setRecipient(event.target.value)}
          />
        </label>
      </div>

      <button
        className="mt-6 inline-flex items-center justify-center rounded-xl bg-sky-600 px-5 py-3 text-sm font-medium text-white transition hover:bg-sky-500 disabled:opacity-70"
        onClick={handleClick}
        disabled={isSending}
      >
        {isSending ? "Sending..." : "Send Transaction"}
      </button>

      {transactionHash ? (
        <div className="mt-4 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">
          <p className="font-semibold">Transaction sent successfully.</p>
          <p className="mt-1 break-all">{transactionHash}</p>
        </div>
      ) : null}

      {isSending ? (
        <p className="mt-4 text-sm text-slate-500">
          Check MetaMask and confirm the transaction there.
        </p>
      ) : null}

      {error ? (
        <p className="mt-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </p>
      ) : null}
    </section>
  );
}
