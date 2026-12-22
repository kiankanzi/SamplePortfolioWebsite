import { Designer } from "@/features/design/designer";

export const metadata = {
  title: "Design your own watch",
  description: "Choose the case, dial, hands, bezel and strap in live 3D. Save your design, share it, or send it to a client advisor.",
};

export default function DesignPage() {
  return <Designer />;
}
