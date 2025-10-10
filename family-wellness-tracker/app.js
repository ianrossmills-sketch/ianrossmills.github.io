
// Family Wellness Tracker - single-file SPA logic
// Local-only data via localStorage

const PROGRAM = {
  weeks: 12,
  notesByWeek: {
    1: "Base: Learn movements, RPE 7–8. Add weight only when all sets hit target reps.",
    2: "Base: Keep steady progress.",
    3: "Base: Slight increases as form allows.",
    4: "Base+: Lock in technique. Small increases ok.",
    5: "Build: Final sets can reach RPE 8–9.",
    6: "Build: Add short finishers if time allows.",
    7: "DELOAD: Reduce total sets ~30–40%. Keep 1–2 reps in reserve.",
    8: "Intensify: Optionally top set lower reps (3–4) + back-offs.",
    9: "Intensify: Keep cardio 2× Zone 2 + 1× HIIT.",
    10:"Intensify: Watch sleep & protein.",
    11:"Peak & Recomp: Add an extra Zone 2 session.",
    12:"Peak & Recomp: Assess progress, prep next block."
  },
  days: [
    {
      key: "upper_strength",
      name: "Upper (Strength)",
      type: "strength",
      targetReps: [3,5],
      defaultSets: 5,
      exercises: [
        { name:"Barbell Bench Press", sets:5, reps:[3,5], rpe:"7–8", increment:5, tags:["barbell","chest"] },
        { name:"Weighted Pull-up / Lat Pulldown", sets:4, reps:[5,6], rpe:"7–8", increment:5, tags:["back"] },
        { name:"Seated Cable Row", sets:4, reps:[6,8], rpe:"7–8", increment:5, tags:["back"] },
        { name:"DB Incline Press", sets:3, reps:[6,8], rpe:"7–8", increment:5, tags:["chest"] },
        { name:"Cable Face Pull", sets:3, reps:[12,15], rpe:"7–8", increment:2.5, tags:["rear-delt"] },
        { name:"TRX Y-T-W (optional)", sets:2, reps:[12,12], rpe:"easy", increment:0, tags:["scapula"] }
      ]
    },
    {
      key: "lower_strength",
      name: "Lower (Strength)",
      type: "strength",
      targetReps: [3,5],
      defaultSets: 5,
      exercises: [
        { name:"Back Squat", sets:5, reps:[3,5], rpe:"7–8", increment:10, tags:["barbell","squat"] },
        { name:"Romanian Deadlift", sets:4, reps:[5,6], rpe:"7–8", increment:10, tags:["barbell","hinge"] },
        { name:"Leg Press", sets:3, reps:[6,8], rpe:"7–8", increment:10, tags:["machine","squat"] },
        { name:"Hanging Knee Raise", sets:3, reps:[10,12], rpe:"easy", increment:0, tags:["core"] },
        { name:"Calf Raise (machine)", sets:3, reps:[10,12], rpe:"7–8", increment:5, tags:["calf"] }
      ]
    },
    {
      key: "conditioning_core",
      name: "Conditioning + Core",
      type: "cardio",
      exercises: [
        { name:"Air Bike HIIT (20s hard / 100s easy × 10–15)", note:"Build to 15 rounds.", rpe:"hard" },
        { name:"Stair Climber 5×3 min brisk (2 min easy)", note:"Progress by +1 interval.", rpe:"mod+" },
        { name:"Pallof Press (cable)", sets:3, reps:[10,10], rpe:"easy" },
        { name:"Back Extension", sets:3, reps:[12,12], rpe:"easy" }
      ]
    },
    {
      key: "push_hypertrophy",
      name: "Push (Hypertrophy)",
      type: "hypertrophy",
      exercises: [
        { name:"DB Bench Press", sets:4, reps:[8,12], rpe:"7–9", increment:5, tags:["chest"] },
        { name:"Machine Shoulder Press", sets:3, reps:[8,12], rpe:"7–9", increment:5, tags:["shoulders","machine"] },
        { name:"Incline Smith Press", sets:3, reps:[10,12], rpe:"7–9", increment:5, tags:["chest","smith"] },
        { name:"Cable Lateral Raise", sets:3, reps:[12,15], rpe:"pump", increment:2.5, tags:["shoulders"] },
        { name:"Cable Triceps Pressdown", sets:3, reps:[10,15], rpe:"pump", increment:2.5, tags:["triceps"] },
        { name:"Machine Chest Fly", sets:2, reps:[12,15], rpe:"pump", increment:2.5, tags:["chest"] }
      ]
    },
    {
      key: "pull_hypertrophy",
      name: "Pull (Hypertrophy)",
      type: "hypertrophy",
      exercises: [
        { name:"Chest-Supported Row (machine)", sets:4, reps:[8,12], rpe:"7–9", increment:5, tags:["back","machine"] },
        { name:"Lat Pulldown (vary grips)", sets:3, reps:[8,12], rpe:"7–9", increment:5, tags:["back"] },
        { name:"Seated Cable Row (narrow)", sets:3, reps:[10,12], rpe:"7–9", increment:5, tags:["back"] },
        { name:"DB Rear Delt Raise", sets:3, reps:[12,15], rpe:"pump", increment:2.5, tags:["rear-delt"] },
        { name:"EZ-Bar Curl", sets:3, reps:[8,12], rpe:"7–9", increment:2.5, tags:["biceps"] },
        { name:"Incline DB Curl", sets:2, reps:[12,15], rpe:"pump", increment:2.5, tags:["biceps"] }
      ]
    },
    {
      key: "legs_hypertrophy",
      name: "Legs (Hypertrophy)",
      type: "hypertrophy",
      exercises: [
        { name:"Front Squat or Hack Squat", sets:4, reps:[6,10], rpe:"7–9", increment:10, tags:["squat"] },
        { name:"DB Walking Lunge", sets:3, reps:[10,10], rpe:"7–9", increment:5, tags:["lunge"] },
        { name:"Hamstring Curl (lying/seated)", sets:3, reps:[10,12], rpe:"7–9", increment:5, tags:["ham"] },
        { name:"Leg Extension", sets:2, reps:[12,15], rpe:"pump", increment:5, tags:["quad"] },
        { name:"Cable Woodchop", sets:3, reps:[10,10], rpe:"easy", increment:0, tags:["core"] }
      ]
    }
  ]
};

const DEFAULT_STATE = {
  createdAt: new Date().toISOString(),
  version: 1,
  week: 1,
  currentDayKey: PROGRAM.days[0].key,
  settings: {
    units: "lb",
    goalWeight: 175,
    calorieTarget: null,
    proteinTarget: null,
    restTimerSec: 90,
    useSuggestions: true
  },
  // history entries:
  // {date, week, dayKey, items:[{name, sets:[{weight, reps, rpe}], notes}]} 
  history: [],
  // body weight logs
  bodyweight: [] // {date, weight}
};

let state = loadState();

function loadState(){
  try{
    const raw = localStorage.getItem("fwt_state");
    if (!raw){
      const s = structuredClone(DEFAULT_STATE);
      // initialize with today's date placeholder weight? Leave empty, user enters.
      return s;
    }
    const parsed = JSON.parse(raw);
    // migrate if needed
    return Object.assign(structuredClone(DEFAULT_STATE), parsed);
  }catch(e){
    console.warn("State load failed, using defaults", e);
    return structuredClone(DEFAULT_STATE);
  }
}

function saveState(){
  localStorage.setItem("fwt_state", JSON.stringify(state));
}

function toast(msg, type="info"){
  const t = document.getElementById("toast");
  t.textContent = msg;
  t.className = "toast show";
  setTimeout(()=> t.className = "toast", 2200);
}

// ---------- UI scaffolding ----------
const view = document.getElementById("view");
const weekSel = document.getElementById("weekSelect");
const daySel = document.getElementById("daySelect");
const todayBtn = document.getElementById("todayBtn");

function buildWeekAndDaySelectors(){
  weekSel.innerHTML = "";
  for(let w=1; w<=PROGRAM.weeks; w++){
    const opt = document.createElement("option");
    opt.value = w;
    opt.textContent = `Week ${w}`;
    if (w === state.week) opt.selected = true;
    weekSel.appendChild(opt);
  }
  daySel.innerHTML = "";
  for(const d of PROGRAM.days){
    const opt = document.createElement("option");
    opt.value = d.key;
    opt.textContent = d.name;
    if (d.key === state.currentDayKey) opt.selected = true;
    daySel.appendChild(opt);
  }
}

weekSel.addEventListener("change", (e)=>{
  state.week = parseInt(e.target.value,10);
  saveState();
  render(currentTab);
});
daySel.addEventListener("change", (e)=>{
  state.currentDayKey = e.target.value;
  saveState();
  render(currentTab);
});
todayBtn.addEventListener("click", ()=>{
  switchTab("today");
});

// Tabs
let currentTab = "today";
const tabbar = document.querySelector(".tabbar");
tabbar.addEventListener("click", (e)=>{
  if (e.target.tagName === "BUTTON"){
    const tab = e.target.getAttribute("data-tab");
    switchTab(tab);
  }
});
function switchTab(tab){
  currentTab = tab;
  for(const b of tabbar.querySelectorAll("button")){
    b.classList.toggle("active", b.getAttribute("data-tab")===tab);
  }
  render(tab);
}

// ---------- Helpers ----------

function getDayDef(key){
  return PROGRAM.days.find(d => d.key === key) || PROGRAM.days[0];
}

function getHistoryForExercise(name){
  // return array of {date, week, dayKey, setSummary}
  const out = [];
  for (const h of state.history){
    const item = h.items.find(i => i.name === name);
    if (item){
      const top = item.sets && item.sets.length ? item.sets[item.sets.length-1] : null;
      out.push({
        date: h.date,
        week: h.week,
        dayKey: h.dayKey,
        topSet: top
      });
    }
  }
  // sort newest first
  out.sort((a,b)=> new Date(b.date) - new Date(a.date));
  return out;
}

function suggestWeight(exName, baseIncrement){
  const hist = getHistoryForExercise(exName);
  if (!hist.length){
    return null;
  }
  // Look at the most recent session for this exercise
  const last = hist[0];
  const set = last.topSet;
  if (!set || set.weight == null || set.reps == null) return null;

  // If last reps were at upper bound for that exercise (best guess), suggest increment
  // We need to find the exercise def for target reps
  let upper = 10;
  for (const d of PROGRAM.days){
    const found = d.exercises?.find(e=> e.name === exName);
    if (found){
      upper = found.reps ? found.reps[1] : upper;
      break;
    }
  }
  const inc = baseIncrement ?? 5;
  const suggested = (set.reps >= upper) ? (Number(set.weight)+inc) : Number(set.weight);
  return suggested;
}

function weekMultiplier(week){
  // Week 7 deload ~70% sets; otherwise 100%
  if (week === 7) return 0.7;
  return 1.0;
}

function fmtDate(d){
  const dt = new Date(d);
  return dt.toLocaleDateString();
}

function todayISO(){
  const d = new Date();
  d.setHours(0,0,0,0);
  return d.toISOString();
}

// ---------- Renderers ----------
function render(tab){
  buildWeekAndDaySelectors();
  view.innerHTML = "";
  if (tab === "today") return renderToday();
  if (tab === "plan") return renderPlan();
  if (tab === "history") return renderHistory();
  if (tab === "bodyweight") return renderBodyweight();
  if (tab === "settings") return renderSettings();
  if (tab === "export") return renderExport();
}

function renderToday(){
  const day = getDayDef(state.currentDayKey);

  const card = document.createElement("div");
  card.className = "card";
  const weekNote = PROGRAM.notesByWeek[state.week] || "";
  card.innerHTML = `
    <div class="row" style="justify-content:space-between">
      <div>
        <h3>${day.name}</h3>
        <div class="help">${weekNote}</div>
      </div>
      <div class="row timer">
        <span class="big" id="timerDisplay">00:00</span>
        <button class="secondary" id="timerStart">Start</button>
        <button id="timerStop">Stop</button>
        <button class="ghost" id="timerReset">Reset</button>
      </div>
    </div>
    <hr class="sep">
    <div id="exerciseList"></div>
    <div class="row-controls">
      <button class="primary" id="fillSuggest">Fill Suggestions</button>
      <button class="success" id="completeBtn">Complete Workout</button>
      <button class="warn" id="addExerciseBtn">+ Add Exercise</button>
    </div>
  `;
  view.appendChild(card);

  const exWrap = card.querySelector("#exerciseList");

  // Build exercise rows
  const mult = weekMultiplier(state.week);
  const exList = (day.exercises || []).map(e=>{
    const sets = Math.max(1, Math.round((e.sets || 3) * mult));
    return {...e, sets};
  });

  for (const ex of exList){
    const exCard = document.createElement("div");
    exCard.className = "card";
    exCard.innerHTML = `
      <div class="row" style="justify-content:space-between">
        <div class="row" style="gap:8px">
          <span class="badge">${ex.rpe || ""}</span>
          <h3>${ex.name}</h3>
        </div>
        <div class="kicker">${ex.reps ? `${ex.reps[0]}–${ex.reps[1]} reps` : (ex.note || "")}</div>
      </div>
      <div class="grid" style="gap:8px">
        ${buildSetRows(ex.sets, ex)}
      </div>
    `;
    exWrap.appendChild(exCard);
  }

  function buildSetRows(n, ex){
    let rows = "";
    for (let i=1; i<=n; i++){
      rows += `
        <div class="set-row" data-ex="${ex.name}" data-idx="${i}">
          <div class="set-idx">#${i}</div>
          <div>
            <label>Weight (${state.settings.units})</label>
            <input type="number" step="0.5" inputmode="decimal" class="w-input" placeholder="e.g., 135">
          </div>
          <div>
            <label>Reps</label>
            <input type="number" step="1" inputmode="numeric" class="r-input" placeholder="${ex.reps ? ex.reps[0] : 10}">
          </div>
          <div>
            <label>RPE</label>
            <input type="number" step="0.5" inputmode="decimal" class="e-input" placeholder="7.5">
          </div>
          <div>
            <label>Notes</label>
            <input type="text" class="n-input" placeholder="form, tempo, etc">
          </div>
          <div>
            <input aria-label="Set complete" type="checkbox" class="c-input">
          </div>
        </div>
      `;
    }
    return rows;
  }

  // Timer logic
  let timer=null, elapsed=0;
  const disp = card.querySelector("#timerDisplay");
  const startBtn = card.querySelector("#timerStart");
  const stopBtn = card.querySelector("#timerStop");
  const resetBtn = card.querySelector("#timerReset");
  function fmt(t){
    const m = Math.floor(t/60).toString().padStart(2,"0");
    const s = Math.floor(t%60).toString().padStart(2,"0");
    return `${m}:${s}`;
  }
  function tick(){
    elapsed += 1;
    disp.textContent = fmt(elapsed);
  }
  startBtn.addEventListener("click", ()=>{
    if (timer) return;
    timer = setInterval(tick, 1000);
  });
  stopBtn.addEventListener("click", ()=>{
    if (timer){ clearInterval(timer); timer=null; }
  });
  resetBtn.addEventListener("click", ()=>{
    elapsed = 0; disp.textContent = "00:00";
  });

  // Fill suggestions
  card.querySelector("#fillSuggest").addEventListener("click", ()=>{
    const rows = card.querySelectorAll(".set-row");
    rows.forEach(row=>{
      const exName = row.getAttribute("data-ex");
      const idx = parseInt(row.getAttribute("data-idx"),10);
      // only suggest for first set; subsequent sets mirror
      if (idx === 1){
        // find increment from def
        let inc = 5;
        for (const d of PROGRAM.days){
          const f = d.exercises?.find(e=> e.name === exName);
          if (f && f.increment != null){ inc = f.increment; break; }
        }
        const suggestion = suggestWeight(exName, inc);
        if (suggestion != null){
          row.querySelector(".w-input").value = suggestion;
        }
      }else{
        // copy from previous set's weight if present
        const prev = row.parentElement.querySelector(`.set-row[data-ex="${exName}"][data-idx="${idx-1}"] .w-input`);
        if (prev && prev.value) row.querySelector(".w-input").value = prev.value;
      }
      // default reps midpoint
      const repInput = row.querySelector(".r-input");
      const exDef = PROGRAM.days.flatMap(d=> d.exercises || []).find(e=> e.name === exName);
      if (exDef && exDef.reps){
        repInput.value = Math.round((exDef.reps[0]+exDef.reps[1])/2);
      }
      // default RPE
      row.querySelector(".e-input").value = 8;
    });
    toast("Suggestions filled");
  });

  // Add custom exercise
  card.querySelector("#addExerciseBtn").addEventListener("click", ()=>{
    const name = prompt("Exercise name:");
    if (!name) return;
    const sets = parseInt(prompt("How many sets?", "3"),10) || 3;
    const reps = prompt("Rep range (e.g., 8-12)", "8-12") || "8-12";
    const [minR,maxR] = reps.split("-").map(x=> parseInt(x,10)||10);
    const exCard = document.createElement("div");
    exCard.className = "card";
    exCard.innerHTML = `
      <div class="row" style="justify-content:space-between">
        <div class="row" style="gap:8px">
          <span class="badge">custom</span>
          <h3>${name}</h3>
        </div>
        <div class="kicker">${minR}–${maxR} reps</div>
      </div>
      <div class="grid" style="gap:8px">
        ${(()=>{
          let rows = "";
          for(let i=1;i<=sets;i++){
            rows += `
            <div class="set-row" data-ex="${name}" data-idx="${i}">
              <div class="set-idx">#${i}</div>
              <div><label>Weight (${state.settings.units})</label><input type="number" step="0.5" class="w-input"></div>
              <div><label>Reps</label><input type="number" step="1" class="r-input" value="${Math.round((minR+maxR)/2)}"></div>
              <div><label>RPE</label><input type="number" step="0.5" class="e-input" value="8"></div>
              <div><label>Notes</label><input type="text" class="n-input" placeholder="..."></div>
              <div><input type="checkbox" class="c-input"></div>
            </div>`;
          }
          return rows;
        })()}
      </div>
    `;
    exWrap.appendChild(exCard);
  });

  // Complete workout -> collect data
  card.querySelector("#completeBtn").addEventListener("click", ()=>{
    const items = [];
    const exCards = exWrap.querySelectorAll(".card");
    exCards.forEach(c=>{
      const title = c.querySelector("h3")?.textContent?.trim();
      if (!title) return;
      const sets = [];
      c.querySelectorAll(".set-row").forEach(r=>{
        const w = r.querySelector(".w-input")?.value;
        const reps = r.querySelector(".r-input")?.value;
        const rpe = r.querySelector(".e-input")?.value;
        const note = r.querySelector(".n-input")?.value;
        const done = r.querySelector(".c-input")?.checked;
        if (w || reps || rpe || note || done){
          sets.push({weight: w?Number(w):null, reps: reps?Number(reps):null, rpe: rpe?Number(rpe):null, note, done: !!done});
        }
      });
      if (sets.length){
        items.push({name: title, sets});
      }
    });

    if (!items.length){
      toast("Nothing logged yet");
      return;
    }
    const entry = {
      date: new Date().toISOString(),
      week: state.week,
      dayKey: day.key,
      items
    };
    state.history.push(entry);
    saveState();
    toast("Workout saved ✅");
    switchTab("history");
  });
}

function renderPlan(){
  const wrap = document.createElement("div");
  wrap.className = "grid";
  for (const d of PROGRAM.days){
    const card = document.createElement("div");
    card.className = "card";
    card.innerHTML = `
      <div class="row" style="justify-content:space-between">
        <h3>${d.name}</h3>
        <span class="badge">${d.type}</span>
      </div>
      <div class="help">Target reps shown; sets deload ~30% in Week 7.</div>
      <table class="table" style="margin-top:8px">
        <thead><tr><th>Exercise</th><th>Sets</th><th>Reps</th><th>RPE</th></tr></thead>
        <tbody>
          ${(d.exercises||[]).map(e=> `<tr><td>${e.name}</td><td>${e.sets||""}</td><td>${e.reps?`${e.reps[0]}–${e.reps[1]}`:""}</td><td>${e.rpe||""}</td></tr>`).join("")}
        </tbody>
      </table>
    `;
    wrap.appendChild(card);
  }
  view.appendChild(wrap);
}

function renderHistory(){
  const card = document.createElement("div");
  card.className = "card";
  card.innerHTML = `
    <div class="row" style="justify-content:space-between">
      <h3>History</h3>
      <div class="row">
        <input id="filterInput" placeholder="Filter by exercise or day..." />
        <button class="ghost" id="clearHistory">Clear All</button>
      </div>
    </div>
    <table class="table" style="margin-top:8px">
      <thead><tr><th>Date</th><th>Week</th><th>Day</th><th>Summary</th></tr></thead>
      <tbody id="histBody"></tbody>
    </table>
  `;
  view.appendChild(card);

  const tbody = card.querySelector("#histBody");
  function renderRows(){
    tbody.innerHTML = "";
    const q = card.querySelector("#filterInput").value.toLowerCase().trim();
    const hist = [...state.history].sort((a,b)=> new Date(b.date)-new Date(a.date));
    for (const h of hist){
      const dd = getDayDef(h.dayKey);
      const summary = h.items.map(i=> {
        const top = i.sets?.filter(s=> s && (s.weight!=null || s.reps!=null));
        const last = top && top[top.length-1];
        const txt = last && last.weight!=null && last.reps!=null ? `${i.name}: ${last.weight}${state.settings.units} × ${last.reps}` : i.name;
        return txt;
      }).join(" • ");
      const line = `${fmtDate(h.date)} Week ${h.week} ${dd?.name} ${summary}`.toLowerCase();
      if (q && !line.includes(q)) continue;
      const tr = document.createElement("tr");
      tr.innerHTML = `<td>${fmtDate(h.date)}</td><td>${h.week}</td><td>${dd?.name||h.dayKey}</td><td>${summary}</td>`;
      tbody.appendChild(tr);
    }
  }
  renderRows();
  card.querySelector("#filterInput").addEventListener("input", renderRows);
  card.querySelector("#clearHistory").addEventListener("click", ()=>{
    if (!confirm("Delete all history? This cannot be undone.")) return;
    state.history = [];
    saveState();
    renderRows();
    toast("History cleared");
  });
}

function renderBodyweight(){
  const card = document.createElement("div");
  card.className = "card";
  card.innerHTML = `
    <h3>Bodyweight</h3>
    <div class="row" style="gap:12px">
      <input id="bwInput" type="number" step="0.1" placeholder="Today's weight">
      <button id="bwAdd" class="primary">Add</button>
      <div class="help">Goal: ${state.settings.goalWeight}${state.settings.units}</div>
    </div>
    <canvas id="bwChart" width="820" height="200" style="width:100%; margin-top:10px; background:#0b1120; border:1px solid var(--border); border-radius:10px"></canvas>
    <table class="table" style="margin-top:8px">
      <thead><tr><th>Date</th><th>Weight</th></tr></thead>
      <tbody id="bwBody"></tbody>
    </table>
  `;
  view.appendChild(card);

  card.querySelector("#bwAdd").addEventListener("click", ()=>{
    const v = card.querySelector("#bwInput").value;
    if (!v) return;
    state.bodyweight.push({date: new Date().toISOString(), weight: Number(v)});
    saveState();
    render("bodyweight");
    toast("Weight added");
  });

  const tbody = card.querySelector("#bwBody");
  const rows = [...state.bodyweight].sort((a,b)=> new Date(b.date)-new Date(a.date));
  for (const r of rows){
    const tr = document.createElement("tr");
    tr.innerHTML = `<td>${fmtDate(r.date)}</td><td>${r.weight}${state.settings.units}</td>`;
    tbody.appendChild(tr);
  }

  // draw simple line chart
  const c = card.querySelector("#bwChart");
  const ctx = c.getContext("2d");
  ctx.clearRect(0,0,c.width,c.height);
  if (state.bodyweight.length){
    const data = [...state.bodyweight].sort((a,b)=> new Date(a.date)-new Date(b.date));
    const xs = data.map((d,i)=> i);
    const ys = data.map(d=> d.weight);
    const minY = Math.min(...ys)-2, maxY = Math.max(...ys)+2;
    function mapX(x){ return 30 + (x / (xs.length-1 || 1))*(c.width-60); }
    function mapY(y){ return c.height - 20 - ((y - minY)/(maxY - minY || 1))*(c.height-60); }
    // axes
    ctx.strokeStyle = "#1e2635"; ctx.lineWidth=1;
    ctx.beginPath(); ctx.moveTo(30,10); ctx.lineTo(30,c.height-20); ctx.lineTo(c.width-10,c.height-20); ctx.stroke();
    // line
    ctx.strokeStyle = "#0a7cff"; ctx.lineWidth=2;
    ctx.beginPath();
    for (let i=0;i<xs.length;i++){
      const X = mapX(xs[i]), Y = mapY(ys[i]);
      if (i===0) ctx.moveTo(X,Y); else ctx.lineTo(X,Y);
    }
    ctx.stroke();
    // goal line
    ctx.strokeStyle = "#16a34a"; ctx.setLineDash([4,4]);
    const gy = mapY(state.settings.goalWeight);
    ctx.beginPath(); ctx.moveTo(30, gy); ctx.lineTo(c.width-10, gy); ctx.stroke();
    ctx.setLineDash([]);
  }else{
    ctx.fillStyle = "#7b8794";
    ctx.fillText("Log weights to see your trend.", 20, 20);
  }
}

function renderSettings(){
  const s = state.settings;
  const card = document.createElement("div");
  card.className = "card";
  card.innerHTML = `
    <h3>Settings</h3>
    <div class="grid cols-2">
      <div class="card">
        <div class="grid cols-2">
          <label>Units</label>
          <select id="unitsSel">
            <option value="lb" ${s.units==="lb"?"selected":""}>Pounds (lb)</option>
            <option value="kg" ${s.units==="kg"?"selected":""}>Kilograms (kg)</option>
          </select>
          <label>Goal Weight</label>
          <input id="goalInput" type="number" step="0.1" value="${s.goalWeight}">
          <label>Rest Timer (sec)</label>
          <input id="restInput" type="number" step="1" value="${s.restTimerSec}">
          <label>Use Suggestions</label>
          <select id="suggSel">
            <option value="yes" ${s.useSuggestions?"selected":""}>Yes</option>
            <option value="no" ${!s.useSuggestions?"selected":""}>No</option>
          </select>
        </div>
        <div class="row-controls">
          <button class="primary" id="saveBtn">Save</button>
        </div>
      </div>
      <div class="card">
        <h3>Nutrition Targets</h3>
        <div class="help small">Optional. Set daily calorie & protein goals.</div>
        <div class="grid cols-2">
          <label>Calories</label>
          <input id="calInput" type="number" step="10" value="${s.calorieTarget ?? ""}" placeholder="e.g., 2340">
          <label>Protein (${s.units==="lb"?"g/day":"g/day"})</label>
          <input id="proInput" type="number" step="1" value="${s.proteinTarget ?? ""}" placeholder="e.g., 170">
        </div>
        <div class="row-controls">
          <button class="secondary" id="quickCalc">Estimate from bodyweight</button>
        </div>
      </div>
    </div>
  `;
  view.appendChild(card);

  card.querySelector("#quickCalc").addEventListener("click", ()=>{
    // If we have recent weight, use it; else prompt
    const last = [...state.bodyweight].sort((a,b)=> new Date(b.date)-new Date(a.date))[0];
    let w = last?.weight;
    if (!w){
      const v = prompt("Enter current bodyweight for estimate:", "195");
      if (!v) return;
      w = Number(v);
    }
    const cals = Math.round(w * 12);
    const protein = Math.round(w * 0.9);
    card.querySelector("#calInput").value = cals;
    card.querySelector("#proInput").value = protein;
    toast(`Calories ~${cals}, protein ~${protein} g/day`);
  });

  card.querySelector("#saveBtn").addEventListener("click", ()=>{
    state.settings.units = card.querySelector("#unitsSel").value;
    state.settings.goalWeight = Number(card.querySelector("#goalInput").value || state.settings.goalWeight);
    state.settings.restTimerSec = Number(card.querySelector("#restInput").value || 90);
    state.settings.useSuggestions = card.querySelector("#suggSel").value === "yes";
    const cal = card.querySelector("#calInput").value;
    const pro = card.querySelector("#proInput").value;
    state.settings.calorieTarget = cal ? Number(cal) : null;
    state.settings.proteinTarget = pro ? Number(pro) : null;
    saveState();
    toast("Settings saved");
  });
}

function renderExport(){
  const card = document.createElement("div");
  card.className = "card";
  const blob = new Blob([JSON.stringify(state, null, 2)], {type:"application/json"});
  const url = URL.createObjectURL(blob);
  card.innerHTML = `
    <h3>Backup / Import</h3>
    <div class="grid cols-2">
      <div class="card">
        <p class="help">Export your data as a .json backup you can save or move to another device.</p>
        <a class="primary" download="fwt_backup_${new Date().toISOString().replace(/[:.]/g,'-')}.json" href="${url}" style="display:inline-block; padding:10px 12px; text-decoration:none; color:white; border-radius:10px">Download Backup</a>
      </div>
      <div class="card">
        <p class="help">Import a previously saved backup file (will overwrite current data).</p>
        <input id="fileInput" type="file" accept=".json,application/json">
      </div>
    </div>
  `;
  view.appendChild(card);
  card.querySelector("#fileInput").addEventListener("change", (e)=>{
    const f = e.target.files?.[0];
    if (!f) return;
    const reader = new FileReader();
    reader.onload = ()=>{
      try{
        const data = JSON.parse(reader.result);
        state = Object.assign({}, DEFAULT_STATE, data);
        saveState();
        toast("Imported backup ✅");
        switchTab("today");
      }catch(err){
        toast("Import failed");
      }
    };
    reader.readAsText(f);
  });
}

// boot
buildWeekAndDaySelectors();
switchTab("today");
