import { D } from "./data.js";
const T = { Programming: "Coding", Core: "Core CS", HR: "Career" };
export const CATS = ["Aptitude", "Coding", "Core CS", "Career"];
const old = D.moduleList.map((m) => {
  const c = D.moduleContent[m.id] || {};
  return { id: m.id, title: m.title, icon: m.icon, cat: T[m.category] || m.category, desc: m.description, topics: m.topics, over: c.overview, pts: Object.values(c).find((v) => Array.isArray(v) && typeof v[0] === "string") || [], qs: c.mcqs || [] };
});
const N = (id, title, icon, cat, desc, topics, qs) => ({ id, title, icon, cat, desc, over: desc, topics, pts: [], qs: qs.map(([q, options, answer]) => ({ q, options, answer })) });
export const MODS = [
  ...old,
  N("logical-reasoning", "Logical Reasoning", "🧩", "Aptitude", "Series, syllogisms, blood relations, seating arrangements and puzzles.", ["Number Series", "Syllogisms", "Blood Relations", "Seating Arrangement", "Coding-Decoding"], [["Next in series: 2, 6, 12, 20, ?", ["28", "30", "32", "26"], 1], ["All roses are flowers; some flowers fade. Which must be true?", ["All roses fade", "Some roses may fade", "No rose fades", "All flowers are roses"], 1]]),
  N("verbal-ability", "Verbal Ability", "📖", "Aptitude", "Grammar, vocabulary, reading comprehension and sentence correction.", ["Synonyms & Antonyms", "Sentence Correction", "Reading Comprehension", "Para Jumbles"], [["Synonym of 'Candid'", ["Frank", "Hidden", "Rude", "Shy"], 0], ["Pick the correct sentence", ["She don't like tea", "She doesn't likes tea", "She doesn't like tea", "She not like tea"], 2]]),
  N("algorithms", "Algorithms", "⚙️", "Coding", "Sorting, searching, recursion, dynamic programming and greedy techniques.", ["Sorting", "Binary Search", "Recursion", "Dynamic Programming", "Greedy"], [["Time complexity of binary search?", ["O(n)", "O(log n)", "O(n log n)", "O(1)"], 1], ["Stable sort with O(n log n) worst case?", ["Quick sort", "Heap sort", "Merge sort", "Selection sort"], 2]]),
  N("python", "Python", "🐍", "Coding", "Python fundamentals, collections, functions and OOP for coding rounds.", ["Data Types", "Lists & Dicts", "Functions", "File Handling"], [["len([1,[2,3],4]) = ?", ["3", "4", "2", "5"], 0], ["Which is immutable?", ["list", "dict", "tuple", "set"], 2]]),
  N("java", "Java", "☕", "Coding", "Core Java, collections, exceptions and multithreading basics.", ["OOP in Java", "Collections", "Exceptions", "Multithreading"], [["JVM stands for", ["Java Variable Method", "Java Virtual Machine", "Joint Visual Module", "Java Verified Machine"], 1], ["Keyword that prevents inheritance?", ["static", "final", "abstract", "private"], 1]]),
  N("web-dev", "Web Development", "🌐", "Coding", "HTML, CSS, JavaScript and React essentials asked in interviews.", ["HTML & CSS", "JavaScript", "React Hooks", "REST APIs"], [["Which hook stores state in React?", ["useRef", "useState", "useMemo", "useId"], 1], ["HTTP status for 'Not Found'?", ["200", "301", "404", "500"], 2]]),
  N("operating-systems", "Operating Systems", "🖥️", "Core CS", "Processes, scheduling, memory management, deadlocks and file systems.", ["Process Scheduling", "Deadlocks", "Memory Management", "Paging"], [["Which scheduling can cause starvation?", ["Round Robin", "FCFS", "Priority", "None"], 2], ["Deadlock needs all EXCEPT", ["Mutual exclusion", "Hold and wait", "Preemption", "Circular wait"], 2]]),
  N("computer-networks", "Computer Networks", "📡", "Core CS", "OSI/TCP-IP, routing, DNS, HTTP and network security basics.", ["OSI Model", "TCP vs UDP", "IP Addressing", "DNS & HTTP"], [["IP works at which layer?", ["Transport", "Network", "Data link", "Session"], 1], ["Connection-oriented protocol?", ["UDP", "IP", "TCP", "ICMP"], 2]]),
  N("oop", "OOP Concepts", "🧱", "Core CS", "Encapsulation, inheritance, polymorphism and abstraction with examples.", ["Encapsulation", "Inheritance", "Polymorphism", "Abstraction"], [["Wrapping data and methods together is", ["Inheritance", "Encapsulation", "Polymorphism", "Abstraction"], 1], ["Compile-time polymorphism uses", ["Overriding", "Overloading", "Interfaces", "Virtual tables"], 1]]),
  N("system-design", "System Design Basics", "🏗️", "Core CS", "Scalability, caching, load balancing and databases for design rounds.", ["Scalability", "Caching", "Load Balancing", "CAP Theorem"], [["What reduces read latency?", ["Caching", "Retries", "Logging", "Sharding keys"], 0], ["CAP theorem: you can't guarantee all of", ["C, A, P", "Speed, cost, size", "Reads, writes, deletes", "None"], 0]]),
  N("resume-building", "Resume Building", "📄", "Career", "Write an ATS-friendly résumé and portfolio that gets shortlisted.", ["Resume Structure", "Project Descriptions", "ATS Keywords", "LinkedIn & GitHub"], [["Ideal fresher résumé length?", ["1 page", "4 pages", "6 pages", "Any"], 0], ["Best way to describe a project?", ["Tech list only", "Action + measurable impact", "Copy the README", "Only the title"], 1]]),
  N("group-discussion", "Group Discussion", "🗣️", "Career", "Opening, structuring points, handling conflict and closing a GD round.", ["Opening Strong", "Structuring Points", "Handling Conflict", "Summarising"], [["A strong GD opening is", ["Interrupting", "A crisp, relevant point", "Silence", "A personal attack"], 1], ["If two members clash, you should", ["Take sides", "Summarise and move on", "Leave", "Shout"], 1]]),
];
export const pick = (m, t) => t == null ? m.qs : [...m.qs].map((q, i) => [q, Math.sin((t + 1) * 91 + i * 7)]).sort((a, b) => a[1] - b[1]).slice(0, 5).map((x) => x[0]);

// Company-wise mock sets: pattern-style mixes of our own question banks (not official papers).
const mix = (id, title, icon, ids, desc) => ({ id, title, icon, cat: "Aptitude", desc, topics: [], pts: [], company: true, qs: ids.flatMap((i) => MODS.find((m) => m.id === i)?.qs || []) });
export const COMPANIES = [
  mix("company-tcs", "TCS Pattern Mock", "🏢", ["quantitative-aptitude", "logical-reasoning", "verbal-ability", "python"], "Aptitude, reasoning, verbal and coding basics in a campus-round mix."),
  mix("company-infosys", "Infosys Pattern Mock", "🧠", ["logical-reasoning", "verbal-ability", "quantitative-aptitude", "oop"], "Reasoning-heavy mix with verbal ability and OOP basics."),
  mix("company-wipro", "Wipro Pattern Mock", "⚡", ["quantitative-aptitude", "verbal-ability", "web-dev", "computer-networks"], "Aptitude and verbal with web and networking fundamentals."),
  mix("company-accenture", "Accenture Pattern Mock", "🚀", ["logical-reasoning", "quantitative-aptitude", "operating-systems", "java"], "Cognitive and technical mix: reasoning, quant, OS and Java."),
  mix("company-cognizant", "Cognizant Pattern Mock", "🎯", ["verbal-ability", "logical-reasoning", "algorithms", "python"], "Verbal, logic and coding fundamentals in one timed set."),
];
export const findModule = (id) => MODS.find((m) => m.id === id) || COMPANIES.find((m) => m.id === id);
