import { useState, useEffect, useRef, useMemo } from "react";
import { MODS, CATS, COMPANIES, pick, findModule } from "./catalog.js";
import { store, cls, toast } from "./util.js";
import Test from "./Test.jsx";
import Progress from "./Progress.jsx";
import Lab from "./Lab.jsx";
import Resume from "./Resume.jsx";
import { fetchModules, loadGallery } from "./api.js";
import { getCurrentUser, login, register, logout, AUTH_EVENT } from "./auth.js";

const saved = () => store.get("placify-google", null) || getCurrentUser();

function googleLogin() {
  return new Promise((res, rej) => {
    const id = import.meta.env.VITE_GOOGLE_CLIENT_ID;
    if (!id) return rej(new Error("Set VITE_GOOGLE_CLIENT_ID in .env to enable Google sign-in"));
    const s = document.createElement("script");
    s.src = "https://accounts.google.com/gsi/client";
    s.onerror = () => rej(new Error("Could not load Google sign-in"));
    s.onload = () => window.google.accounts.oauth2.initTokenClient({
      client_id: id, scope: "profile email",
      callback: async (t) => {
        const u = await fetch("https://www.googleapis.com/oauth2/v3/userinfo", { headers: { Authorization: "Bearer " + t.access_token } }).then((r) => r.json());
        res({ name: u.name, email: u.email });
      },
    }).requestAccessToken();
    document.head.appendChild(s);
  });
}

function Tilt({ children, className = "", onClick, ...p }) {
  const r = useRef();
  const fine = window.matchMedia("(hover:hover) and (pointer:fine)").matches;
  const mv = (e) => {
    const b = r.current.getBoundingClientRect(), x = (e.clientX - b.left) / b.width, y = (e.clientY - b.top) / b.height;
    r.current.style.setProperty("--px", x * 100 + "%"); r.current.style.setProperty("--py", y * 100 + "%");
    if (fine) r.current.style.transform = `perspective(800px) rotateY(${(x - 0.5) * 14}deg) rotateX(${(0.5 - y) * 14}deg) translateZ(8px)`;
  };
  const key = (e) => { if (onClick && (e.key === "Enter" || e.key === " ")) { e.preventDefault(); onClick(); } };
  return <div ref={r} className={"card rv " + className} onClick={onClick} tabIndex={onClick ? 0 : undefined} role={onClick ? "link" : undefined} onKeyDown={key} onMouseMove={mv} onMouseLeave={() => (r.current.style.transform = "")} {...p}>{children}</div>;
}

function Count({ to }) {
  const [n, setN] = useState(0);
  useEffect(() => {
    let t0, f;
    const s = (ts) => { t0 ??= ts; const p = Math.min((ts - t0) / 1200, 1); setN(Math.round(to * p)); if (p < 1) f = requestAnimationFrame(s); };
    f = requestAnimationFrame(s);
    return () => cancelAnimationFrame(f);
  }, [to]);
  return n;
}

const ModCard = ({ m, onClick }) => (
  <Tilt className={cls(m.cat)} onClick={onClick}>
    <span className="tag">{m.cat}</span>
    <div className="ic">{m.icon}</div>
    <h3>{m.title}</h3>
    <p>{m.desc}</p>
    <div className="meta">{m.topics.length} topics · {m.topics.length + 1} mock tests →</div>
  </Tilt>
);

function Home({ go }) {
  const ref = useRef(), profile = store.get("placify-profile", null);
  const mv = (e) => {
    const b = ref.current.getBoundingClientRect();
    ref.current.style.setProperty("--mx", (e.clientX - b.left) / b.width - 0.5);
    ref.current.style.setProperty("--my", (e.clientY - b.top) / b.height - 0.5);
  };
  const n = (c) => MODS.filter((m) => m.cat === c).reduce((a, m) => a + m.topics.length, 0);
  const topics = MODS.reduce((a, m) => a + m.topics.length, 0);
  const stats = [["◈", MODS.length, "Prep modules"], ["▤", topics, "Topic lessons"], ["⏱", topics + MODS.length, "Timed assessments"], ["◎", CATS.length, "Learning tracks"]];
  return (
    <>
      <section className="w hero" ref={ref} onMouseMove={mv}>
        <div>
          <span className="pill">✦ CAMPUS PLACEMENT PREP</span>
          <h1>Your next move<br />starts <b>here.</b></h1>
          <p>Learn the concepts, practice under pressure, and walk into placement day ready. Everything you need, in one place.</p>
          <div className="row">
            <button className="btn pri" onClick={() => go("modules")}>Explore modules →</button>
            <button className="btn" onClick={() => go("tests")}>⏱ Take a mock test</button>
          </div>
        </div>
        <div className="orbit">
          <div className="stage">
            <div className="ring" /><div className="ring r2" />
            <div className="sphere">◎</div>
            <div className="chip c1" style={{ "--d": 40 }}><i>{"</>"}</i><div><b>Coding & DSA</b><small>{n("Coding")} topics to master</small></div></div>
            <div className="chip c2" style={{ "--d": -30 }}><i>⏱</i><div><b>Timed mocks</b><small>Train for the real round</small></div></div>
            <div className="chip c3" style={{ "--d": 55 }}><i>🏆</i><div><b>Career ready</b><small>Résumé to interview</small></div></div>
          </div>
        </div>
      </section>
      <div className="w stats rv">
        {stats.map(([i, v, l]) => <div key={l}>{i}<b><Count to={v} /></b>{l}</div>)}
      </div>
      <div className="mq"><div>{[...MODS, ...MODS].map((m, i) => <span key={i}>{m.icon} {m.title}</span>)}</div></div>
      {profile && <Plan p={profile} />}
      <section className="w sec">
        <div className="head">
          <div><div className="eb">THE LEARNING TRACKS</div><h2>Choose your starting point</h2><p className="mut">From the first aptitude screen to the final interview.</p></div>
          <a onClick={() => go("modules")}>View all modules →</a>
        </div>
        <div className="grid">{MODS.slice(0, 4).map((m) => <ModCard key={m.id} m={m} onClick={() => go("module", { m })} />)}</div>
      </section>
      <section className="w sec">
        <div className="head"><div><div className="eb">PRACTICE LIKE THE REAL ROUND</div><h2>Company-wise mocks</h2></div><a href="#/tests">All tests →</a></div>
        <div className="grid">{COMPANIES.slice(0, 4).map((c) => <a key={c.id} className="card rv Aptitude" href={`#/test/${c.id}/all`}><div className="ic">{c.icon}</div><h3>{c.title}</h3><p>{c.desc}</p><div className="meta">{c.qs.length} questions · timed →</div></a>)}</div>
      </section>
      <section className="w sec">
        <div className="eb">TOOLS</div><h2>Build skills beyond the tests</h2>
        <div className="grid wide">
          <a className="card rv Coding" href="#/lab"><div className="ic">⌘</div><h3>Practice lab</h3><p>Coding problems with hints, approaches and solved tracking.</p><div className="meta">Open the lab →</div></a>
          <a className="card rv Career" href="#/resume"><div className="ic">📄</div><h3>Resume builder</h3><p>Live preview and one-click PDF download for your résumé.</p><div className="meta">Build my resume →</div></a>
        </div>
      </section>
      <Gallery />
    </>
  );
}

function Gallery() {
  const [imgs, setImgs] = useState([]), [i, setI] = useState(0), [err, setErr] = useState("");
  const pause = useRef(false), x0 = useRef(0);
  useEffect(() => { loadGallery().then(setImgs).catch((e) => setErr(e.message)); }, []);
  useEffect(() => {
    if (!imgs.length) return;
    const t = setInterval(() => !pause.current && setI((k) => (k + 1) % imgs.length), 3500);
    return () => clearInterval(t);
  }, [imgs]);
  const n = imgs.length, step = (d) => setI((i + d + n) % n);
  return (
    <section className="w sec">
      <div className="eb">PLACEMENT JOURNEY</div><h2>Every stage, one platform</h2>
      {err && <p className="bad">{err}</p>}
      {!n && !err && <div className="card sk gal-sk" />}
      {n > 0 && (
        <div className="gal rv" onMouseEnter={() => (pause.current = true)} onMouseLeave={() => (pause.current = false)}
          onTouchStart={(e) => (x0.current = e.touches[0].clientX)}
          onTouchEnd={(e) => { const d = e.changedTouches[0].clientX - x0.current; if (Math.abs(d) > 40) step(d < 0 ? 1 : -1); }}>
          <div className="track" style={{ transform: `translateX(-${i * 100}%)` }}>
            {imgs.map((g) => <figure key={g.alt}><img src={g.src} alt={g.alt} /><figcaption><b>{g.title}</b><span>{g.caption}</span></figcaption></figure>)}
          </div>
          <button className="nb l" aria-label="Previous image" onClick={() => step(-1)}>‹</button>
          <button className="nb r" aria-label="Next image" onClick={() => step(1)}>›</button>
          <div className="dots gd">{imgs.map((g, k) => <i key={g.alt} className={k === i ? "done cur" : ""} onClick={() => setI(k)} />)}</div>
        </div>
      )}
    </section>
  );
}

function Modules({ open }) {
  const [f, setF] = useState("All"), [list, setList] = useState([]), [load, setLoad] = useState(true), [err, setErr] = useState(""), [tries, setTries] = useState(0), [q, setQ] = useState("");
  const s = q.trim().toLowerCase();
  const shown = s ? list.filter((m) => [m.title, m.desc, m.cat, ...m.topics].join(" ").toLowerCase().includes(s)) : list;
  useEffect(() => {
    let live = true;
    setLoad(true); setErr("");
    fetchModules(f).then((d) => live && setList(d)).catch((e) => live && setErr(e.message)).finally(() => live && setLoad(false));
    return () => { live = false; };
  }, [f, tries]);
  return (
    <section className="w sec">
      <div className="eb">ALL MODULES</div><h2>Learn everything in one platform</h2>
      <div className="search">
        <span>🔍</span>
        <input type="search" placeholder="Search modules or topics, e.g. SQL, arrays, resume…" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Search modules" />
        {q && <button aria-label="Clear search" onClick={() => setQ("")}>✕</button>}
      </div>
      <div className="chips">{["All", ...CATS].map((c) => <button key={c} className={f === c ? "on" : ""} onClick={() => setF(c)}>{c}</button>)}</div>
      {err ? <p className="bad">{err} <button className="btn sm" onClick={() => setTries(tries + 1)}>Retry</button></p> : (
        !load && !shown.length ? (
          <div className="soon rv"><div>🚀</div><h3>More modules coming soon</h3><p>No module matches “{q.trim()}”. We’re adding more, so check back soon!</p></div>
        ) : (
          <>
            {s && !load && <p className="mut" style={{ marginTop: 14 }}>{shown.length} {shown.length === 1 ? "module" : "modules"} found</p>}
            <div className="grid" key={f}>{load ? Array.from({ length: 6 }, (_, k) => <div className="card sk" key={k} />) : shown.map((m) => <ModCard key={m.id} m={m} onClick={() => open(m)} />)}</div>
          </>
        )
      )}
    </section>
  );
}

function ModuleView({ m, start, back }) {
  return (
    <section className="w sec">
      <a className="eb back" onClick={back}>← ALL MODULES</a>
      <div className={"hd " + cls(m.cat)}><div className="ic big">{m.icon}</div><div><h2>{m.title}</h2><p className="mut">{m.over || m.desc}</p></div></div>
      {m.pts.length > 0 && <><h3 className="sub">Key points</h3><ul className="pts">{m.pts.map((p) => <li className="rv" key={p}>{p}</li>)}</ul></>}
      <div className="head"><h3 className="sub">Topics & mock tests</h3><button className="btn pri" onClick={() => start(m, null)}>⏱ Full module test</button></div>
      {m.topics.map((t, k) => (
        <div className="row-t rv" key={t}>
          <span><b className="n">{k + 1}</b>{t}</span>
          <button className="btn" onClick={() => start(m, k)}>Mock test · {pick(m, k).length} Qs</button>
        </div>
      ))}
    </section>
  );
}

function Tests({ start }) {
  return (
    <section className="w sec">
      <div className="eb">MOCK TESTS</div><h2>Timed tests for every topic</h2>
      <h3 className="sub">Company-wise mock sets</h3><p className="mut">Pattern-style mixes built from our own question banks, not official papers.</p>
      <div className="grid wide">{COMPANIES.map((c) => <div className="card rv static Aptitude" key={c.id}><div className="ic">{c.icon}</div><h3>{c.title}</h3><p>{c.desc}</p><button className="btn pri sm" onClick={() => start(c, null)}>⏱ Start · {c.qs.length} Qs</button></div>)}</div>
      <h3 className="sub">Topic-wise tests</h3>
      <div className="grid wide">
        {MODS.map((m) => (
          <div className={"card rv static " + cls(m.cat)} key={m.id}>
            <div className="ic">{m.icon}</div><h3>{m.title}</h3>
            <div className="tl">{m.topics.map((t, k) => <button key={t} className="chipb" onClick={() => start(m, k)}>{t}</button>)}</div>
            <button className="btn pri sm" onClick={() => start(m, null)}>⏱ Full test · {m.qs.length} Qs</button>
          </div>
        ))}
      </div>
    </section>
  );
}

const PLAN = { "Software developer": ["Coding", "Core CS", "Aptitude"], "IT services": ["Aptitude", "Coding", "Career"], "Data & analytics": ["Aptitude", "Core CS", "Coding"] };
const Opt = ({ v, cur, set }) => <button className={"chipb" + (cur === v ? " on" : "")} onClick={() => set(v)}>{v}</button>;

function Plan({ p }) {
  const items = (PLAN[p.target] || PLAN["IT services"]).map((c) => MODS.find((m) => m.cat === c)).filter(Boolean);
  return (
    <section className="w sec"><div className="eb">YOUR STUDY PLAN</div><h2>{p.target} · {p.level}</h2>
      <div className="grid">{items.map((m, k) => <a key={m.id} className={"card rv " + cls(m.cat)} href={"#/module/" + m.id}><span className="tag">Week {k + 1}</span><div className="ic">{m.icon}</div><h3>{m.title}</h3><p>{m.desc}</p><div className="meta">Start here →</div></a>)}</div></section>
  );
}

function Onboard({ done }) {
  const [t, setT] = useState("Software developer"), [l, setL] = useState("Beginner");
  return (
    <div className="mod"><div className="box" role="dialog" aria-label="Welcome">
      <h2>Welcome to Placify 👋</h2><p className="mut">Tell us your goal and we’ll build a study plan.</p>
      <b>I’m preparing for</b><div className="tl">{Object.keys(PLAN).map((v) => <Opt key={v} v={v} cur={t} set={setT} />)}</div>
      <b>My level</b><div className="tl">{["Beginner", "Intermediate", "Advanced"].map((v) => <Opt key={v} v={v} cur={l} set={setL} />)}</div>
      <button className="btn pri full" onClick={() => done({ target: t, level: l })}>Build my plan</button>
      <p className="mut sw" onClick={() => done(null)}>Skip for now</p>
    </div></div>
  );
}

function NotFound() {
  return <section className="w sec center"><div className="eb">404</div><h2>Page not found</h2><p className="mut">That page doesn’t exist, or the link is out of date.</p><a className="btn pri" href="#/" style={{ marginTop: 16 }}>Go home</a></section>;
}


function Auth({ close, setUser }) {
  const [reg, setReg] = useState(false), [f, setF] = useState({ name: "", email: "", pw: "" }), [err, setErr] = useState("");
  const run = async (fn) => { setErr(""); try { await fn(); close(); } catch (e) { setErr(e.message || "Something went wrong"); } };
  const first = useRef();
  useEffect(() => { first.current?.focus(); }, []);
  const on = (k) => (e) => setF({ ...f, [k]: e.target.value });
  return (
    <div className="mod" onClick={close}>
      <div className="box" onClick={(e) => e.stopPropagation()}>
        <h2>{reg ? "Create account" : "Welcome back"}</h2>
        <button className="btn gbtn" onClick={() => run(async () => { const u = await googleLogin(); store.set("placify-google", u); setUser(u); })}><b>G</b> Continue with Google</button>
        <div className="or">or</div>
        {reg && <input placeholder="Name" value={f.name} onChange={on("name")} />}
        <input ref={first} placeholder="Email" type="email" value={f.email} onChange={on("email")} />
        <input placeholder="Password" type="password" value={f.pw} onChange={on("pw")} />
        {err && <p className="bad">{err}</p>}
        <button className="btn pri full" onClick={() => run(() => (reg ? register(f.name, f.email, f.pw) : login(f.email, f.pw)))}>{reg ? "Sign up" : "Sign in"}</button>
        <p className="mut sw" onClick={() => setReg(!reg)}>{reg ? "Have an account? Sign in" : "New here? Create an account"}</p>
      </div>
    </div>
  );
}

const byId = (id) => MODS.find((m) => m.id === id);

function About({ go }) {
  return (
    <section className="w sec narrow">
      <div className="center"><span className="pill">ABOUT</span><h2>About Placify</h2>
        <p className="mut">A placement preparation portal that brings aptitude, programming, core CS and career prep together in one place.</p></div>
      <div className="notice rv"><span>ℹ️</span><p><b>Placify is our front-end MVP.</b> It demonstrates the complete interface, learning flow, timed mock tests and score results. Your scores are saved in this browser; backend features such as synced progress and analytics are planned for the next phase.</p></div>
      <div className="box2 rv"><h2>Project Overview</h2>
        <p className="mut">Placify brings aptitude, programming, core CS subjects and HR interview preparation together. Learn each topic, then take a timed mock test on it, or a full module test, and see your score with a question-by-question review.</p>
        <p style={{ marginTop: 12 }}>Built by <b>Team Code Craft</b>.</p></div>
      <div className="box2 rv"><h2>Modules</h2><div className="tl" style={{ marginTop: 14 }}>{MODS.map((m) => <button key={m.id} className={"chipb " + cls(m.cat)} onClick={() => go("module", { m })}>{m.icon} {m.title}</button>)}</div></div>
      <div className="box2 rv"><h2>Planned for Next Phase</h2>
        <ul className="pts" style={{ marginTop: 12 }}>{["Backend-synced progress tracking and performance analytics", "Larger question banks for every topic", "Practice lab with coding problems", "Resume builder with PDF export"].map((t) => <li key={t}>{t}</li>)}</ul></div>
    </section>
  );
}

function Footer({ go }) {
  const L = (label, p, x) => <a href="#" onClick={(e) => { e.preventDefault(); go(p, x); }}>{label}</a>;
  return (
    <footer><div className="w">
      <div className="fg">
        <div><div className="logo" onClick={() => go("home")}><i>◎</i>Placify<span>.</span></div><p>Prepare Smarter. Get Placed Faster.<br />Your all-in-one platform for placement preparation.</p></div>
        <div><h4>Preparation</h4>{L("Modules", "modules")}{L("Mock tests", "tests")}{L("Practice lab", "lab")}{L("Progress", "progress")}</div>
        <div><h4>Career</h4>{L("HR Interview", "module", { m: MODS.find((x) => /hr/i.test(x.id)) })}{L("Resume Building", "module", { m: byId("resume-building") })}{L("Group Discussion", "module", { m: byId("group-discussion") })}{L("Resume Builder", "resume")}</div>
        <div><h4>Company</h4>{L("About", "about")}{L("Contact", "about")}</div>
      </div>
      <div className="fb"><span>© 2026 Placify. All Rights Reserved.</span><span>{L("Privacy", "about")}{L("Terms", "about")}</span></div>
    </div></footer>
  );
}

const route = () => {
  const [p = "", id, t] = window.location.hash.replace(/^#\/?/, "").split("/");
  return { p: p || "home", m: findModule(id), t: t === undefined || t === "all" ? null : +t };
};
const PATHS = { home: "/", modules: "/modules", tests: "/tests", lab: "/lab", resume: "/resume", progress: "/progress", about: "/about" };
const PAGES = ["home", "modules", "module", "tests", "test", "lab", "resume", "progress", "about"];
const NAV = [["", "⌂ Home"], ["modules", "▤ Modules"], ["tests", "⏱ Mock tests"], ["lab", "⌘ Practice lab"], ["progress", "▮ Progress"], ["about", "ℹ About"]];
const TABS = [["", "⌂", "Home"], ["modules", "▤", "Modules"], ["tests", "⏱", "Tests"], ["lab", "⌘", "Lab"], ["progress", "▮", "Progress"]];

export default function App() {
  const [r, setR] = useState(route), [user, setUser] = useState(saved), [auth, setAuth] = useState(false), [menu, setMenu] = useState(false), [toasts, setToasts] = useState([]), [onb, setOnb] = useState(() => !store.get("placify-onboarded", false));
  const go = (p, x = {}) => { window.location.hash = p === "module" && x.m ? "/module/" + x.m.id : p === "test" && x.m ? `/test/${x.m.id}/${x.t ?? "all"}` : PATHS[p] || "/"; };
  const start = (m, t) => go("test", { m, t });
  useEffect(() => {
    const h = () => { setR(route()); setMenu(false); window.scrollTo({ top: 0 }); };
    const a = () => setUser(saved()), s = () => document.documentElement.style.setProperty("--sy", window.scrollY), k = (e) => e.key === "Escape" && setMenu(false);
    const t = (e) => { const id = Math.random(); setToasts((x) => [...x, { id, msg: e.detail }]); setTimeout(() => setToasts((x) => x.filter((y) => y.id !== id)), 2800); };
    const ev = [["hashchange", h], [AUTH_EVENT, a], ["scroll", s], ["placify-toast", t], ["keydown", k]];
    ev.forEach(([n, f]) => window.addEventListener(n, f, n === "scroll" ? { passive: true } : undefined));
    return () => ev.forEach(([n, f]) => window.removeEventListener(n, f));
  }, []);
  useEffect(() => {
    // Reveals every .rv element, including ones added later by async loading.
    const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } }), { threshold: 0.1 });
    const scan = () => document.querySelectorAll(".rv:not(.in)").forEach((n) => io.observe(n));
    scan();
    const mo = new MutationObserver(scan);
    mo.observe(document.getElementById("root"), { childList: true, subtree: true });
    return () => { io.disconnect(); mo.disconnect(); };
  }, []);
  const out = () => { store.set("placify-google", null); logout(); setUser(null); toast("Signed out"); };
  const sec = r.p === "module" ? "modules" : r.p === "test" ? "tests" : r.p;
  const bad = !PAGES.includes(r.p) || (["module", "test"].includes(r.p) && !r.m) || (r.p === "test" && (Number.isNaN(r.t) || (r.t != null && !r.m.topics[r.t])));
  return (
    <>
      <div className="blob b1" /><div className="blob b2" />
      <nav><div className="w">
        <a className="logo" href="#/"><i>◎</i>Placify<span>.</span></a>
        <div className={"links" + (menu ? " open" : "")}>{NAV.map(([p, l]) => <a key={l} href={"#/" + p} className={sec === (p || "home") ? "on" : ""} aria-current={sec === (p || "home") ? "page" : undefined}>{l}</a>)}</div>
        <div className="nav-r">
          {user ? <button className="btn" onClick={out}><span className="hs">{(user.name || user.email || "Account").split(" ")[0]} · </span>Sign out</button> : <button className="btn" onClick={() => setAuth(true)}>👤<span className="hs"> Sign in</span></button>}
          <button className={"burger" + (menu ? " open" : "")} aria-label="Toggle menu" aria-expanded={menu} onClick={() => setMenu(!menu)}><i /><i /><i /></button>
        </div>
      </div></nav>
      <main className="page" key={r.p + (r.m?.id ?? "") + (r.t ?? "")}>
        {bad ? <NotFound /> : <>
          {r.p === "home" && <Home go={go} />}
          {r.p === "modules" && <Modules open={(m) => go("module", { m })} />}
          {r.p === "module" && <ModuleView m={r.m} start={start} back={() => go("modules")} />}
          {r.p === "tests" && <Tests start={start} />}
          {r.p === "test" && <Test m={r.m} topic={r.t} exit={() => go(r.m.company ? "tests" : "module", { m: r.m })} />}
          {r.p === "lab" && <Lab />}
          {r.p === "resume" && <Resume />}
          {r.p === "progress" && <Progress />}
          {r.p === "about" && <About go={go} />}
        </>}
      </main>
      <Footer go={go} />
      <div className="tabbar">{TABS.map(([p, i, l]) => <a key={l} href={"#/" + p} className={sec === (p || "home") ? "on" : ""}><span>{i}</span>{l}</a>)}</div>
      <div className="toasts" aria-live="polite">{toasts.map((t) => <div className="toast" key={t.id}>{t.msg}</div>)}</div>
      {auth && <Auth close={() => setAuth(false)} setUser={setUser} />}
      {onb && r.p === "home" && <Onboard done={(p) => { store.set("placify-onboarded", true); if (p) { store.set("placify-profile", p); toast("Study plan ready ✔"); } setOnb(false); }} />}
    </>
  );
}
