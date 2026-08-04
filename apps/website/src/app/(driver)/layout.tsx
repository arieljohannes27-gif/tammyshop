import { CabShell } from "@/components/cab/Shell";

export default function DriverLayout({ children }: { children: React.ReactNode }) {
  return (
    <CabShell
      title="Drive"
      roleLabel="Driver"
      homeHref="/driver"
      nav={[
        { href: "/driver", label: "Drive" },
        { href: "/driver/documents", label: "Documents" },
        { href: "/driver/earnings", label: "Earnings" },
        { href: "/driver/settings", label: "Settings" },
        { href: "/driver/support", label: "Help" },
      ]}
    >
      {children}
    </CabShell>
  );
}
