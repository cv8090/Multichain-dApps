import type { Metadata } from "next";
import "./globals.css";
import { WalletProvider } from "./wallet-provider";

export const metadata: Metadata = {
  title: "Multichain dApps Lab",
  description: "Wallet, transaction, and ERC-721 demos built with Next.js and viem.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="min-h-full flex flex-col">
        <WalletProvider>{children}</WalletProvider>
      </body>
    </html>
  );
}
