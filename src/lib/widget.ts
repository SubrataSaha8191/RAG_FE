/** The website chat: what the owner sets, shared by the settings screen and the chat itself. */
export type WidgetColor = "green" | "cobalt" | "violet" | "coral" | "ink";
export type WidgetConfig = { title: string; greeting: string; color: WidgetColor; contact: string };
export type WidgetSettings = WidgetConfig & { publicKey: string | null; enabled: boolean; domains: string[] };

/** All dark enough for white text. */
export const WIDGET_COLORS: Record<WidgetColor, { label: string; hex: string }> = {
  green: { label: "Green", hex: "#0a6c51" },
  cobalt: { label: "Blue", hex: "#2f56e0" },
  violet: { label: "Violet", hex: "#6a45d9" },
  coral: { label: "Red", hex: "#c0391b" },
  ink: { label: "Black", hex: "#14201c" },
};
