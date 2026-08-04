import { CabShell } from "@/components/cab/Shell";

export default function OpsLayout({ children }: { children: React.ReactNode }) {
  return (
    <CabShell
      title="Live map"
      roleLabel="Dispatch"
      homeHref="/ops"
      nav={[{ href: "/ops", label: "Live map" }]}
    >
      {children}
    </CabShell>
  );
}
