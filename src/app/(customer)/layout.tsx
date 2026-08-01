import { CabShell } from "@/components/cab/Shell";

export default function CustomerLayout({ children }: { children: React.ReactNode }) {
  return (
    <CabShell
      title="Ride"
      nav={[
        { href: "/customer", label: "Book" },
        { href: "/customer/trips", label: "History" },
        { href: "/customer/favourites", label: "Favourites" },
        { href: "/customer/support", label: "Support" },
      ]}
    >
      {children}
    </CabShell>
  );
}
