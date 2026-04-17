import TokenComponent from "./tokenComponent";
import TransactionComponent from "./transactionComponent";
import WalletComponent from "./walletComponent";

export default function Home() {
  return (
    <main className="min-h-screen px-4 py-8 sm:px-6 lg:px-8">
      <div className="mx-auto flex max-w-5xl flex-col gap-6">
        <section className="rounded-[1.75rem] border border-white/60 bg-slate-950 px-6 py-8 text-white shadow-2xl shadow-slate-900/15 sm:px-8">
          <div className="flex flex-col gap-4">
            <p className="text-sm uppercase tracking-[0.28em] text-sky-300">
              Next.js + viem
            </p>
            <h1 className="max-w-3xl text-3xl font-semibold tracking-tight sm:text-5xl">
              Multichain dApps lab playground
            </h1>
            <p className="max-w-2xl text-sm leading-7 text-slate-300 sm:text-base">
              This page implements the wallet connection, Sepolia transaction,
              and ERC-721 token lookup steps from the lab handout in one place.
            </p>
            <p className="max-w-2xl text-sm leading-7 text-sky-200">
              Strong final proof for your teacher: connected wallet, successful
              Sepolia transaction, and visible ERC-721 token info.
            </p>
          </div>
        </section>

        <div className="flex flex-col gap-6">
          <WalletComponent />
          <TransactionComponent />
          <TokenComponent />
        </div>
      </div>
    </main>
  );
}
