import { DeskChrome } from "@/components/ds";

export default function OpsLayout({ children }: { children: React.ReactNode }) {
  return (
    <DeskChrome
      title="Mission control"
      roleLabel="Dispatch"
      homeHref="/ops"
      wide
      nav={[
        { href: "/ops", label: "Live board" },
        { href: "/ops#sos", label: "SOS" },
        { href: "/ops#lost-property", label: "Lost property" },
        { href: "/ops/support", label: "Support" },
      ]}
    >
      {children}
    </DeskChrome>
  );
}
