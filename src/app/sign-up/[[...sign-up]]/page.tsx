import { SignUp } from "@clerk/nextjs";

export default function SignUpPage() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-krea-bg">
      <SignUp
        appearance={{
          variables: {
            colorPrimary: "#7c3aed",
            colorBackground: "#1a1a1a",
            colorText: "#e0e0e0",
            colorTextSecondary: "#a0a0a0",
            colorInputBackground: "#0f0f0f",
            colorInputText: "#e0e0e0",
            borderRadius: "0.75rem",
          },
          elements: {
            rootBox: "mx-auto",
            card: "bg-[#1a1a1a] border border-[#2a2a2a] shadow-2xl shadow-purple-500/10",
            headerTitle: "text-white text-xl",
            headerSubtitle: "text-[#a0a0a0]",
            socialButtonsBlockButton:
              "bg-white text-black font-semibold border border-[#333] hover:bg-gray-100 transition-all py-3 text-base",
            socialButtonsBlockButtonText: "text-black font-semibold text-sm",
            socialButtonsProviderIcon: "w-5 h-5",
            dividerLine: "bg-[#333]",
            dividerText: "text-[#666]",
            formFieldLabel: "text-[#a0a0a0]",
            formFieldInput:
              "bg-[#0f0f0f] border-[#2a2a2a] text-white focus:border-[#7c3aed] focus:ring-[#7c3aed]",
            formButtonPrimary:
              "bg-[#7c3aed] hover:bg-[#6d28d9] text-white font-semibold py-3",
            footerActionLink: "text-[#7c3aed] hover:text-[#a78bfa]",
            footerActionText: "text-[#666]",
          },
        }}
        forceRedirectUrl="/dashboard"
      />
    </div>
  );
}
