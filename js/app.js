/* BUNGO website v2: shop, product pages, cart and learn pages (hash routes). */
const CHECKOUT_URL = "";           // payment gateway link, when ready
const SHIPPING = {west: 0, east: 0};
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s).replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;","\"":"&quot;","'":"&#39;"}[c]));
const t = (bm, en) => `<span class="bm">${bm}</span><span class="en">${en}</span>`;
const M = x => "RM" + (Math.round(x * 100) % 100 ? x.toFixed(2) : Math.round(x));
const store = {get(k, d) { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch (e) { return d; } }, set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }};
let lang = store.get("bungo2-lang", "bm");
const L = (bm, en) => lang === "bm" ? bm : en;

const DESC = {
 melur: ["Lembut dan bersih. Untuk bilik tidur dan ruang solat.", "Soft and clean. For bedrooms and prayer corners."],
 kenanga: ["Manis dan menenangkan. Untuk ruang keluarga waktu petang.", "Sweet and calming. For family rooms at dusk."],
 cempaka: ["Hangat dan mewah. Untuk ruang tamu menyambut tetamu.", "Warm and rich. For welcoming guests."],
 tanjung: ["Seperti halaman rumah kampung pada waktu senja.", "Like a village garden at dusk."],
 mawar: ["Lembut dan ceria. Untuk bilik tetamu dan bilik pengantin.", "Gentle and uplifting. For guest rooms and bridal suites."]
};
const LIVE = {melur: true, kenanga: true, mawar: true, cempaka: false, tanjung: false};
const REED_IMG = {melur: ["img/hero-melur.jpg"], kenanga: ["img/corner-duo.jpg"], cempaka: ["img/corner-duo.jpg"], tanjung: ["img/collection.jpg"], mawar: ["img/inbox-mawar.jpg"]};
const CODE = {melur: "MLR", kenanga: "KNG", cempaka: "CPK", tanjung: "TJG", mawar: "MWR"};
const FLW = Object.fromEntries(FL.map(f => [f.k, f]));
const PATI1 = 29.90, SET = 129, SAVE = PATI1 * 5 - SET, SAVEP = Math.round(SAVE / (PATI1 * 5) * 100);

const P = [];
FL.forEach(f => P.push({id: "reed-" + f.k, type: "reed", k: f.k, bm: f.bm + " · Penyebar Wangian", en: f.en + " · Reed Diffuser", size: "150 ml", price: 139, live: LIVE[f.k],
  img: [...REED_IMG[f.k], "img/box-" + f.k + ".jpg", PH[f.k][0]], card: REED_IMG[f.k][0], sku: "BG-R150-" + CODE[f.k], rank: {melur: 2, mawar: 3, kenanga: 5, cempaka: 9, tanjung: 10}[f.k]}));
FL.forEach(f => P.push({id: "pati-" + f.k, type: "pati", k: f.k, bm: "Pati Wangian " + f.bm, en: f.en + " Aroma Concentrate", size: "10 ml", price: PATI1, live: true,
  img: ["img/pati-" + f.k + ".jpg", "img/plabel-" + f.k + ".jpg", PH[f.k][0]], card: "img/pati-" + f.k + ".jpg", sku: "BG-P10-" + CODE[f.k], rank: {melur: 4, mawar: 6, kenanga: 7, cempaka: 8, tanjung: 11}[f.k]}));
P.push({id: "pati-set", type: "set", k: "melur", bm: "Set Pati Wangian 5 Bunga", en: "5-Flower Aroma Concentrate Set", size: "5 × 10 ml", price: SET, was: PATI1 * 5, live: true,
  img: ["img/pati-open.jpg", "img/pati-line.jpg", "img/pati-box.jpg"], card: "img/pati-open.jpg", sku: "BG-P10-SET5", rank: 1});
const PID = Object.fromEntries(P.map(p => [p.id, p]));
const name = p => t(esc(p.bm), esc(p.en));

/* ---------- cart ---------- */
let cart = store.get("bungo2-cart", {});
let give = store.get("bungo2-give", {cat: "tahfiz", body: INFAK.tahfiz[0][0]});
const saveCart = () => { store.set("bungo2-cart", cart); badge(); };
const lines = () => Object.entries(cart).filter(([id, n]) => PID[id] && n > 0).map(([id, n]) => ({p: PID[id], n}));
const subtotal = () => lines().reduce((a, l) => a + l.p.price * l.n, 0);
function badge() { const n = lines().reduce((a, l) => a + l.n, 0), b = $("#ccount"); b.textContent = n; b.hidden = !n; }
function add(id, n = 1) {
 const p = PID[id]; if (!p || !p.live) return;
 cart[id] = (cart[id] || 0) + n; saveCart();
 $("#tmsg").textContent = L(`${p.bm} ditambah ke troli`, `${p.en} added to cart`);
 const to = $("#toast"); to.classList.add("on"); clearTimeout(add.h); add.h = setTimeout(() => to.classList.remove("on"), 2600);
 if (location.hash.startsWith("#/troli")) render();
}

/* ---------- shared pieces ---------- */
const ICART = `<svg viewBox="0 0 24 24"><path d="M3 4h2l2.4 11h11l2-8H6.2"/><circle cx="9" cy="19.5" r="1.4"/><circle cx="17" cy="19.5" r="1.4"/></svg>`;
function card(p) {
 const contain = p.card.includes("/box-");
 const tag = !p.live ? `<span class="tag soon">${t("Akan datang", "Coming soon")}</span>` : p.type === "set" ? `<span class="tag save">${t("Jimat " + SAVEP + "%", "Save " + SAVEP + "%")}</span>` : p.rank <= 4 ? `<span class="tag">${t("Paling laris", "Best seller")}</span>` : "";
 return `<article class="card">
  <a class="ph" href="#/produk/${p.id}" style="background:${FLW[p.k].c}">${tag}<img src="${p.card}" alt="${esc(L(p.bm, p.en))}" loading="lazy"${contain ? ' class="contain"' : ""}><span class="price-tag">${M(p.price)}${p.was ? `<s>${M(p.was)}</s>` : ""}</span></a>
  <div class="bd"><h3><a href="#/produk/${p.id}">${name(p)}</a></h3><p class="sub">${p.size} · ${t(FLW[p.k].mbm, FLW[p.k].men)}</p>
   <div class="row"><span class="p">${M(p.price)}${p.was ? `<s>${M(p.was)}</s>` : ""}</span><button class="add" type="button" data-add="${p.id}"${p.live ? "" : " disabled"}>${ICART}${p.live ? t("Tambah", "Add") : t("Akan datang", "Soon")}</button></div></div>
 </article>`;
}
const byRank = (a, b) => a.rank - b.rank;

/* ---------- pages ---------- */
const pages = {};
pages.home = () => `
<section class="hero"><img src="img/collection.jpg" alt="Koleksi BUNGO lima bunga">
 <div class="wrap"><div class="in">
  <span class="pill">${t("Lima bunga Nusantara", "Five flowers of the Malay world")}</span>
  <h1>${t("Wangian bunga, ketenangan jiwa", "The scent of flowers, a calm home")}</h1>
  <p>${t("Melur, Kenanga, Cempaka, Tanjung dan Mawar, dalam penyebar wangian reed 150 ml dan pati wangian 10 ml. 10% setiap jualan diinfakkan.", "Jasmine, ylang-ylang, champaca, bullet wood and rose, as 150 ml reed diffusers and 10 ml aroma concentrates. 10% of every sale is given.")}</p>
  <div class="cta"><a class="btn" href="#/kedai">${t("Beli sekarang", "Shop now")}</a><a class="btn ghost" href="#/belajar/bunga">${t("Kenali bunga", "Meet the flowers")}</a></div>
 </div></div></section>

<section class="band"><div class="wrap">
 <div class="intro" style="padding-top:0"><h2 style="font-size:clamp(32px,3.6vw,46px)">${t("Mula di mana anda selesa", "Start where you are")}</h2>
  <p>${t("Cuba satu bunga dahulu, pilih set lengkap yang paling jimat, atau hadiahkan penyebar wangian yang mewangikan bilik tanpa api dan elektrik.", "Try one flower first, choose the full set for the best value, or gift a reed diffuser that scents a room with no flame and no power.")}</p></div>
 <div class="start">
  <article class="sc"><div class="im"><img src="img/pati-mawar.jpg" alt="Pati Wangian Mawar"></div>
   <div class="tx"><small>${t("Tiada tekanan, pilih sahaja", "No pressure, just pick")}</small><h3>${t("Pilih bunga yang anda suka", "Pick the flower you love")}</h3>
    <p>${t("Sebotol pati wangian 10 ml dalam kotaknya sendiri. Titiskan 3–5 titis ke dalam diffuser atau humidifier.", "One 10 ml aroma concentrate in its own box. Add 3–5 drops to a diffuser or humidifier.")}</p>
    <ul class="ticks"><li>${t("Lima pilihan bunga", "Five flowers")}</li><li>${t("Larut dalam air", "Water-soluble")}</li><li>${t("Kotak sendiri", "Own box")}</li></ul></div>
   <div class="pr"><div><div class="v">${t("Dari", "From")}<br>RM29.90</div><div class="u">${t("sebotol", "a bottle")}</div></div><a class="btn ghost" href="#/kedai?c=pati">${t("Lihat pati wangian", "See concentrates")}</a></div></article>
  <article class="sc bestv"><div class="im"><img src="img/pati-open.jpg" alt="Set Pati Wangian 5 Bunga"></div>
   <div class="tx"><small>${t("Semua yang anda perlukan", "Everything you need")}</small><h3>${t("Set lengkap lima bunga", "The full five-flower set")}</h3>
    <p>${t("Melur, Kenanga, Cempaka, Tanjung dan Mawar dalam satu kotak hadiah. Tukar bunga ikut ruang dan waktu.", "Jasmine, ylang-ylang, champaca, bullet wood and rose in one gift box. Switch flowers by room and time of day.")}</p>
    <ul class="ticks"><li>${t("Jimat " + M(SAVE) + " (" + SAVEP + "%)", "Save " + M(SAVE) + " (" + SAVEP + "%)")}</li><li>${t("Lima bunga sekali", "All five at once")}</li><li>${t("Sedia dihadiahkan", "Ready to gift")}</li></ul></div>
   <div class="pr"><div><em>${t("Nilai terbaik", "Best value")}</em><div class="v">RM129</div><div class="u">${t("set 5 botol", "set of 5")}</div></div><a class="btn" href="#/produk/pati-set">${t("Lihat set", "See the set")}</a></div></article>
  <article class="sc mean"><div class="im"><img src="img/hero-melur.jpg" alt="Penyebar Wangian Melur"></div>
   <div class="tx"><small>${t("Cara paling tenang", "The calmest way")}</small><h3>${t("Penyebar wangian reed 150 ml", "150 ml reed diffuser")}</h3>
    <p>${t("Kaca jernih, bunga kering di dalam cecair dan enam batang reed. Mewangikan bilik perlahan-lahan, tanpa api dan elektrik.", "Clear glass, dried petals in the liquid and six reeds. Scents a room slowly, with no flame and no power.")}</p>
    <ul class="ticks"><li>${t("Tanpa api, tanpa elektrik", "No flame, no power")}</li><li>${t("RM13.90 diinfakkan", "RM13.90 given")}</li><li>${t("Kotak hadiah", "Gift box")}</li></ul></div>
   <div class="pr"><div><em>${t("Paling bermakna", "Most meaningful")}</em><div class="v">RM139</div><div class="u">${t("sebotol", "a bottle")}</div></div><a class="btn plum" href="#/kedai?c=reed">${t("Lihat reed diffuser", "See reed diffusers")}</a></div></article>
 </div></div></section>

<section class="band alt"><div class="wrap">
 <div class="sh"><div><h2>${t("Kedai ikut jenis", "Shop by type")}</h2></div></div>
 <div class="cats">
  <a class="cat" href="#/kedai?c=reed"><img src="img/hero-melur.jpg" alt="" loading="lazy"><b>${t("Penyebar Wangian Reed", "Reed Diffusers")}</b><span>150 ml · RM139</span></a>
  <a class="cat" href="#/kedai?c=pati"><img src="img/pati-kenanga.jpg" alt="" loading="lazy"><b>${t("Pati Wangian", "Aroma Concentrates")}</b><span>10 ml · RM29.90</span></a>
  <a class="cat" href="#/kedai?c=set"><img src="img/pati-line.jpg" alt="" loading="lazy"><b>${t("Set & Hadiah", "Sets & Gifts")}</b><span>5 × 10 ml · RM129</span></a>
  <a class="cat" href="#/belajar/bunga"><img src="${PH.mawar[0]}" alt="" loading="lazy"><b>${t("Kenali bunga", "Meet the flowers")}</b><span>${t("Kisah dan kajian", "Stories and studies")}</span></a>
 </div></div></section>

<section class="band"><div class="wrap">
 <div class="sh"><div><h2>${t("Paling laris", "Best sellers")}</h2><p>${t("Harga tertera pada setiap gambar.", "Prices shown on every picture.")}</p></div><a class="link" href="#/kedai">${t("Lihat semua", "See all")} →</a></div>
 <div class="rail">${P.filter(p => p.live).sort(byRank).slice(0, 8).map(card).join("")}</div>
</div></section>

${spinBlock()}

<section class="band"><div class="wrap">
 <div class="sh"><div><h2>${t("Lima bunga, lima suasana", "Five flowers, five moods")}</h2></div><a class="link" href="#/belajar/bunga">${t("Baca kisahnya", "Read their stories")} →</a></div>
 ${FL.slice(0, 3).map((f, i) => frow(f, i)).join("")}
</div></section>

<section class="band" style="padding-top:0"><div class="wrap">
 <div class="infak"><div><span class="pill" style="background:rgba(255,255,255,.15);color:#fff">${t("Infak 10%", "10% Giving")}</span>
  <h2 style="margin:14px 0">${t("Setiap botol, satu sumbangan", "Every bottle, a gift onward")}</h2>
  <p>${t("10% daripada harga jualan, bukan keuntungan, disalurkan ke sekolah tahfiz, wakaf negeri atau anak yatim. Anda sendiri memilih semasa membuat bayaran.", "10% of the sale price, not profit, goes to tahfiz schools, state waqf or orphans. You choose where at checkout.")}</p>
  <a class="btn" href="#/infak">${t("Cara infak berfungsi", "How giving works")}</a></div>
  <div class="n">10%</div></div>
</div></section>`;

function frow(f, i) {
 const reed = PID["reed-" + f.k], pati = PID["pati-" + f.k];
 return `<div class="frow${i % 2 ? " rev" : ""}"><div class="fimg" style="background:${f.c}"><img src="${PH[f.k][i % 2]}" alt="Bunga ${f.bm}" loading="lazy"></div>
  <div><h3>${f.bm} <span class="lat" style="font-size:.6em">${f.lat}</span></h3><p>${t(f.sbm, f.sen)}</p><p><b>${t(f.mbm, f.men)}.</b> ${t(DESC[f.k][0], DESC[f.k][1])}</p>
   <div class="cta" style="display:flex;gap:12px;flex-wrap:wrap"><a class="btn" href="#/produk/${pati.id}">${t("Beli Pati " + f.bm, "Buy " + f.en + " concentrate")}</a>${reed.live ? `<a class="btn ghost" href="#/produk/${reed.id}">Reed Diffuser ${f.bm}</a>` : ""}</div></div></div>`;
}

function spinBlock() {
 return `<section class="band alt"><div class="wrap spin">
 <div style="display:grid;gap:18px;align-content:start">
  <div class="seg" role="group" aria-label="${L("Pilih produk", "Choose product")}"><button type="button" data-m="reed" aria-pressed="true">Reed Diffuser 150 ml</button><button type="button" data-m="pati" aria-pressed="false">${t("Pati Wangian 10 ml", "Concentrate 10 ml")}</button></div>
  <h2 style="font-size:clamp(30px,3.4vw,44px)" id="sp-h">${t("Setiap botol, sebuah taman kecil", "Every bottle, a small garden")}</h2>
  <p id="sp-p" style="margin:0;color:var(--ink2);font-size:18px">${t("Kaca jernih 150 ml, bunga kering di dalam cecair, dan enam batang reed. Tanpa api, tanpa elektrik.", "Clear 150 ml glass, dried petals in the liquid and six reeds. No flame, no power.")}</p>
  <div class="dots" id="sp-dots">${FL.map((f, i) => `<button type="button" data-k="${f.k}" aria-pressed="${i === 0}"><i style="background:${COL[f.k].p === "#FFFFFF" ? "#F4F1EA" : COL[f.k].p}"></i>${f.bm}</button>`).join("")}</div>
  <p class="note">${t("Seret botol untuk memusingkannya. Paparan bertukar antara dua produk setiap 20 saat.", "Drag the bottle to turn it. The view switches between the two products every 20 seconds.")}</p>
  <div class="prog"><i id="sp-prog"></i></div>
  <a class="btn" id="sp-buy" href="#/produk/reed-melur" style="justify-self:start">${t("Lihat produk", "View product")}</a>
 </div>
 <div class="stage" id="stage"></div>
</div></section>`;
}
function mountSpin() {
 const box = $("#stage"); if (!box) return;
 let k = "melur", mode = "reed";
 const link = () => { const id = (mode === "reed" && LIVE[k] ? "reed-" : "pati-") + k; $("#sp-buy").href = "#/produk/" + id; };
 const txt = m => {
  $("#sp-h").innerHTML = m === "reed" ? t("Setiap botol, sebuah taman kecil", "Every bottle, a small garden") : t("Beberapa titis, seisi rumah wangi", "A few drops, a fragrant home");
  $("#sp-p").innerHTML = m === "reed" ? t("Kaca jernih 150 ml, bunga kering di dalam cecair, dan enam batang reed. Tanpa api, tanpa elektrik. RM139.", "Clear 150 ml glass, dried petals in the liquid and six reeds. No flame, no power. RM139.") : t("Pati wangian 10 ml dalam botol kaca ambar gelap dengan kolar emas. 3–5 titis ke dalam diffuser atau humidifier. RM29.90 sebotol, set 5 bunga RM129.", "10 ml aroma concentrate in dark amber glass with a gold collar. 3–5 drops in a diffuser or humidifier. RM29.90 a bottle, RM129 for the set of five.");
 };
 let v = null;
 try {
  v = BungoViewer(box, {flower: k, mode, period: 20, onMode: m => { mode = m; $$(".seg [data-m]").forEach(b => b.setAttribute("aria-pressed", b.dataset.m === m)); txt(m); link(); }, onTick: f => { const i = $("#sp-prog"); if (i) i.style.width = Math.min(100, f * 100) + "%"; }});
 } catch (e) { box.innerHTML = `<img class="fb" src="img/hero-melur.jpg" alt="Botol BUNGO Melur">`; }
 $$(".seg [data-m]").forEach(b => b.addEventListener("click", () => { if (v) v.mode(b.dataset.m); }));
 $("#sp-dots").addEventListener("click", e => { const b = e.target.closest("[data-k]"); if (!b) return; k = b.dataset.k; $$("#sp-dots [data-k]").forEach(x => x.setAttribute("aria-pressed", x === b)); if (v) v.flower(k); link(); });
}

pages.shop = (q) => {
 const c = q.get("c") || "all", s = q.get("s") || "rank";
 const HERO = {all: ["img/collection.jpg", t("Kedai", "Shop"), t("Wangian lima bunga untuk setiap ruang", "Five flowers for every room"), t("Penyebar wangian reed 150 ml, pati wangian 10 ml dan set hadiah. Setiap jualan, 10% diinfakkan.", "150 ml reed diffusers, 10 ml aroma concentrates and gift sets. 10% of every sale is given.")],
  reed: ["img/hero-melur.jpg", "Reed Diffuser", t("Wangian perlahan, tanpa api", "Slow scent, no flame"), t("Kaca jernih 150 ml, bunga kering dan enam batang reed. Mewangikan ruang berminggu-minggu tanpa elektrik.", "Clear 150 ml glass, dried petals and six reeds. Scents a room for weeks with no power.")],
  pati: ["img/pati-line.jpg", t("Pati Wangian", "Aroma Concentrate"), t("Beberapa titis, seisi rumah wangi", "A few drops, a fragrant home"), t("Pati wangian yang larut dalam air, dalam botol kaca ambar 10 ml dan kotak sendiri untuk setiap bunga.", "Water-soluble concentrate in 10 ml amber glass, each flower in its own box.")],
  set: ["img/pati-open.jpg", t("Set & Hadiah", "Sets & Gifts"), t("Lima bunga dalam satu kotak", "Five flowers in one box"), t("Nilai terbaik dan sedia dihadiahkan.", "The best value, ready to gift.")]}[c] || [];
 let list = P.filter(p => c === "all" || p.type === c);
 list = list.sort(s === "lo" ? (a, b) => a.price - b.price : s === "hi" ? (a, b) => b.price - a.price : s === "az" ? (a, b) => L(a.bm, a.en).localeCompare(L(b.bm, b.en)) : byRank);
 const chip = (v, l) => `<button type="button" data-c="${v}" aria-pressed="${c === v}">${l}</button>`;
 return `<div class="banner"><img src="${HERO[0]}" alt=""></div>
 <div class="wrap"><div class="intro"><span class="pill">${HERO[1]}</span><h1>${HERO[2]}</h1><p>${HERO[3]}</p></div>
  <div class="toolbar"><div class="chipset" id="chips">${chip("all", t("Semua", "All"))}${chip("reed", "Reed Diffuser")}${chip("pati", t("Pati Wangian", "Concentrate"))}${chip("set", t("Set", "Sets"))}</div></div>
  <div class="toolbar"><label>${t("Susun:", "Sort by:")} <select id="sort"><option value="rank"${s === "rank" ? " selected" : ""}>${L("Paling laris", "Best selling")}</option><option value="lo"${s === "lo" ? " selected" : ""}>${L("Harga: rendah ke tinggi", "Price: low to high")}</option><option value="hi"${s === "hi" ? " selected" : ""}>${L("Harga: tinggi ke rendah", "Price: high to low")}</option><option value="az"${s === "az" ? " selected" : ""}>${L("Nama A–Z", "Name A–Z")}</option></select></label>
   <span class="count">${t(`Memaparkan ${list.length} produk`, `Showing ${list.length} products`)}</span></div>
  <div class="grid" style="margin-bottom:70px">${list.map(card).join("")}</div></div>`;
};
function mountShop(q) {
 $("#chips").addEventListener("click", e => { const b = e.target.closest("[data-c]"); if (b) location.hash = "#/kedai?c=" + b.dataset.c + "&s=" + $("#sort").value; });
 $("#sort").addEventListener("change", () => { location.hash = "#/kedai?c=" + (q.get("c") || "all") + "&s=" + $("#sort").value; });
}

function howTo(p) {
 if (p.type === "reed") return `<ul><li>${t("Buka penutup dan masukkan batang reed ke dalam botol.", "Remove the cap and place the reeds in the bottle.")}</li><li>${t("Terbalikkan batang seminggu sekali untuk wangian yang lebih segar.", "Turn the reeds once a week to refresh the scent.")}</li><li>${t("Kurangkan batang reed untuk wangian yang lebih lembut dan tahan lebih lama.", "Use fewer reeds for a softer scent that lasts longer.")}</li></ul>`;
 return `<ul><li>${t("Isi tangki diffuser atau humidifier dengan air bersih.", "Fill the diffuser or humidifier tank with clean water.")}</li><li>${t("Titiskan 3–5 titis pati wangian. Tambah titis untuk wangian lebih kuat.", "Add 3–5 drops of concentrate. Add more for a stronger scent.")}</li><li>${t("Hidupkan diffuser dan biarkan wangian memenuhi ruang.", "Switch on the diffuser and let the scent fill the room.")}</li></ul>`;
}
function feats(p) {
 if (p.type === "reed") return `<ul><li>${t("Botol kaca jernih 150 ml dengan bunga kering di dalam cecair", "Clear 150 ml glass with dried petals in the liquid")}</li><li>${t("Enam batang reed hitam", "Six black reeds")}</li><li>${t("Tanpa api, tanpa elektrik", "No flame, no power")}</li><li>${t("Kotak hadiah dwibahasa dengan #AlwaysSelawat", "Bilingual gift box with #AlwaysSelawat")}</li><li>${t("RM13.90 daripada setiap botol diinfakkan", "RM13.90 of every bottle is given")}</li></ul>`;
 if (p.type === "set") return `<ul><li>${t("Lima botol 10 ml: Melur, Kenanga, Cempaka, Tanjung, Mawar", "Five 10 ml bottles: jasmine, ylang-ylang, champaca, bullet wood, rose")}</li><li>${t("Jimat " + M(SAVE) + " (" + SAVEP + "%) berbanding " + M(PATI1 * 5), "Save " + M(SAVE) + " (" + SAVEP + "%) against " + M(PATI1 * 5))}</li><li>${t("Kaca ambar gelap, kolar emas dan penitis", "Dark amber glass, gold collar and dropper")}</li><li>${t("Lebih pekat, larut dalam air, tanpa alkohol", "Richer, water-soluble, alcohol-free")}</li><li>${t("Kotak hadiah lima bunga", "Five-flower gift box")}</li><li>${t("RM12.90 diinfakkan", "RM12.90 given")}</li></ul>`;
 return `<ul><li>${t("Botol kaca ambar gelap 10 ml dengan kolar emas dan penitis", "10 ml dark amber glass with gold collar and dropper")}</li><li>${t("Lebih pekat, larut dalam air, tanpa alkohol", "Richer, water-soluble, alcohol-free")}</li><li>${t("Kotak sendiri, reka bentuk sama seperti kotak reed diffuser", "Its own box, in the same design as the reed diffuser box")}</li><li>${t("RM2.99 diinfakkan", "RM2.99 given")}</li></ul>`;
}
pages.product = (id) => {
 const p = PID[id]; if (!p) return pages.notfound();
 const f = FLW[p.k], typeName = {reed: t("Reed Diffuser", "Reed Diffusers"), pati: t("Pati Wangian", "Concentrates"), set: t("Set & Hadiah", "Sets & Gifts")}[p.type];
 const desc = p.type === "set" ? t("Kelima-lima bunga BUNGO dalam satu kotak hadiah: Melur, Kenanga, Cempaka, Tanjung dan Mawar. Pati wangian yang lebih pekat dan larut dalam air, untuk diffuser atau humidifier. Tukar bunga mengikut ruang dan waktu: Melur untuk ruang solat, Kenanga untuk petang bersama keluarga, Mawar untuk bilik tidur.", "All five BUNGO flowers in one gift box: jasmine, ylang-ylang, champaca, bullet wood and rose. A richer, water-soluble concentrate for diffusers and humidifiers. Switch flowers by room and hour: jasmine for the prayer corner, ylang-ylang for family evenings, rose for the bedroom.")
  : p.type === "pati" ? t(`Pati wangian ${f.bm} (${f.lat}) dalam botol kaca ambar 10 ml. ${f.sbm} ${DESC[f.k][0]}`, `${f.en} (${f.lat}) aroma concentrate in a 10 ml amber bottle. ${f.sen} ${DESC[f.k][1]}`)
  : t(`Penyebar wangian ${f.bm} (${f.lat}) 150 ml. ${f.sbm} ${DESC[f.k][0]}`, `${f.en} (${f.lat}) reed diffuser, 150 ml. ${f.sen} ${DESC[f.k][1]}`);
 const sizes = p.type === "set" ? `<a href="#/produk/pati-${"melur"}" aria-current="false">10 ml</a><a href="#/produk/pati-set" aria-current="true">5 × 10 ml</a><a href="#/produk/reed-melur" aria-current="false">150 ml</a>`
  : `<a href="#/produk/pati-${p.k}" aria-current="${p.type === "pati"}">10 ml</a><a href="#/produk/pati-set" aria-current="false">5 × 10 ml</a><a href="#/produk/reed-${p.k}" aria-current="${p.type === "reed"}">150 ml</a>`;
 const opt = p.type === "set" ? "" : `<div class="opt"><label for="flw">${t("Bunga:", "Flower:")}</label><select id="flw">${FL.map(x => `<option value="${p.type}-${x.k}"${x.k === p.k ? " selected" : ""}>${x.bm} · ${x.en}${p.type === "reed" && !LIVE[x.k] ? " · " + L("akan datang", "coming soon") : ""}</option>`).join("")}</select></div>`;
 let offer;
 if (p.type === "pati") offer = `<div class="offer"><div class="hd">${t("Jimat " + SAVEP + "% dengan set lima bunga", "Save " + SAVEP + "% with the five-flower set")}</div>
   <label class="choice"><input type="radio" name="buy" value="pati-set"><span><b>${t("Set 5 Bunga", "Set of 5")}</b><br><span class="chip">${t("Kelima-lima bunga, satu kotak", "All five flowers, one box")}</span></span><span class="amt">RM129 <s>${M(PATI1 * 5)}</s><small>${t("Jimat " + M(SAVE), "Save " + M(SAVE))}</small></span></label>
   <p class="lead">${t("Yang anda dapat dengan set:", "What the set includes:")}</p><ul><li>${t("Lima botol 10 ml dalam kotak hadiah", "Five 10 ml bottles in a gift box")}</li><li>${t("Satu bunga untuk setiap ruang dan waktu", "A flower for every room and hour")}</li><li>${t("Infak RM12.90", "RM12.90 given")}</li></ul></div>
   <div class="std"><label class="choice"><input type="radio" name="buy" value="${p.id}" checked><span><b>${t("Sebotol sahaja", "Single bottle")}</b><br><span class="note">${t("Sedia untuk dihantar", "Ready to ship")}</span></span><span class="amt">${M(p.price)}</span></label></div>`;
 else offer = `<div class="offer green"><div class="hd">${t("10% daripada harga ini diinfakkan", "10% of this price is given")}</div>
   <div class="choice" style="cursor:default"><input type="radio" name="buy" value="${p.id}" checked${p.live ? "" : " disabled"}><span><b>${p.type === "set" ? t("Set 5 Bunga", "Set of 5") : t("Pembelian biasa", "Standard order")}</b><br><span class="chip">${p.live ? t("Sedia untuk dihantar", "Ready to ship") : t("Akan datang", "Coming soon")}</span></span><span class="amt">${M(p.price)}${p.was ? `<s>${M(p.was)}</s>` : ""}<small style="color:var(--g)">${t("Infak " + M(p.price / 10), M(p.price / 10) + " given")}</small></span></div>
   <ul><li>${t("Anda memilih tempat infak semasa membayar", "You choose where it goes at checkout")}</li><li>${t("Sekolah tahfiz, wakaf negeri atau anak yatim", "Tahfiz schools, state waqf or orphans")}</li><li>${t("Dikira daripada jualan, bukan keuntungan", "Counted from sales, not profit")}</li></ul></div>`;
 const pr = `<details><summary>${t("Apa kata kajian", "What studies found")}</summary><div class="in">${p.type === "set" ? FL.map(x => `<p style="margin:0 0 6px"><b>${x.bm}</b>: ${t(x.f[0][0], x.f[0][1])}${x.f[0][2]}</p>`).join("") : `<ul>${f.f.map(x => `<li>${t(x[0], x[1])}${x[2]}</li>`).join("")}</ul>`}<p class="note" style="margin-top:12px">${t("Kajian ini tentang bau bunga, bukan tuntutan perubatan produk BUNGO.", "These studies are about the flower scents, not medical claims for BUNGO products.")} <a class="link" href="#/belajar/kajian">${t("Semua sumber", "All sources")}</a></p></div></details>`;
 const day = DAY.filter(d => d.k === p.k);
 const related = P.filter(x => x.id !== p.id && x.live && (x.k === p.k || x.type === "set")).slice(0, 4);
 return `<div class="wrap"><nav class="crumb" aria-label="Jejak"><a href="#/kedai">${t("Kedai", "Shop")}</a><span class="s">›</span><a href="#/kedai?c=${p.type}">${typeName}</a><span class="s">›</span><span>${name(p)}</span></nav>
 <div class="pdp">
  <div class="gal"><div class="main" id="gmain" style="background:${f.c}"><img id="gimg" src="${p.img[0]}" alt="${esc(L(p.bm, p.en))}"${p.img[0].includes("/box-") ? ' class="contain"' : ""}><span class="price-tag" style="font-size:19px">${M(p.price)}${p.was ? `<s>${M(p.was)}</s>` : ""}</span></div>
   <div class="thumbs" id="thumbs">${p.img.map((src, i) => `<button type="button" data-src="${src}" aria-pressed="${i === 0}" aria-label="Gambar ${i + 1}"><img src="${src}" alt=""></button>`).join("")}${p.type !== "set" ? `<button type="button" class="t3d" data-3d="1" aria-pressed="false" aria-label="3D">3D</button>` : ""}</div></div>
  <div class="info"><h1>${name(p)}</h1>
   <div class="meta"><span>${t("No. item", "Item #")}: ${p.sku}</span><span>${p.size}</span></div>
   <p class="desc" id="desc" style="display:-webkit-box;-webkit-line-clamp:4;-webkit-box-orient:vertical;overflow:hidden">${desc}</p>
   <button type="button" class="rm" id="rm">${t("Baca lagi", "Read more")}</button>
   <hr class="l"><div class="sizes">${sizes}</div>${opt}${offer}
   <div class="buy"><div class="step"><button type="button" id="qm" aria-label="Kurang">−</button><output id="qn">1</output><button type="button" id="qp" aria-label="Tambah">+</button></div>
    <button class="btn" type="button" id="addbtn"${p.live ? "" : " disabled"}><svg viewBox="0 0 24 24"><path d="M3 4h2l2.4 11h11l2-8H6.2"/><circle cx="9" cy="19.5" r="1.4"/><circle cx="17" cy="19.5" r="1.4"/></svg>${p.live ? t("Tambah ke troli", "Add to cart") : t("Akan datang", "Coming soon")}</button></div>
   <div class="acc">
    <details open><summary>${t("Cara guna", "How to use")}</summary><div class="in">${howTo(p)}</div></details>
    <details><summary>${t("Ciri dan kelebihan", "Features and benefits")}</summary><div class="in">${feats(p)}</div></details>
    <details><summary>${t("Cadangan ruang dan waktu", "Suggested rooms and times")}</summary><div class="in">${(p.type === "set" ? DAY : day.length ? day : DAY.slice(0, 2)).map(d => `<p style="margin:0 0 10px"><b>${t(d.t[0], d.t[1])} · ${t(d.r[0], d.r[1])}</b><br>${t(d.bm, d.en)}</p>`).join("")}</div></details>
    ${pr}
    <details><summary>${t("Kandungan", "Ingredients")}</summary><div class="in"><p style="margin:0">${t("Senarai bahan penuh daripada pengilang akan dikemas kini di sini dan dicetak pada setiap kotak.", "The full ingredient list from the manufacturer will be added here and is printed on every box.")}</p></div></details>
    <details><summary>${t("Keselamatan", "Safety")}</summary><div class="in"><ul><li>${t("Jauhkan daripada kanak-kanak dan haiwan peliharaan.", "Keep away from children and pets.")}</li><li>${t("Jangan diminum.", "Do not ingest.")}</li><li>${p.type === "reed" ? t("Elakkan cecair terkena kulit dan perabot.", "Keep the liquid off skin and furniture.") : t("Untuk diffuser dan humidifier sahaja. Jangan sapu pada kulit.", "For diffusers and humidifiers only. Do not apply to skin.")}</li></ul></div></details>
   </div></div></div>
 <section style="padding:10px 0 70px"><div class="sh"><h2 style="font-size:32px">${t("Anda mungkin juga suka", "You may also like")}</h2></div><div class="grid">${related.map(card).join("")}</div></section></div>`;
};
function mountProduct(id) {
 const p = PID[id]; if (!p) return;
 let n = 1, v3 = null;
 $("#qm").onclick = () => { n = Math.max(1, n - 1); $("#qn").textContent = n; };
 $("#qp").onclick = () => { n = Math.min(20, n + 1); $("#qn").textContent = n; };
 $("#rm").onclick = e => { const d = $("#desc"), o = d.style.webkitLineClamp === "unset"; d.style.webkitLineClamp = o ? "4" : "unset"; e.target.innerHTML = o ? t("Baca lagi", "Read more") : t("Tutup", "Show less"); };
 const flw = $("#flw"); if (flw) flw.onchange = () => { location.hash = "#/produk/" + flw.value; };
 $("#addbtn").onclick = () => { const c = $("input[name=buy]:checked"); add(c ? c.value : p.id, n); };
 $("#thumbs").addEventListener("click", e => {
  const b = e.target.closest("button"); if (!b) return;
  $$("#thumbs button").forEach(x => x.setAttribute("aria-pressed", x === b));
  const m = $("#gmain"), img = $("#gimg");
  let st = $(".stage3d", m);
  if (b.dataset["3d"]) {
   img.hidden = true;
   if (!st) { st = document.createElement("div"); st.className = "stage3d"; m.appendChild(st); try { v3 = BungoViewer(st, {flower: p.k, mode: p.type === "reed" ? "reed" : "pati"}); } catch (err) { st.remove(); img.hidden = false; } }
   else st.hidden = false;
  } else { if (st) st.hidden = true; img.hidden = false; img.src = b.dataset.src; img.classList.toggle("contain", b.dataset.src.includes("/box-")); }
 });
}

pages.cart = () => {
 const ls = lines(), sub = subtotal(), inf = Math.round(sub * 10) / 100;
 if (!ls.length) return `<div class="wrap"><div class="empty"><h1 style="font-size:40px">${t("Troli anda kosong", "Your cart is empty")}</h1><p class="note">${t("Mulakan dengan bunga yang anda suka.", "Start with a flower you love.")}</p><a class="btn" href="#/kedai">${t("Ke kedai", "Go to shop")}</a></div>
  <section style="padding-bottom:60px"><div class="sh"><h2 style="font-size:30px">${t("Paling laris", "Best sellers")}</h2></div><div class="grid">${P.filter(p => p.live).sort(byRank).slice(0, 4).map(card).join("")}</div></section></div>`;
 const singles = ls.filter(l => l.p.type === "pati").reduce((a, l) => a + l.n, 0);
 const rec = P.filter(p => p.live && !cart[p.id]).sort(byRank).slice(0, 2);
 return `<div class="wrap"><div class="cart">
 <div><div class="welcome"><h2>${t("Selamat datang ke keluarga BUNGO", "Welcome to the BUNGO family")}</h2><p>${t("Dari bunga ke rumah anda. Setiap botol membawa wangian, ingatan untuk berselawat, dan 10% untuk infak.", "From the flower to your home. Every bottle brings fragrance, a reminder to send blessings, and 10% given onward.")}</p></div>
  <h2 class="big">${t("Troli anda", "Your cart")} (${ls.reduce((a, l) => a + l.n, 0)})</h2>
  ${singles >= 5 ? `<p class="welcome" style="background:var(--plum2);border-color:#D8D2E6;margin-bottom:12px">${t(`Anda ada ${singles} botol Pati Wangian. Set 5 bunga hanya RM129, jimat ${M(SAVE)}.`, `You have ${singles} concentrate bottles. The 5-flower set is only RM129, saving ${M(SAVE)}.`)} <a class="link" href="#/produk/pati-set">${t("Lihat set", "See the set")}</a></p>` : ""}
  ${ls.map(({p, n}) => `<div class="line"><img src="${p.card}" alt="" style="${p.card.includes("/box-") ? "object-fit:contain;" : ""}background:${FLW[p.k].c}"><div><h3><a href="#/produk/${p.id}" style="text-decoration:none">${name(p)}</a></h3><p class="sub">${p.size} · ${M(p.price)}</p>
   <div class="step" style="margin-top:6px"><button type="button" data-q="${p.id}" data-d="-1" aria-label="Kurang">−</button><output>${n}</output><button type="button" data-q="${p.id}" data-d="1" aria-label="Tambah">+</button></div></div>
   <div class="r"><b>${M(p.price * n)}</b><span class="note">${t("Infak", "Giving")} ${M(p.price * n / 10)}</span><button class="rmv" type="button" data-rm="${p.id}">${t("Buang", "Remove")}</button></div></div>`).join("")}
 </div>
 <div>
  <div class="give"><h3>${t("Infak anda: ", "Your giving: ")}<em>${M(inf)}</em></h3>
   <div class="bar"><i style="width:100%"></i></div><p class="note" style="margin:0">${t("10% daripada jumlah produk. Pilih ke mana ia disalurkan.", "10% of the product total. Choose where it goes.")}</p>
   <div class="cats2" id="gcat">${[["tahfiz", "Sekolah tahfiz", "Tahfiz schools"], ["wakaf", "Wakaf negeri", "State waqf"], ["yatim", "Anak yatim", "Orphans"]].map(([k, a, b]) => `<button type="button" data-cat="${k}" aria-pressed="${give.cat === k}">${t(a, b)}</button>`).join("")}</div>
   <div class="bodies" id="gbody">${INFAK[give.cat].map(r => `<label><input type="radio" name="gb" value="${esc(r[0])}"${r[0] === give.body ? " checked" : ""}><span><b>${esc(r[0])}</b><small>${esc(r[1])}</small></span></label>`).join("")}</div></div>
  <div class="sum"><h3>${t("Ringkasan", "Summary")}</h3>
   <div class="r2"><span>${t("Jumlah kecil", "Subtotal")}</span><b>${M(sub)}</b></div>
   <div class="r2"><span>${t("Harga produk", "Product")}</span><span>${M(sub - inf)}</span></div>
   <div class="r2"><span>${t("Infak 10% ke", "Giving 10% to")} <small>${esc(give.body)}</small></span><span>${M(inf)}</span></div>
   <p class="note">${t("Kos penghantaran dikira semasa pembayaran.", "Delivery is calculated at checkout.")}</p>
   <a class="btn block" href="#/bayar">${t("Teruskan ke pembayaran", "Checkout")}</a></div>
  ${rec.length ? `<div class="routine"><h3>${t("Lengkapkan rumah anda", "Complete your home")}</h3><div style="display:grid;gap:12px">${rec.map(p => `<div class="mini"><img src="${p.card}" alt="" style="background:${FLW[p.k].c}"><div><b>${name(p)}</b><span>${M(p.price)}${p.was ? ` <s class="note">${M(p.was)}</s>` : ""}</span><br><button type="button" data-add="${p.id}">${t("Tambah ke troli", "Add to cart")}</button></div></div>`).join("")}</div></div>` : ""}
 </div></div></div>`;
};
function mountCart() {
 const app = $("#app");
 app.addEventListener("click", e => {
  const q = e.target.closest("[data-q]"), r = e.target.closest("[data-rm]"), c = e.target.closest("[data-cat]");
  if (q) { const id = q.dataset.q; cart[id] = Math.max(0, (cart[id] || 0) + +q.dataset.d); if (!cart[id]) delete cart[id]; saveCart(); render(); }
  if (r) { delete cart[r.dataset.rm]; saveCart(); render(); }
  if (c) { give = {cat: c.dataset.cat, body: INFAK[c.dataset.cat][0][0]}; store.set("bungo2-give", give); render(); }
 }, {once: false});
 const gb = $("#gbody"); if (gb) gb.addEventListener("change", e => { give.body = e.target.value; store.set("bungo2-give", give); render(); });
}

const STATES = ["Johor","Kedah","Kelantan","Melaka","Negeri Sembilan","Pahang","Perak","Perlis","Pulau Pinang","Sabah","Sarawak","Selangor","Terengganu","W.P. Kuala Lumpur","W.P. Labuan","W.P. Putrajaya"];
const EAST = ["Sabah","Sarawak","W.P. Labuan"];
pages.checkout = () => {
 const ls = lines(); if (!ls.length) return pages.cart();
 const sub = subtotal(), inf = Math.round(sub * 10) / 100;
 return `<div class="wrap"><nav class="crumb"><a href="#/troli">${t("Troli", "Cart")}</a><span class="s">›</span><span>${t("Pembayaran", "Checkout")}</span></nav>
 <div class="cart" style="padding-top:0"><form id="co" novalidate>
  <h1 style="font-size:40px;margin-bottom:22px">${t("Penghantaran", "Delivery")}</h1>
  <div class="form">
   <label>${t("Nama penuh", "Full name")}<input id="nm" autocomplete="name" required></label>
   <label>${t("Telefon", "Phone")}<input id="ph" type="tel" autocomplete="tel" required></label>
   <label class="full">${t("E-mel", "Email")}<input id="em" type="email" autocomplete="email" required></label>
   <label class="full">${t("Alamat", "Address")}<textarea id="ad" rows="2" autocomplete="street-address" required></textarea></label>
   <label>${t("Poskod", "Postcode")}<input id="pc" inputmode="numeric" maxlength="5" autocomplete="postal-code" required></label>
   <label>${t("Negeri", "State")}<select id="st">${STATES.map(s => `<option${s === "Selangor" ? " selected" : ""}>${s}</option>`).join("")}</select></label>
   <label class="full" style="flex-direction:row;display:flex;gap:10px;align-items:center;color:var(--ink)"><input type="checkbox" id="gift" style="min-height:0;width:20px;height:20px"> ${t("Ini hadiah: sertakan kad ucapan dan sembunyikan harga", "This is a gift: add a card and hide the price")}</label>
  </div>
  <h2 style="font-size:28px;margin:30px 0 14px">${t("Cara bayaran", "Payment")}</h2>
  <div class="pay">${[["FPX", "FPX (perbankan dalam talian)", "FPX (online banking)"], ["Kad", "Kad debit / kredit", "Debit / credit card"], ["E-dompet", "E-dompet (TNG, GrabPay, Boost)", "E-wallet (TNG, GrabPay, Boost)"]].map(([v, a, b], i) => `<label><input type="radio" name="pm" value="${v}"${i ? "" : " checked"}> ${t(a, b)}</label>`).join("")}</div>
  <p class="err" id="err" role="alert"></p>
  <button class="btn block" type="submit">${t("Buat pesanan", "Place order")} · <span id="tot">${M(sub)}</span></button>
  <p class="note">${t("Gerbang pembayaran sedang disambungkan. Buat masa ini pesanan anda dirumus untuk disahkan oleh pasukan BUNGO.", "The payment gateway is being connected. For now your order is summarised for the BUNGO team to confirm.")}</p>
 </form>
 <div><div class="sum" style="margin-top:0"><h3>${t("Pesanan anda", "Your order")}</h3>
  ${ls.map(({p, n}) => `<div class="r2"><span>${esc(L(p.bm, p.en))} × ${n}</span><span>${M(p.price * n)}</span></div>`).join("")}
  <div class="r2"><span>${t("Penghantaran", "Delivery")}</span><span id="shp">–</span></div>
  <div class="r2"><span>${t("Infak 10% ke", "Giving 10% to")} <small>${esc(give.body)}</small></span><span>${M(inf)}</span></div>
  <div class="r2 t"><span>${t("Jumlah", "Total")}</span><span id="tot2">${M(sub)}</span></div>
  <a class="link" href="#/troli">${t("Ubah troli atau tempat infak", "Edit cart or giving")}</a></div></div>
 </div></div>`;
};
function mountCheckout() {
 const co = $("#co"); if (!co) { mountCart(); return; }
 const ship = () => EAST.includes($("#st").value) ? SHIPPING.east : SHIPPING.west;
 const upd = () => { const s = ship(), tot = subtotal() + s; $("#shp").textContent = s ? "RM" + s : L("Percuma", "Free"); $("#tot").textContent = M(tot); $("#tot2").textContent = M(tot); };
 $("#st").onchange = upd; upd();
 co.onsubmit = e => {
  e.preventDefault(); const v = id => $(id).value.trim();
  if (!v("#nm") || v("#ph").replace(/\D/g, "").length < 9 || !/^\S+@\S+\.\S+$/.test(v("#em")) || !v("#ad") || !/^\d{5}$/.test(v("#pc"))) { $("#err").textContent = L("Lengkapkan nama, telefon, e-mel, alamat dan poskod 5 digit.", "Complete your name, phone, email, address and 5-digit postcode."); return; }
  const s = ship(), sub = subtotal(), pm = $("input[name=pm]:checked").value;
  const text = [L("Pesanan BUNGO", "BUNGO order"), ...lines().map(({p, n}) => `${p.bm} (${p.size}) x ${n} = ${M(p.price * n)}`), `${L("Penghantaran", "Delivery")}: ${s ? "RM" + s : L("Percuma", "Free")}`, `${L("Jumlah", "Total")}: ${M(sub + s)}`, `${L("Infak 10%", "Giving 10%")}: ${M(sub / 10)} → ${give.body}`, `${L("Bayaran", "Payment")}: ${pm}`, "", v("#nm"), v("#ph"), v("#em"), `${v("#ad")}, ${v("#pc")} ${$("#st").value}`, $("#gift").checked ? L("Hadiah: kad ucapan, sembunyikan harga", "Gift: card, hide price") : ""].filter((x, i, a) => x || a[i - 1]).join("\n");
  if (window.HQ) HQ.hantar('bungo', 'pesanan', {nama: v("#nm"), tel: v("#ph"), emel: v("#em"), pdpa: true, data: {laman: "kedai", jumlah: sub + s, bayaran: pm, alamat: v("#ad") + ', ' + v("#pc") + ' ' + $("#st").value, ringkasan: text}});
  if (CHECKOUT_URL) { location.href = CHECKOUT_URL; return; }
  store.set("bungo2-last", text); cart = {}; saveCart(); location.hash = "#/terima-kasih";
 };
}
pages.thanks = () => { const txt = store.get("bungo2-last", ""); return `<div class="wrap" style="max-width:760px;padding:60px 18px"><span class="pill">${t("Pesanan diterima", "Order received")}</span><h1 style="font-size:44px;margin:16px 0">${t("Terima kasih", "Thank you")}</h1>
 <p>${t("Ini ringkasan pesanan anda. Pasukan BUNGO akan menghubungi anda untuk pengesahan dan pautan bayaran.", "Here is your order summary. The BUNGO team will contact you to confirm and send a payment link.")}</p>
 <pre class="order" id="otxt">${esc(txt)}</pre><button class="btn" type="button" id="copy">${t("Salin ringkasan", "Copy summary")}</button> <a class="btn ghost" href="#/kedai">${t("Terus membeli", "Keep shopping")}</a></div>`; };
function mountThanks() { const b = $("#copy"); if (b) b.onclick = () => { try { navigator.clipboard.writeText($("#otxt").textContent); b.innerHTML = t("Disalin", "Copied"); } catch (e) {} }; }

/* learn pages */
const lhero = (img, pill, h, p) => `<div class="banner"><img src="${img}" alt=""></div><div class="wrap"><div class="intro"><span class="pill">${pill}</span><h1>${h}</h1><p>${p}</p></div></div>`;
pages.flowers = () => lhero(PH.melur[1], t("Belajar", "Learn"), t("Kisah lima bunga", "The five flowers"), t("Setiap bunga BUNGO membawa sejarah, budaya dan suasananya sendiri.", "Every BUNGO flower carries its own history, culture and mood.")) +
 `<div class="wrap" style="padding-bottom:50px">${FL.map((f, i) => frow(f, i)).join("")}</div>`;
pages.made = () => lhero(PH.mawar[1], t("Belajar", "Learn"), t("Dari bunga ke botol", "From flower to bottle"), t("Bagaimana wangian bunga dikumpul dan dijadikan produk BUNGO.", "How flower scent is gathered and made into BUNGO products.")) + `
<div class="wrap">
 <div class="split"><img src="${PH.melur[0]}" alt="Bunga melur" loading="lazy"><div><h2>${t("Bermula dengan bunga", "It starts with the flower")}</h2><p>${t("Wangian sesuatu bunga datang daripada minyak pati yang tersimpan di dalam kelopaknya. Kebanyakan bunga paling harum pada waktu tertentu, misalnya kenanga menjelang petang, jadi masa memetik mempengaruhi wangian.", "A flower's scent comes from the essential oil held in its petals. Many flowers are most fragrant at a certain time, ylang-ylang towards evening for example, so picking time shapes the scent.")}</p></div></div>
 <div class="split"><div><h2>${t("Penyulingan wap", "Steam distillation")}</h2><p>${t("Cara yang paling biasa untuk mengeluarkan minyak pati ialah penyulingan wap. Wap air melalui bunga dan membawa minyak pati bersamanya. Wap itu kemudian disejukkan dan minyak dipisahkan daripada air.", "The most common way to extract essential oil is steam distillation. Steam passes through the flowers and carries the oil with it. The steam is then cooled and the oil separated from the water.")}</p><p>${t("Ia bukan kaedah baharu: penyulingan air mawar sudah lama dikenali dalam dunia Islam, termasuk oleh al-Kindi dan al-Razi.", "It is not new: rose water distillation has long been known in the Islamic world, including to al-Kindi and al-Razi.")} <a class="cite" href="#/belajar/kajian">[21]</a></p></div><img src="${PH.mawar[0]}" alt="Bunga mawar" loading="lazy"></div>
 <div class="split"><img src="img/pati-line.jpg" alt="Pati Wangian BUNGO" loading="lazy"><div><h2>${t("Dua bentuk, satu bunga", "Two forms, one flower")}</h2><p>${t("<b>Penyebar wangian reed 150 ml</b> mewangikan bilik sendiri melalui batang reed, tanpa api dan elektrik. <b>Pati wangian 10 ml</b> lebih pekat dan larut dalam air, untuk dititiskan ke dalam diffuser atau humidifier.", "<b>The 150 ml reed diffuser</b> scents a room on its own through the reeds, with no flame or power. <b>The 10 ml concentrate</b> is richer and water-soluble, for dropping into a diffuser or humidifier.")}</p><p class="note">${t("Butiran proses dan formula kilang BUNGO akan dikongsi apabila pengeluaran pertama siap.", "Details of BUNGO's factory process and formula will be shared when the first batch is ready.")}</p><a class="btn" href="#/kedai">${t("Lihat produk", "See products")}</a></div></div>
</div>`;
pages.studies = () => lhero(PH.kenanga[0], t("Belajar", "Learn"), t("Apa kata kajian", "What studies found"), t("Ringkasan kajian tentang bau bunga, emosi dan tidur. Ini bukan tuntutan perubatan produk BUNGO.", "A summary of research on flower scent, mood and sleep. These are not medical claims for BUNGO products.")) + `
<div class="wrap" style="max-width:1080px;padding-bottom:60px">${FL.map(f => `<article class="fstudy"><img src="${PH[f.k][0]}" alt="${f.bm}" loading="lazy"><div><h2 style="font-size:30px;color:var(--g)">${f.bm} <span style="font-size:.6em;font-style:italic;color:var(--gold)">${f.lat}</span></h2>
 <span class="ev">${[1, 2, 3, 4].map(n => `<i class="${n <= f.ev ? "on" : ""}"></i>`).join("")} ${t(EV[f.ev][0], EV[f.ev][1])}</span><ul>${f.f.map(x => `<li>${t(x[0], x[1])}${x[2]}</li>`).join("")}</ul>
 <a class="link" href="#/produk/pati-${f.k}" style="display:inline-block;margin-top:12px">${t("Beli Pati " + f.bm, "Buy " + f.en)} →</a></div></article>`).join("")}
 <h2 style="font-size:30px;margin:40px 0 14px">${t("Sumber rujukan", "References")}</h2><ol class="srcs">${SRC.map(r => `<li id="${r[0]}">${esc(r[1])} <a href="${r[2]}" target="_blank" rel="noopener">${t("Baca", "Read")}</a></li>`).join("")}</ol></div>`;
pages.sunnah = () => lhero(PH.melur[0], t("Belajar", "Learn"), t("Wangian dalam Islam", "Fragrance in Islam"), t("Ayat al-Quran dan hadis tentang tumbuhan yang harum dan wangian.", "Quran verses and hadith about fragrant plants and perfume.")) + `
<div class="wrap" style="padding-bottom:60px"><div class="ays">${AY.map(a => `<figure class="ay" style="margin:0"><p class="ar">${a.ar}</p><p>${t(a.bm, a.en)}</p><p class="ref"><a href="${a.u}" target="_blank" rel="noopener">${a.ref}</a></p></figure>`).join("")}</div>
<p class="note" style="margin-top:18px">${t("Terjemahan disemak oleh ustaz sebelum diterbitkan.", "Translations are reviewed by an ustaz before publication.")}</p></div>`;
pages.daily = () => lhero(PH.kenanga[1], t("Belajar", "Learn"), t("Sehari bersama BUNGO", "A day with BUNGO"), t("Bunga untuk setiap ruang dan waktu.", "A flower for every room and hour.")) + `
<div class="wrap" style="max-width:1000px;padding-bottom:60px"><div class="day">${DAY.map(d => `<article><b>${t(d.t[0], d.t[1])}</b><div><span class="note">${t(d.r[0], d.r[1])}</span><p style="margin:4px 0 0">${t(d.bm, d.en)}</p></div><a class="btn ghost" href="#/produk/pati-${d.k}">${FLW[d.k].bm}</a></article>`).join("")}</div></div>`;
pages.giving = () => lhero("img/pati-open.jpg", t("Infak 10%", "10% Giving"), t("Setiap botol, satu sumbangan", "Every bottle, a gift onward"), t("10% daripada harga jualan diinfakkan, dikira daripada jualan dan bukan keuntungan.", "10% of the sale price is given, counted from sales, not profit.")) + `
<div class="wrap" style="max-width:1000px;padding-bottom:60px">
 <div class="cats three" style="margin-bottom:40px">
  <div class="ay"><b style="font-family:var(--serif);font-size:26px;color:var(--g)">RM13.90</b><p>${t("daripada setiap Reed Diffuser RM139", "from every RM139 reed diffuser")}</p></div>
  <div class="ay"><b style="font-family:var(--serif);font-size:26px;color:var(--g)">RM12.90</b><p>${t("daripada setiap Set 5 Bunga RM129", "from every RM129 five-flower set")}</p></div>
  <div class="ay"><b style="font-family:var(--serif);font-size:26px;color:var(--g)">RM2.99</b><p>${t("daripada setiap Pati Wangian RM29.90", "from every RM29.90 concentrate")}</p></div></div>
 <div class="faq">${FAQ_HTML.split("\n").filter(l => /infak|Infak|TikTok|cukai|giving/.test(l)).join("\n")}</div></div>`;
pages.faq = () => `<div class="wrap" style="max-width:900px;padding:50px 18px 60px"><div class="intro" style="padding-top:0"><h1>${t("Soalan lazim", "Questions")}</h1></div><div class="faq">${FAQ_HTML}</div></div>`;
pages.about = () => lhero("img/collection.jpg", t("Tentang", "About"), t("Tentang BUNGO", "About BUNGO"), t("BUNGO ialah perkataan Kelantan untuk bunga.", "BUNGO is the Kelantan word for flower.")) + `
<div class="wrap"><div class="split"><img src="${PH.cempaka[0]}" alt="Bunga cempaka" loading="lazy"><div><h2>${t("Wangian yang membawa ingatan", "A scent that brings remembrance")}</h2>
 <p>${t("BUNGO lahir daripada lima bunga yang sudah lama harum di rumah-rumah Melayu: melur, kenanga, cempaka, tanjung dan mawar. Kami mahu setiap rumah wangi, tenang, dan setiap hembusan menjadi ingatan untuk berselawat.", "BUNGO grew from five flowers that have long scented Malay homes: jasmine, ylang-ylang, champaca, bullet wood and rose. We want every home fragrant and calm, and every breath a reminder to send blessings.")}</p>
 <p>${t("Setiap kotak dwibahasa, Bahasa Malaysia dan Inggeris, dan membawa #AlwaysSelawat. 10% setiap jualan diinfakkan.", "Every box is bilingual, Malay and English, and carries #AlwaysSelawat. 10% of every sale is given.")}</p>
 <div style="display:flex;gap:12px;flex-wrap:wrap"><a class="btn" href="#/kedai">${t("Ke kedai", "Shop")}</a><a class="btn ghost" href="#/infak">${t("Infak 10%", "10% Giving")}</a></div></div></div></div>`;
pages.notfound = () => `<div class="wrap"><div class="empty"><h1>${t("Halaman tidak dijumpai", "Page not found")}</h1><a class="btn" href="#/">${t("Laman utama", "Home")}</a></div></div>`;

/* ---------- router ---------- */
const ROUTES = [
 [/^\/?$/, () => [pages.home(), mountSpin]],
 [/^\/kedai$/, (m, q) => [pages.shop(q), () => mountShop(q)]],
 [/^\/produk\/([\w-]+)$/, m => [pages.product(m[1]), () => mountProduct(m[1])]],
 [/^\/troli$/, () => [pages.cart(), mountCart]],
 [/^\/bayar$/, () => [pages.checkout(), mountCheckout]],
 [/^\/terima-kasih$/, () => [pages.thanks(), mountThanks]],
 [/^\/belajar\/bunga$/, () => [pages.flowers()]], [/^\/belajar\/hasil$/, () => [pages.made()]], [/^\/belajar\/kajian$/, () => [pages.studies()]],
 [/^\/belajar\/sunnah$/, () => [pages.sunnah()]], [/^\/belajar\/harian$/, () => [pages.daily()]],
 [/^\/infak$/, () => [pages.giving()]], [/^\/soalan$/, () => [pages.faq()]], [/^\/tentang$/, () => [pages.about()]]
];
let lastRoute = null;
function render() {
 const h = location.hash || "#/";
 if (!h.startsWith("#/")) return;            // in-page anchors such as #s4
 const [path, qs] = h.slice(1).split("?"), q = new URLSearchParams(qs || "");
 let out = [pages.notfound()];
 for (const [re, fn] of ROUTES) { const m = path.match(re); if (m) { out = fn(m, q); break; } }
 const app = $("#app"), fresh = app.cloneNode(false); app.replaceWith(fresh);   // drop old listeners
 fresh.innerHTML = out[0]; if (out[1]) out[1]();
 if (lastRoute !== path) { window.scrollTo(0, 0); lastRoute = path; }
 closeAll();
 document.title = "BUNGO · " + (({"/": L("Wangian Bunga", "Flower Fragrance"), "/kedai": L("Kedai", "Shop"), "/troli": L("Troli", "Cart"), "/bayar": L("Pembayaran", "Checkout")})[path] || (path.startsWith("/produk/") && PID[path.slice(8)] ? L(PID[path.slice(8)].bm, PID[path.slice(8)].en) : "Belajar"));
}
document.addEventListener("click", e => {
 const a = e.target.closest("[data-add]"); if (a && !a.disabled) { e.preventDefault(); add(a.dataset.add); }
 const c = e.target.closest("a.cite, .cite");
 if (c && c.getAttribute("href") && c.getAttribute("href").startsWith("#s")) { e.preventDefault(); const id = c.getAttribute("href").slice(1); if (!location.hash.startsWith("#/belajar/kajian")) { location.hash = "#/belajar/kajian"; setTimeout(() => { const el = document.getElementById(id); if (el) el.scrollIntoView({block: "center"}); }, 60); } else { const el = document.getElementById(id); if (el) el.scrollIntoView({block: "center"}); } }
});

/* ---------- header: mega menus, search, language ---------- */
function closeAll() { $$("[data-mega]").forEach(b => b.setAttribute("aria-expanded", "false")); $$(".mega").forEach(m => m.classList.remove("open")); $("#search").classList.remove("open"); $("#sbtn").setAttribute("aria-expanded", "false"); $("#nav").classList.remove("open"); $("#burger").setAttribute("aria-expanded", "false"); }
$$("[data-mega]").forEach(b => b.addEventListener("click", () => { const o = b.getAttribute("aria-expanded") === "true"; closeAll(); if (!o) { b.setAttribute("aria-expanded", "true"); $("#mega-" + b.dataset.mega).classList.add("open"); } }));
$$(".mega").forEach(m => m.addEventListener("click", e => { if (e.target.closest("a")) closeAll(); }));
$("#burger").onclick = () => { const o = $("#nav").classList.toggle("open"); $("#burger").setAttribute("aria-expanded", o); };
$("#sbtn").onclick = () => { const o = !$("#search").classList.contains("open"); closeAll(); if (o) { $("#search").classList.add("open"); $("#sbtn").setAttribute("aria-expanded", "true"); $("#sq").focus(); } };
$("#sq").oninput = () => { const q = $("#sq").value.trim().toLowerCase(); $("#sres").innerHTML = q ? P.filter(p => (p.bm + " " + p.en + " " + p.size + " " + FLW[p.k].lat).toLowerCase().includes(q)).slice(0, 8).map(p => `<a href="#/produk/${p.id}"><img src="${p.card}" alt=""><span>${name(p)} · ${M(p.price)}</span></a>`).join("") || `<p class="note">${t("Tiada padanan.", "No matches.")}</p>` : ""; };
document.addEventListener("keydown", e => { if (e.key === "Escape") closeAll(); });
document.addEventListener("click", e => { if (!e.target.closest("header.site")) { $$(".mega.open").forEach(() => closeAll()); if ($("#search").classList.contains("open")) closeAll(); } });
$("#bestlist").innerHTML = P.filter(p => p.live).sort(byRank).slice(0, 7).map(p => `<li><a href="#/produk/${p.id}">${name(p)}</a></li>`).join("");
function setLang(l) { lang = l; store.set("bungo2-lang", l); document.documentElement.dataset.l = l; document.documentElement.lang = l === "bm" ? "ms" : "en"; $$("[data-lang]").forEach(b => b.setAttribute("aria-pressed", b.dataset.lang === l)); render(); }
$$("[data-lang]").forEach(b => b.onclick = () => setLang(b.dataset.lang));
window.addEventListener("hashchange", render);
document.documentElement.dataset.l = lang; $$("[data-lang]").forEach(b => b.setAttribute("aria-pressed", b.dataset.lang === lang));
badge(); render();
