import type { Metadata } from "next";
import "@fontsource-variable/google-sans-code";
import "@fontsource-variable/google-sans-flex";
import "./globals.css";
import { SessionProvider } from "@/lib/session";
import { WaveScrollbar } from "@/components/wave-scrollbar";

export const metadata: Metadata = {
  title: { default: "RAGBOT", template: "%s · RAGBOT" },
  description: "Assistants that answer from your own content and show where each answer came from.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en">
      <body className="min-h-dvh antialiased">
        <SessionProvider>{children}</SessionProvider>
        <WaveScrollbar />
      </body>
    </html>
  );
}
