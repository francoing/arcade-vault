export default function Home() {
  return (
    <section className="av-hero fade-in">
      <h1>Arcade Vault</h1>
      <p className="sub">
        Inserta moneda <span className="blink">_</span>
      </p>

      <div className="detail-actions" style={{ justifyContent: "center" }}>
        <button className="btn pulse lg">Jugar ahora</button>
        <button className="btn magenta lg">Salón de la fama</button>
      </div>
    </section>
  );
}
