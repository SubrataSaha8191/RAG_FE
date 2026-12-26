import { Guard } from "@/components/guard";

export default function SignedInLayout({ children }: { children: React.ReactNode }) {
  return <Guard>{children}</Guard>;
}
