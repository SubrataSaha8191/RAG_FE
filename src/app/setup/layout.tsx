import type { Metadata } from "next";
import { Guard } from "@/components/guard";

export const metadata: Metadata = { title: "Set up" };

export default function SetupLayout({ children }: LayoutProps<"/setup">) {
  return <Guard>{children}</Guard>;
}
