import { CabShell } from "@/components/cab/Shell";

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <CabShell
      title="Admin"
      roleLabel="Admin"
      homeHref="/admin"
      nav={[
        { href: "/admin", label: "Overview" },
        { href: "/admin/financials", label: "Financials" },
        { href: "/admin/communities", label: "Communities" },
        { href: "/admin/drivers", label: "Drivers" },
        { href: "/admin/trips", label: "Live trips" },
        { href: "/admin/support", label: "Support" },
        { href: "/admin/withdrawals", label: "Withdrawals" },
        { href: "/admin/promotions", label: "Promos" },
      ]}
    >
      {children}
    </CabShell>
  );
}
