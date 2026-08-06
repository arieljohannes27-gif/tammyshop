import { CustomerChrome } from "@/components/cab/CustomerChrome";

export default function CustomerLayout({ children }: { children: React.ReactNode }) {
  return <CustomerChrome>{children}</CustomerChrome>;
}
