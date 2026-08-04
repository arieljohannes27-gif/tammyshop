import { CabShell } from "@/components/cab/Shell";

export default function CustomerLayout({ children }: { children: React.ReactNode }) {
  return (
    <CabShell
      title="Ride"
      roleLabel="Rider"
      homeHref="/customer"
      nav={[
        { href: "/customer", label: "Book" },
        { href: "/customer/trips", label: "Rides" },
        { href: "/customer/favourites", label: "Places" },
        { href: "/customer/support", label: "Help" },
      ]}
    >
      {children}
    </CabShell>
  );
}
