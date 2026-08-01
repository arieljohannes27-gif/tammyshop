import { CabShell } from "@/components/cab/Shell";

export default function DriverLayout({ children }: { children: React.ReactNode }) {
  return (
    <CabShell
      title="Drive"
      nav={[
        { href: "/driver", label: "Home" },
        { href: "/driver/documents", label: "Documents" },
        { href: "/driver/earnings", label: "Earnings" },
        { href: "/driver/support", label: "Support" },
      ]}
    >
      {children}
    </CabShell>
  );
}
