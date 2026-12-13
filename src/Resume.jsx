import { useState, useEffect } from "react";
import { store } from "./util.js";

const EMPTY = { name: "", email: "", phone: "", links: "", summary: "", skills: "", education: "", projects: "", experience: "" };
const lines = (s) => s.split("\n").map((x) => x.trim()).filter(Boolean);

export default function Resume() {
  const [d, setD] = useState(() => ({ ...EMPTY, ...store.get("placify-resume", {}) }));
  useEffect(() => { store.set("placify-resume", d); }, [d]);
  const f = (k, label, rows) => (
    <label key={k}>{label}
      {rows ? <textarea rows={rows} value={d[k]} onChange={(e) => setD({ ...d, [k]: e.target.value })} /> : <input value={d[k]} onChange={(e) => setD({ ...d, [k]: e.target.value })} />}
    </label>
  );
  const list = (t, k) => lines(d[k]).length > 0 && <><h4>{t}</h4><ul>{lines(d[k]).map((x, i) => <li key={i}>{x}</li>)}</ul></>;
  return (
    <section className="w sec">
      <div className="eb">TOOLS</div><h2>Resume builder</h2>
      <p className="mut">Fill in the form and watch the preview update. Download it as a PDF by choosing “Save as PDF” in the print dialog. Your details stay in this browser.</p>
      <div className="rgrid">
        <div className="rform box2">
          {f("name", "Full name")}{f("email", "Email")}{f("phone", "Phone")}{f("links", "LinkedIn / GitHub")}{f("summary", "Summary", 3)}{f("skills", "Skills (comma separated)")}
          {f("education", "Education (one per line)", 3)}{f("projects", "Projects (one per line)", 4)}{f("experience", "Experience / achievements (one per line)", 3)}
          <button className="btn pri full" onClick={() => window.print()}>⬇ Download PDF</button>
        </div>
        <div className="sheet">
          <h1>{d.name || "Your Name"}</h1><p className="ct">{[d.email, d.phone, d.links].filter(Boolean).join(" · ")}</p>
          {d.summary && <><h4>Summary</h4><p>{d.summary}</p></>}{d.skills && <><h4>Skills</h4><p>{d.skills}</p></>}
          {list("Education", "education")}{list("Projects", "projects")}{list("Experience & achievements", "experience")}
        </div>
      </div>
    </section>
  );
}
