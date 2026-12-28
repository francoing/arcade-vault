import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Biblioteca",
};

export default function BibliotecaLayout({
  children,
}: LayoutProps<"/biblioteca">) {
  return children;
}
