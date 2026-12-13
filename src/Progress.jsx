import { MODS } from "./catalog.js";
import { history } from "./util.js";

export default function Progress() {
  const h = history();
  if (!h.length) return (
    <section className="w sec center"><div className="eb">PROGRESS</div><h2>No attempts yet</h2>
      <p className="mut">Take a mock test and your scores, streak and weak topics will appear here.</p>
      <a className="btn pri" href="#/tests" style={{ marginTop: 16 }}>Take a mock test →</a></section>
  );
  const avg = Math.round(h.reduce((a, x) => a + x.pct, 0) / h.length), best = Math.max(...h.map((x) => x.pct));
  const days = new Set(h.map((x) => new Date(x.at).toDateString()));
  let streak = 0; const d = new Date();
  if (!days.has(d.toDateString())) d.setDate(d.getDate() - 1);
  while (days.has(d.toDateString())) { streak++; d.setDate(d.getDate() - 1); }
  const latest = {}; h.forEach((x) => (latest[x.key] = x));
  const weak = Object.values(latest).filter((x) => x.topic != null && x.pct < 60);
  const next = MODS.flatMap((m) => m.topics.map((t, k) => ({ m, k, t }))).find((x) => !latest[x.m.id + ":" + x.k]);
  const pts = h.slice(-12).map((x, i, a) => [(i / Math.max(a.length - 1, 1)) * 280 + 10, 110 - x.pct]);
  const link = (x) => `#/test/${x.mid}/${x.topic ?? "all"}`;
  return (
    <section className="w sec">
      <div className="eb">PROGRESS</div><h2>Your preparation at a glance</h2>
      <div className="grid stat">{[["Attempts", h.length], ["Average", avg + "%"], ["Best", best + "%"], ["Day streak", "🔥 " + streak]].map(([l, v]) => <div className="card rv static" key={l}><h3>{v}</h3><p>{l}</p></div>)}</div>
      <div className="pgrid">
        <div className="box2"><h3>Recent scores</h3>
          <svg viewBox="0 0 300 120" className="chart">{[10, 60, 110].map((y) => <line key={y} x1="0" x2="300" y1={y} y2={y} />)}<polyline points={pts.map((p) => p.join(",")).join(" ")} />{pts.map((p, i) => <circle key={i} cx={p[0]} cy={p[1]} r="3.5" />)}</svg></div>
        <div className="box2"><h3>Recommended next</h3>
          {weak.length > 0 ? <><p className="mut">Revisit your weakest topic:</p><a className="btn pri sm" href={link(weak.sort((a, b) => a.pct - b.pct)[0])}>{weak[0].name} →</a></>
            : next ? <><p className="mut">Start a topic you haven’t tried:</p><a className="btn pri sm" href={`#/test/${next.m.id}/${next.k}`}>{next.t} · {next.m.title} →</a></>
            : <p className="mut">You’ve attempted every topic. Retake a test to beat your best!</p>}</div>
      </div>
      <h3 className="sub">Weak topics (below 60%)</h3>
      {weak.length ? weak.map((x) => <div className="row-t" key={x.key}><span>{x.name}</span><b>{x.pct}%</b><a className="btn sm" href={link(x)}>Retake</a></div>) : <p className="mut">None right now. Keep it up!</p>}
      <h3 className="sub">Recent attempts</h3>
      {[...h].reverse().slice(0, 8).map((x, i) => <div className="row-t" key={i}><span>{x.name}<small className="mut"> · {new Date(x.at).toLocaleDateString()}</small></span><span className="pb"><i style={{ width: x.pct + "%" }} /></span><b>{x.pct}%</b></div>)}
    </section>
  );
}
