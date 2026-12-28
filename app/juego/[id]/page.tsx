"use client";

// app/juego/[id]/page.tsx — Detalle de un juego.
// Lee el segmento dinámico con useParams() (Client Component), busca el juego
// y renderiza carátula, tags, stat-strip, acciones y leaderboard determinista.

import Link from "next/link";
import { useParams } from "next/navigation";
import { Suspense, useMemo } from "react";
import { GAMES } from "@/lib/games";
import { seededScores } from "@/lib/scores";

// El id de la ruta solo se conoce en runtime; con cacheComponents hay que
// envolver el acceso a useParams() en <Suspense> para prerenderizar el shell.
export default function GameDetailPage() {
  return (
    <Suspense fallback={<div className="fade-in" style={{ minHeight: "60vh" }} />}>
      <GameDetail />
    </Suspense>
  );
}

function GameDetail() {
  const params = useParams<{ id: string }>();
  const id = params.id;

  const game = useMemo(() => GAMES.find((g) => g.id === id), [id]);
  const scores = useMemo(() => seededScores(id.length * 17 + 3, 10), [id]);

  if (!game) {
    return (
      <div className="fade-in" style={{ textAlign: "center", padding: 80 }}>
        <div
          className="pixel"
          style={{ fontSize: 14, color: "var(--magenta)", marginBottom: 12 }}
        >
          JUEGO NO ENCONTRADO
        </div>
        <p style={{ color: "var(--ink-faint)", marginBottom: 24 }}>
          No existe ningún juego con ese identificador.
        </p>
        <Link href="/biblioteca" className="btn ghost lg">
          VOLVER AL VAULT
        </Link>
      </div>
    );
  }

  return (
    <div className="av-detail fade-in">
      <div>
        <div className="detail-cover">
          <div className={"cover-bg " + game.cover}></div>
        </div>
        <div style={{ marginTop: 20 }} className="detail-info">
          <div className="detail-tags">
            <span>{game.cat}</span>
            <span>1 JUGADOR</span>
            <span>TECLADO / TÁCTIL</span>
            <span>RETRO 1985</span>
          </div>
          <h2 className="neon-cyan">{game.title}</h2>
          <p>{game.long}</p>
          <div className="stat-strip">
            <div>
              <div className="l">Partidas</div>
              <div className="v">{game.plays}</div>
            </div>
            <div>
              <div className="l">Mejor global</div>
              <div
                className="v"
                style={{ color: "var(--magenta)", textShadow: "0 0 6px rgba(255,0,110,0.5)" }}
              >
                {game.best.toLocaleString("es-ES")}
              </div>
            </div>
            <div>
              <div className="l">Dificultad</div>
              <div
                className="v"
                style={{ color: "var(--yellow)", textShadow: "0 0 6px rgba(245,255,0,0.5)" }}
              >
                ★ ★ ★ ☆ ☆
              </div>
            </div>
          </div>
          <div className="detail-actions">
            <Link href={`/juego/${game.id}/jugar`} className="btn xl pulse">
              ▶  JUGAR AHORA
            </Link>
            <Link href="/biblioteca" className="btn ghost lg">
              VOLVER AL VAULT
            </Link>
          </div>
        </div>
      </div>

      <aside>
        <div className="leaderboard">
          <h3>MEJORES PUNTUACIONES</h3>
          {scores.map((r, i) => (
            <div
              key={r.name}
              className={
                "lb-row" +
                (i === 0 ? " top1" : i === 1 ? " top2" : i === 2 ? " top3" : "")
              }
            >
              <div className="rk">#{String(r.rank).padStart(2, "0")}</div>
              <div className="pl">
                {r.name}
                <div
                  style={{ fontSize: 10, color: "var(--ink-faint)", letterSpacing: "0.1em" }}
                >
                  {r.date}
                </div>
              </div>
              <div className="sc">{r.score.toLocaleString("es-ES")}</div>
            </div>
          ))}
        </div>
      </aside>
    </div>
  );
}
