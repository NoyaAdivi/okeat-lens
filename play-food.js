/* Two small playful cards for Okeat Lens: "what are we eating?" (a spinning reel of dishes) and today's water.
   Loaded after app.js and uses its data and helpers (all, labels, nm, fmt, choose, toast...). Saved only in the browser. */
(() => {
  const goalBox = document.getElementById("goal");
  if (!goalBox) return;
  const L = (he, en) => (document.documentElement.lang === "en" ? en : he);
  const calm = () => reduced || document.documentElement.classList.contains("nk-still");
  const icon = (d) => (d.groups || []).map((g) => GROUP_ICON[g]).filter(Boolean)[0] || "🍽️";
  let filter = "all", won = null, spinning = false;

  const reel = document.createElement("section");
  reel.className = "card reel-card"; reel.id = "reel";
  const water = document.createElement("section");
  water.className = "card water-card"; water.id = "water";
  goalBox.before(reel, water);

  /* ---------- the reel ---------- */
  const pool = () => all.filter(PICK_FILTERS[filter]);
  const row = (d) => `<div class="rl"><i aria-hidden="true">${icon(d)}</i><b></b></div>`;
  function fill(list) {
    const strip = reel.querySelector(".rl-strip");
    strip.innerHTML = list.map(row).join("");
    strip.querySelectorAll("b").forEach((b, i) => (b.textContent = nm(list[i])));
    return strip;
  }
  const rnd = (a) => a[Math.floor(Math.random() * a.length)];
  function drawReel() {
    reel.innerHTML = `<h2>🎰 ${L("מה אוכלים היום?", "What are we eating today?")}</h2>
      <p class="rl-sub">${L("לא מצליחים להחליט? בוחרים סוג, מושכים, והגלגל מחליט.", "Can't decide? Pick a kind, pull, and let the reel choose.")}</p>
      <div class="rl-chips" role="group" aria-label="${L("סוג המנה", "Kind of dish")}">${Object.keys(PICK_FILTERS).map((k) => `<button type="button" data-rf="${k}" aria-pressed="${k === filter}">${t("pf_" + k)}</button>`).join("")}</div>
      <div class="rl-row"><div class="rl-win" aria-hidden="true"><div class="rl-strip"></div></div><button type="button" class="rl-pull" data-pull aria-label="${L("סיבוב הגלגל", "Spin the reel")}"><span></span></button></div>
      <div class="rl-out" role="status"></div>`;
    if (all.length) { const p = pool(); fill([rnd(p), won || rnd(p), rnd(p)]); }
    if (won) showWon();
  }
  function showWon() {
    const n = won.nutrition, o = reel.querySelector(".rl-out");
    o.innerHTML = `<p><b></b> <span>${fmt(n.kcal)} ${t("kcal")} · ${t("protein")} ${fmt(n.protein)} ${t("gram")}</span></p>
      <div><button type="button" class="btn primary" data-rl="see">${L("🔎 לכל הפרטים", "🔎 Full details")}</button><button type="button" class="btn soft" data-rl="add">${L("➕ לארוחה שלי", "➕ To my meal")}</button><button type="button" class="btn mint" data-pull>${L("🔁 עוד סיבוב", "🔁 Again")}</button></div>`;
    o.querySelector("b").textContent = nm(won);
  }
  function pull() {
    if (spinning || !all.length) return;
    const p = pool().filter((d) => d !== won);
    if (!p.length) return;
    const old = won; won = rnd(p); spinning = true;
    reel.querySelector(".rl-out").innerHTML = "";
    const N = 26, list = Array.from({ length: N }, () => rnd(p));
    if (old) list[1] = old;
    list[N - 2] = won;
    const strip = fill(list), h = strip.firstElementChild.offsetHeight, end = () => { spinning = false; reel.classList.remove("go"); showWon(); if (!calm()) { reel.classList.add("hit"); setTimeout(() => reel.classList.remove("hit"), 900); confetti(24); } };
    if (calm()) { strip.style.transform = `translateY(${-(N - 3) * h}px)`; end(); return; }
    reel.classList.add("go");
    strip.animate([{ transform: "translateY(0)" }, { transform: `translateY(${-(N - 3) * h - h * 0.18}px)`, offset: 0.93 }, { transform: `translateY(${-(N - 3) * h}px)` }], { duration: 2600, easing: "cubic-bezier(.12,.75,.2,1)", fill: "forwards" }).onfinish = end;
  }
  reel.addEventListener("click", (e) => {
    const f = e.target.closest("[data-rf]");
    if (f) { if (spinning) return; filter = f.dataset.rf; won = null; drawReel(); reel.querySelector(`[data-rf="${filter}"]`).focus({ preventScroll: true }); return; }
    if (e.target.closest("[data-pull]")) return pull();
    const a = e.target.closest("[data-rl]")?.dataset.rl;
    if (!a || !won) return;
    if (a === "see") { choose(won.key); setTimeout(() => document.getElementById("result").scrollIntoView({ behavior: calm() ? "auto" : "smooth", block: "start" }), 80); return; }
    const ex = meal.find((m) => m.key === won.key);
    if (ex) ex.p += 1; else meal.push({ key: won.key, p: 1 });
    renderMeal(); toast(t("added"));
  });

  /* ---------- water ---------- */
  const N = 8, today = () => store.get("water", {}).d === dayKey() ? Math.min(N, store.get("water", {}).n || 0) : 0;
  function drawWater(pop = -1) {
    const n = today();
    water.innerHTML = `<div class="wt-h"><h2>💧 ${L("שתיתי היום", "Water today")}</h2><b>${L(`${n} כוסות`, `${n} glasses`)}</b></div>
      <div class="wt-g">${Array.from({ length: N }, (_, i) => `<button type="button" data-w="${i + 1}" aria-pressed="${i < n}" aria-label="${L("כוס", "Glass")} ${i + 1}" class="${i === pop ? "pour" : ""}"><span><i></i></span></button>`).join("")}</div>
      <p role="status">${[L("לוחצים על כוס כדי למלא אותה", "Tap a glass to fill it"), L("התחלה מעולה 💙", "Great start 💙"), L("באמצע הדרך 🌊", "Half way there 🌊"), L("כל הכוסות מלאות 🐳", "All the glasses are full 🐳")][n === N ? 3 : n >= N / 2 ? 2 : n ? 1 : 0]}</p>`;
  }
  water.addEventListener("click", (e) => {
    const b = e.target.closest("[data-w]");
    if (!b) return;
    const w = +b.dataset.w, n = today(), next = w === n ? n - 1 : w;
    store.set("water", { d: dayKey(), n: next });
    drawWater(next > n ? next - 1 : -1);
    water.querySelector(`[data-w="${w}"]`).focus({ preventScroll: true });
    if (next === N && n < N) confetti(40);
  });

  const draw = () => { if (!spinning) drawReel(); drawWater(); };
  draw();
  const wait = setInterval(() => { if (all.length) { clearInterval(wait); drawReel(); } }, 200);
  setTimeout(() => clearInterval(wait), 20000);
  new MutationObserver(draw).observe(document.documentElement, { attributes: true, attributeFilter: ["lang"] });
})();
