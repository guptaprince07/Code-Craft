import { useState, useEffect } from "react";
import { pick } from "./catalog.js";
import { store, fmt, shuffle, toast, history } from "./util.js";

const build = (m, t) => shuffle(pick(m, t)).map((q) => {
  const o = shuffle(q.options.map((x, k) => ({ x, ok: k === q.answer })));
  return { q: q.q, explanation: q.explanation, options: o.map((v) => v.x), answer: o.findIndex((v) => v.ok) };
});

export default function Test({ m, topic, exit }) {
  const key = `placify-run:${m.id}:${topic ?? "all"}`;
  const name = topic == null ? `${m.title} · Full test` : `${m.topics[topic]} · ${m.title}`;
  const [run, setRun] = useState(() => store.get(key, null)), [res, setRes] = useState(null), [ask, setAsk] = useState(false), [focus, setFocus] = useState(false);
  const live = !!run, left = run ? Math.max(0, Math.ceil((run.end - Date.now()) / 1000)) : 0;
  const up = (p) => setRun((r) => ({ ...r, ...p }));
  const start = () => { const qs = build(m, topic); setRes(null); setRun({ qs, i: 0, ans: {}, marks: {}, qt: {}, total: qs.length * 60, end: Date.now() + qs.length * 60000 }); };
  const finish = () => {
    const { qs, ans, qt, total } = run, sc = qs.filter((q, k) => ans[k] === q.answer).length, pct = Math.round((sc / qs.length) * 100);
    const k2 = m.id + ":" + (topic ?? "all"), h = history(), prev = [...h].reverse().find((x) => x.key === k2);
    store.set("placify-history", [...h, { key: k2, mid: m.id, topic, name, pct, sc, n: qs.length, at: Date.now() }].slice(-200));
    setRes({ qs, ans, qt, sc, pct, n: qs.length, used: total - left, prev: prev?.pct });
    setRun(null); setAsk(false); toast("Score saved ✔");
  };
  const mark = () => up({ marks: { ...run.marks, [run.i]: !run.marks[run.i] } });
  const jump = (n) => n >= 0 && n < run.qs.length && up({ i: n });

  useEffect(() => { store.set(key, run); }, [run]);
  useEffect(() => {
    if (!live) return;
    const t = setInterval(() => setRun((r) => r && { ...r, qt: { ...r.qt, [r.i]: (r.qt[r.i] || 0) + 1 } }), 1000);
    return () => clearInterval(t);
  }, [live]);
  useEffect(() => { if (run && left <= 0) finish(); });
  useEffect(() => { if (run && left === 60 && run.total > 60) toast("⏰ 1 minute left"); }, [left]);
  useEffect(() => { document.body.classList.toggle("focus", focus && live); return () => document.body.classList.remove("focus"); }, [focus, live]);
  useEffect(() => {
    if (!run || ask) return;
    const h = (e) => {
      if (e.target.tagName === "INPUT" || e.ctrlKey || e.metaKey) return;
      const k = e.key.toLowerCase(), o = "1234".includes(k) && k.length === 1 ? +k - 1 : "abcd".includes(k) && k.length === 1 ? "abcd".indexOf(k) : -1;
      if (o >= 0 && o < run.qs[run.i].options.length) up({ ans: { ...run.ans, [run.i]: o } });
      else if (k === "arrowright" || k === "n") jump(run.i + 1);
      else if (k === "arrowleft" || k === "p") jump(run.i - 1);
      else if (k === "m") mark();
    };
    window.addEventListener("keydown", h);
    return () => window.removeEventListener("keydown", h);
  });

  if (!run && !res) {
    const n = pick(m, topic).length;
    return (
      <section className="w sec narrow"><div className="box2 rv in">
        <div className="ic big">{m.icon}</div><h2>{name}</h2>
        <p className="mut">{n} questions · {fmt(n * 60)} minutes · no negative marking. Questions and options are shuffled every attempt. Your answers survive a refresh, but the timer keeps running.</p>
        <div className="row"><button className="btn pri" onClick={start}>Start test →</button><button className="btn" onClick={exit}>Back</button></div>
      </div></section>
    );
  }
  if (run) {
    const n = run.qs.length, q = run.qs[run.i], got = Object.keys(run.ans).length, marked = Object.values(run.marks).filter(Boolean).length;
    return (
      <section className="w sec test">
        <div className="thead"><b>{name}</b><div className="tctl">
          <button className="btn sm ghost" onClick={() => setFocus(!focus)}>{focus ? "Exit focus" : "⛶ Focus"}</button>
          <span className={"timer" + (left < 30 ? " low" : "")}>⏱ {fmt(left)}</span></div></div>
        <div className="pb" style={{ margin: "0 0 16px" }}><i style={{ width: ((run.i + 1) / n) * 100 + "%" }} /></div>
        <div className="tgrid">
          <div>
            <div className="box2" key={run.i}>
              <div className="qtop"><p className="mut">Question {run.i + 1} of {n}</p><button className={"markb" + (run.marks[run.i] ? " on" : "")} onClick={mark}>⚑ {run.marks[run.i] ? "Marked" : "Mark for review"}</button></div>
              <h3>{q.q}</h3>
              {q.options.map((o, k) => <button key={k} className={"opt" + (run.ans[run.i] === k ? " sel" : "")} onClick={() => up({ ans: { ...run.ans, [run.i]: k } })}><b>{"ABCD"[k]}</b>{o}</button>)}
            </div>
            <div className="head" style={{ marginTop: 0 }}>
              <button className="btn" disabled={!run.i} onClick={() => jump(run.i - 1)}>← Prev</button>
              {run.i < n - 1 ? <button className="btn pri" onClick={() => jump(run.i + 1)}>Next →</button> : <button className="btn pri" onClick={() => setAsk(true)}>Submit</button>}
            </div>
            <p className="mut kb">Shortcuts: 1–4 or A–D answer · ←/→ move · M mark</p>
          </div>
          <aside className="box2 pal"><h4>Questions</h4>
            <div className="pg">{run.qs.map((_, k) => <button key={k} aria-label={"Question " + (k + 1)} className={(k === run.i ? "cur " : "") + (run.ans[k] != null ? "ans " : "") + (run.marks[k] ? "mk" : "")} onClick={() => jump(k)}>{k + 1}</button>)}</div>
            <p className="mut leg">Purple answered · amber marked</p>
            <button className="btn pri full" onClick={() => setAsk(true)}>Submit test</button>
          </aside>
        </div>
        {ask && (
          <div className="mod" onClick={() => setAsk(false)}><div className="box" role="dialog" onClick={(e) => e.stopPropagation()}>
            <h2>Submit test?</h2>
            <p className="mut">{got} of {n} answered · {n - got} unanswered · {marked} marked for review · {fmt(left)} left.</p>
            <button className="btn pri full" onClick={finish}>Submit now</button><button className="btn full" onClick={() => setAsk(false)}>Keep working</button>
          </div></div>
        )}
      </section>
    );
  }
  const d = res.prev == null ? null : res.pct - res.prev;
  return (
    <section className="w sec narrow">
      <div className="box2 res">
        <svg className="rs" viewBox="0 0 120 120"><circle className="trk" cx="60" cy="60" r="52" /><circle className="bar" cx="60" cy="60" r="52" style={{ strokeDasharray: `${res.pct * 3.27} 327` }} /><text x="60" y="68" textAnchor="middle">{res.pct}%</text></svg>
        <h2>{res.pct >= 80 ? "Placement ready 🚀" : res.pct >= 50 ? "Good progress 👍" : "Keep practising 💪"}</h2>
        <p className="mut">Score {res.sc}/{res.n} · {Object.keys(res.ans).length - res.sc} wrong · {res.n - Object.keys(res.ans).length} skipped</p>
        <p className="mut">Time {fmt(res.used)} · about {Math.round(res.used / res.n)}s per question</p>
        {d != null && <p className={"delta " + (d >= 0 ? "up" : "dn")}>{d >= 0 ? "▲" : "▼"} {Math.abs(d)}% vs your last attempt ({res.prev}%)</p>}
        <div className="row" style={{ justifyContent: "center", marginTop: 14 }}><button className="btn pri" onClick={start}>Retake</button><button className="btn" onClick={exit}>Done</button><a className="btn" href="#/progress">Progress</a></div>
      </div>
      <h3 className="sub">Review</h3>
      {res.qs.map((x, k) => (
        <div className="box2 rv" key={k}>
          <b>{k + 1}. {x.q}</b>
          <p className={res.ans[k] === x.answer ? "ok" : "bad"}>Your answer: {res.ans[k] == null ? "—" : x.options[res.ans[k]]}</p>
          {res.ans[k] !== x.answer && <p className="ok">Correct: {x.options[x.answer]}</p>}
          {x.explanation && <p className="mut">{x.explanation}</p>}
          <p className="mut kb">⏱ {res.qt[k] || 0}s on this question</p>
        </div>
      ))}
    </section>
  );
}
