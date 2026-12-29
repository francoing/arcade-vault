import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Acerca de",
};

export default function AcercaDeLayout({
  children,
}: LayoutProps<"/acerca-de">) {
  return children;
}
