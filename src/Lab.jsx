import { useState } from "react";
import { store } from "./util.js";

// [id, title, level, tag, statement, example, hint, approach]
const P = [
  ["two-sum", "Two Sum", "Easy", "Arrays & Hashing", "Given an array of integers and a target, return the indices of the two numbers that add up to the target.", "nums = [2,7,11,15], target = 9  →  [0,1]", "Store each number's index in a hash map while scanning; look up target − current.", "One pass with a hash map: O(n) time, O(n) space."],
  ["valid-parentheses", "Valid Parentheses", "Easy", "Stack", "Given a string of ()[]{} brackets, decide whether every opener is closed in the correct order.", "\"()[]{}\" → true,  \"(]\" → false", "Push openers on a stack; on a closer compare with the top.", "Pop on each closer and check the match; valid if the stack is empty at the end. O(n)."],
  ["reverse-list", "Reverse a Linked List", "Easy", "Linked List", "Reverse a singly linked list and return the new head.", "1→2→3→null  →  3→2→1→null", "Keep three pointers: prev, current and next.", "Walk the list, pointing each node back to prev. O(n) time, O(1) space."],
  ["binary-search", "Binary Search", "Easy", "Searching", "Given a sorted array and a target, return its index or −1.", "[−1,0,3,5,9,12], 9  →  4", "Compare with the middle element and discard half each step.", "Maintain lo/hi pointers; mid = lo + (hi − lo) / 2. O(log n)."],
  ["max-subarray", "Maximum Subarray", "Medium", "Dynamic Programming", "Find the contiguous subarray with the largest sum and return that sum.", "[−2,1,−3,4,−1,2,1,−5,4]  →  6", "At each index decide: extend the current run or start fresh.", "Kadane's algorithm: cur = max(x, cur + x); best = max(best, cur). O(n)."],
  ["longest-substring", "Longest Substring Without Repeats", "Medium", "Sliding Window", "Return the length of the longest substring with no repeating characters.", "\"abcabcbb\"  →  3", "Grow a window and shrink it when a character repeats.", "Track last-seen indices in a map and move the left edge past duplicates. O(n)."],
];

export default function Lab() {
  const [lv, setLv] = useState("All"), [sv, setSv] = useState(() => store.get("placify-solved", {}));
  const toggle = (id) => { const n = { ...sv, [id]: !sv[id] }; setSv(n); store.set("placify-solved", n); };
  const done = P.filter((p) => sv[p[0]]).length;
  return (
    <section className="w sec narrow">
      <div className="eb">PRACTICE LAB</div><h2>Coding problems</h2>
      <p className="mut">Solve each problem in your own editor, then check the hint and approach. Mark it solved to track progress.</p>
      <div className="pb" style={{ margin: "16px 0 6px" }}><i style={{ width: (done / P.length) * 100 + "%" }} /></div>
      <p className="mut">{done} of {P.length} solved</p>
      <div className="chips">{["All", "Easy", "Medium"].map((c) => <button key={c} className={lv === c ? "on" : ""} onClick={() => setLv(c)}>{c}</button>)}</div>
      {P.filter((p) => lv === "All" || p[2] === lv).map(([id, t, l, tag, s, ex, hint, ap]) => (
        <details className="box2 prob" key={id}>
          <summary><span>{sv[id] ? "✅" : "⭕"} <b>{t}</b></span><span className="tl"><em className={"lv " + l}>{l}</em><em className="lv">{tag}</em></span></summary>
          <p>{s}</p><pre>{ex}</pre>
          <details><summary>💡 Hint</summary><p className="mut">{hint}</p></details>
          <details><summary>🧭 Approach</summary><p className="mut">{ap}</p></details>
          <button className="btn sm" onClick={() => toggle(id)}>{sv[id] ? "Mark unsolved" : "Mark solved ✔"}</button>
        </details>
      ))}
    </section>
  );
}
