import type { Metadata } from "next";
import "./globals.css";
import { Sidebar } from "@/components/Sidebar";
import { SavingsWidget } from "@/components/SavingsWidget";
import { WalletProvider } from "@/context/WalletContext";

export const metadata: Metadata = {
  title: "Öğrenci Yardım | Stellar",
  description: "Doğrulanmış öğrenciler için Stellar blockchain tabanlı yardım platformu",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="tr" className="h-full">
      <body className="min-h-full flex" style={{ background: "#0d0f1a", color: "#f0f1ff" }}>
        <WalletProvider>
          <Sidebar />
          <main className="flex-1 overflow-auto">{children}</main>
          <SavingsWidget />
        </WalletProvider>
      </body>
    </html>
  );
}
