import type { Metadata } from "next";
import { ClerkProvider } from "@clerk/nextjs";
import "./globals.css";

export const metadata: Metadata = {
  title: "NextFlow - AI Workflow Builder",
  description: "Pixel-perfect Krea.ai workflow builder clone for LLM workflows",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <ClerkProvider
      appearance={{
        variables: {
          colorPrimary: "#7c3aed",
          colorBackground: "#1a1a1a",
          colorText: "#e0e0e0",
          colorTextSecondary: "#a0a0a0",
          colorInputBackground: "#0f0f0f",
          colorInputText: "#e0e0e0",
        },
        elements: {
          userButtonPopoverCard: "bg-[#1a1a1a] border border-[#2a2a2a]",
          userButtonPopoverActionButton: "text-[#e0e0e0] hover:bg-[#2a2a2a]",
          userButtonPopoverActionButtonText: "text-[#e0e0e0]",
          userButtonPopoverActionButtonIcon: "text-[#a0a0a0]",
          userButtonPopoverFooter: "hidden",
          userPreviewMainIdentifier: "text-white",
          userPreviewSecondaryIdentifier: "text-[#a0a0a0]",
        },
      }}
    >
      <html lang="en">
        <body className="bg-krea-bg text-krea-text antialiased">
          {children}
        </body>
      </html>
    </ClerkProvider>
  );
}
