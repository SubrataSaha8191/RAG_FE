import type { Metadata } from "next";
import { WidgetChat } from "@/components/widget-chat";

export const metadata: Metadata = { title: "Chat", robots: { index: false } };

export default async function Embed({ params }: PageProps<"/embed/[key]">) {
  const { key } = await params;
  return <WidgetChat publicKey={key} />;
}
