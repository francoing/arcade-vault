import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Detalle del juego",
};

export default function GameLayout({ children }: LayoutProps<"/juego/[id]">) {
  return children;
}
