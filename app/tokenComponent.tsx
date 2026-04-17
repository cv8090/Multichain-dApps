"use client";

import { useState } from "react";
import { type Address, getContract, isAddress } from "viem";
import { contractAbi } from "./abi";
import { ConnectPublicClient } from "./client";

const DEFAULT_CONTRACT_ADDRESS = "0xae2a37b60b7af7fcca8167df617f82a34f22719c";

type TokenInfo = {
  name: string;
  owner: string;
  symbol: string;
};

export default function TokenComponent() {
  const [contractAddress, setContractAddress] = useState(DEFAULT_CONTRACT_ADDRESS);
  const [tokenId, setTokenId] = useState("1");
  const [error, setError] = useState("");
  const [info, setInfo] = useState<TokenInfo | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  async function handleClick() {
    setIsLoading(true);
    setError("");
    setInfo(null);

    try {
      if (!isAddress(contractAddress)) {
        throw new Error("Enter a valid ERC-721 contract address.");
      }

      if (!tokenId.trim()) {
        throw new Error("Enter a token id.");
      }

      const contract = getContract({
        address: contractAddress as Address,
        abi: contractAbi,
        client: ConnectPublicClient(),
      });

      const parsedTokenId = BigInt(tokenId);
      const [symbol, name, owner] = await Promise.all([
        contract.read.symbol(),
        contract.read.name(),
        contract.read.ownerOf([parsedTokenId]),
      ]);

      setInfo({
        name,
        owner,
        symbol,
      });
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      setError(message);
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <section className="card">
      <div className="mb-6 flex flex-col gap-2">
        <p className="text-xs font-semibold uppercase tracking-[0.28em] text-sky-700">
          Step 3
        </p>
        <h2 className="text-2xl font-semibold text-slate-950">Read ERC-721 data</h2>
        <p className="text-sm leading-6 text-slate-600">
          Looks up the token name, symbol, and current owner for a given NFT id.
        </p>
      </div>

      <div className="grid gap-4">
        <label className="text-sm font-medium text-slate-700">
          Contract address
          <input
            placeholder="0x..."
            value={contractAddress}
            onChange={(event) => setContractAddress(event.target.value)}
          />
        </label>

        <label className="text-sm font-medium text-slate-700">
          Token ID
          <input
            placeholder="1"
            value={tokenId}
            onChange={(event) => setTokenId(event.target.value)}
          />
        </label>
      </div>

      <button
        className="mt-6 inline-flex items-center justify-center rounded-xl bg-indigo-600 px-5 py-3 text-sm font-medium text-white transition hover:bg-indigo-500 disabled:opacity-70"
        onClick={handleClick}
        disabled={isLoading}
      >
        {isLoading ? "Loading..." : "Token Info"}
      </button>

      {info ? (
        <div className="mt-4 rounded-xl border border-indigo-200 bg-indigo-50 px-4 py-4 text-sm text-slate-800">
          <p>
            <span className="font-semibold">Name:</span> {info.name}
          </p>
          <p className="mt-2">
            <span className="font-semibold">Symbol:</span> {info.symbol}
          </p>
          <p className="mt-2 break-all">
            <span className="font-semibold">Owner:</span> {info.owner}
          </p>
        </div>
      ) : null}

      {error ? (
        <p className="mt-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </p>
      ) : null}
    </section>
  );
}
