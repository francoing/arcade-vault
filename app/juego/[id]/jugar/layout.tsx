import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Reproductor",
};

export default function PlayerLayout({ children }: LayoutProps<"/juego/[id]/jugar">) {
  return children;
}
