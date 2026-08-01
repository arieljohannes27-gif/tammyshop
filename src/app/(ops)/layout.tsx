import { CabShell } from "@/components/cab/Shell";

export default function OpsLayout({ children }: { children: React.ReactNode }) {
  return (
    <CabShell title="Operations" nav={[{ href: "/ops", label: "Live map" }]}>
      {children}
    </CabShell>
  );
}
