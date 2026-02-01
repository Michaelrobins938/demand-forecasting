import type { Metadata } from "next";
import { JetBrains_Mono } from "next/font/google";
import "./globals.css";

const mono = JetBrains_Mono({ subsets: ["latin"] });

export const metadata: Metadata = {
    title: "Demand Forecasting | AI-Driven Supply Chain",
    description: "Advanced demand forecasting using Transformer models and temporal fusion.",
};

export default function RootLayout({
    children,
}: Readonly<{
    children: React.ReactNode;
}>) {
    return (
        <html lang="en">
            <body className={mono.className}>{children}</body>
        </html>
    );
}
