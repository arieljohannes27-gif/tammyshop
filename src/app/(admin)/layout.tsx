import { CabShell } from "@/components/cab/Shell";

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <CabShell
      title="Admin"
      nav={[
        { href: "/admin", label: "Overview" },
        { href: "/admin/drivers", label: "Drivers" },
        { href: "/admin/trips", label: "Live trips" },
        { href: "/admin/promotions", label: "Promos" },
        { href: "/admin/support", label: "Support" },
      ]}
    >
      {children}
    </CabShell>
  );
}
