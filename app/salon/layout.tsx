import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Salón de la Fama",
};

export default function SalonLayout({ children }: LayoutProps<"/salon">) {
  return children;
}
