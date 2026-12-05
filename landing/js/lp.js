/* BUNGO landing page: built on website v2 (same catalogue, prices and 3D viewer). */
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
const ICART = `<svg viewBox="0 0 24 24"><path d="M3 4h2l2.4 11h11l2-8H6.2"/><circle cx="9" cy="19.5" r="1.4"/><circle cx="17" cy="19.5" r="1.4"/></svg>`;
function card(p) {
 const contain = p.card.includes("/box-");
 const tag = !p.live ? `<span class="tag soon">${t("Akan datang", "Coming soon")}</span>` : p.type === "set" ? `<span class="tag save">${t("Jimat " + SAVEP + "%", "Save " + SAVEP + "%")}</span>` : p.rank <= 4 ? `<span class="tag">${t("Paling laris", "Best seller")}</span>` : "";
 return `<article class="card">
  <a class="ph" href="#tempah" style="background:${FLW[p.k].c}">${tag}<img src="${p.card}" alt="${esc(L(p.bm, p.en))}" loading="lazy"${contain ? ' class="contain"' : ""}><span class="price-tag">${M(p.price)}${p.was ? `<s>${M(p.was)}</s>` : ""}</span></a>
  <div class="bd"><h3><a href="#tempah">${name(p)}</a></h3><p class="sub">${p.size} · ${t(FLW[p.k].mbm, FLW[p.k].men)}</p>
   <div class="row"><span class="p">${M(p.price)}${p.was ? `<s>${M(p.was)}</s>` : ""}</span><button class="add" type="button" data-add="${p.id}"${p.live ? "" : " disabled"}>${ICART}${p.live ? t("Tambah", "Add") : t("Akan datang", "Soon")}</button></div></div>
 </article>`;
}
const byRank = (a, b) => a.rank - b.rank;
function frow(f, i) {
 const reed = PID["reed-" + f.k], pati = PID["pati-" + f.k];
 return `<div class="frow${i % 2 ? " rev" : ""}"><div class="fimg" style="background:${f.c}"><img src="${PH[f.k][i % 2]}" alt="Bunga ${f.bm}" loading="lazy"></div>
  <div><h3>${f.bm} <span class="lat" style="font-size:.6em">${f.lat}</span></h3><p>${t(f.sbm, f.sen)}</p><p><b>${t(f.mbm, f.men)}.</b> ${t(DESC[f.k][0], DESC[f.k][1])}</p>
   <div class="cta" style="display:flex;gap:12px;flex-wrap:wrap"><a class="btn" href="#tempah" data-add="${pati.id}">${t("Beli Pati " + f.bm, "Buy " + f.en + " concentrate")}</a>${reed.live ? `<a class="btn ghost" href="#tempah" data-add="${reed.id}">Reed Diffuser ${f.bm}</a>` : ""}</div></div></div>`;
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
  <a class="btn" id="sp-buy" href="#tempah" data-add="reed-melur" style="justify-self:start">${t("Tambah ke pesanan", "Add to order")}</a>
 </div>
 <div class="stage" id="stage"></div>
</div></section>`;
}
function mountSpin() {
 const box = $("#stage"); if (!box) return;
 let k = "melur", mode = "reed";
 const link = () => { const id = (mode === "reed" && LIVE[k] ? "reed-" : "pati-") + k; $("#sp-buy").dataset.add = id; };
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


/* ---------- landing page ---------- */
function badge() { const n = lines().reduce((a, l) => a + l.n, 0), b = $("#ccount"); b.textContent = n; b.hidden = !n; }
function add(id, n = 1) {
 const p = PID[id]; if (!p || !p.live) return;
 cart[id] = (cart[id] || 0) + n; saveCart(); renderOrder();
 $("#tmsg").textContent = L(`${p.bm} ditambah ke pesanan`, `${p.en} added to your order`);
 const to = $("#toast"); to.classList.add("on"); clearTimeout(add.h); add.h = setTimeout(() => to.classList.remove("on"), 2400);
}
const STATES = ["Johor","Kedah","Kelantan","Melaka","Negeri Sembilan","Pahang","Perak","Perlis","Pulau Pinang","Sabah","Sarawak","Selangor","Terengganu","W.P. Kuala Lumpur","W.P. Labuan","W.P. Putrajaya"];
const EAST = ["Sabah","Sarawak","W.P. Labuan"];
let doneText = "";

function page() { return `
<section class="hero"><img src="img/collection.jpg" alt="Koleksi BUNGO lima bunga">
 <div class="wrap"><div class="in">
  <span class="pill">${t("Lima bunga Nusantara", "Five flowers of the Malay world")}</span>
  <h1>${t("Rumah wangi bunga, hati tenang berselawat", "A home scented with flowers, a heart at peace")}</h1>
  <p>${t("Melur, Kenanga, Cempaka, Tanjung dan Mawar. Pilih penyebar wangian reed tanpa api, atau pati wangian untuk diffuser. 10% setiap jualan diinfakkan.", "Jasmine, ylang-ylang, champaca, bullet wood and rose. Choose a flame-free reed diffuser or a concentrate for your diffuser. 10% of every sale is given.")}</p>
  <div class="chips3"><span>Reed Diffuser <b>RM139</b></span><span>${t("Pati sebotol", "Single concentrate")} <b>RM29.90</b></span><span>${t("Set 5 Bunga", "5-Flower Set")} <b>RM129</b></span></div>
  <div class="cta"><a class="btn" href="#tempah" data-add="pati-set">${t("Tempah Set 5 Bunga", "Order the 5-Flower Set")}</a><a class="btn ghost" href="#produk">${t("Lihat semua produk", "See all products")}</a></div>
 </div></div></section>

<section class="band" style="padding:34px 0"><div class="wrap trust">
 <div><i>✿</i><span><b>${t("Lima bunga Nusantara", "Five local flowers")}</b><span>${t("Melur, Kenanga, Cempaka, Tanjung, Mawar", "Jasmine to rose")}</span></span></div>
 <div><i>%</i><span><b>${t("10% diinfakkan", "10% given")}</b><span>${t("Dari jualan, bukan keuntungan", "From sales, not profit")}</span></span></div>
 <div><i>☾</i><span><b>#AlwaysSelawat</b><span>${t("Pada setiap kotak dwibahasa", "On every bilingual box")}</span></span></div>
 <div><i>➜</i><span><b>${t("Seluruh Malaysia", "Across Malaysia")}</b><span>${t("Semenanjung, Sabah dan Sarawak", "Peninsular, Sabah and Sarawak")}</span></span></div>
</div></section>

<section class="band" style="padding-top:20px" id="pilih"><div class="wrap">
 <div class="intro" style="padding-top:0"><h2 style="font-size:clamp(32px,3.6vw,46px)">${t("Pilih cara anda", "Choose your way")}</h2><p>${t("Tiga cara untuk mula. Semua dengan kotak hadiah dan infak 10%.", "Three ways to start. All with a gift box and 10% giving.")}</p></div>
 <div class="start">
  <article class="sc"><div class="im"><img src="img/pati-mawar.jpg" alt="Pati Wangian Mawar"></div>
   <div class="tx"><small>${t("Cuba satu bunga", "Try one flower")}</small><h3>${t("Pati Wangian sebotol", "Single concentrate")}</h3><p>${t("10 ml dalam botol kaca ambar dan kotaknya sendiri. 3–5 titis ke dalam diffuser atau humidifier.", "10 ml in amber glass with its own box. 3–5 drops in a diffuser or humidifier.")}</p>
    <ul class="ticks"><li>${t("Lima pilihan bunga", "Five flowers")}</li><li>${t("Larut dalam air", "Water-soluble")}</li><li>${t("Infak RM2.99", "RM2.99 given")}</li></ul></div>
   <div class="pr"><div><div class="v">RM29.90</div><div class="u">${t("sebotol", "a bottle")}</div></div><a class="btn ghost" href="#tempah" data-add="pati-melur">${t("Tambah Pati Melur", "Add Jasmine")}</a></div></article>
  <article class="sc bestv"><div class="im"><img src="img/pati-open.jpg" alt="Set Pati Wangian 5 Bunga"></div>
   <div class="tx"><small>${t("Paling jimat", "Best value")}</small><h3>${t("Set lengkap lima bunga", "The full five-flower set")}</h3><p>${t("Kelima-lima bunga dalam satu kotak hadiah. Tukar bunga ikut ruang dan waktu.", "All five flowers in one gift box. Switch flowers by room and time of day.")}</p>
    <ul class="ticks"><li>${t("Jimat RM20.50 (14%)", "Save RM20.50 (14%)")}</li><li>${t("Sedia dihadiahkan", "Ready to gift")}</li><li>${t("Infak RM12.90", "RM12.90 given")}</li></ul></div>
   <div class="pr"><div><em>${t("Nilai terbaik", "Best value")}</em><div class="v">RM129</div><div class="u"><s>RM149.50</s></div></div><a class="btn" href="#tempah" data-add="pati-set">${t("Tambah set", "Add the set")}</a></div></article>
  <article class="sc mean"><div class="im"><img src="img/hero-melur.jpg" alt="Penyebar Wangian Melur"></div>
   <div class="tx"><small>${t("Tanpa api, tanpa elektrik", "No flame, no power")}</small><h3>${t("Penyebar wangian reed 150 ml", "150 ml reed diffuser")}</h3><p>${t("Kaca jernih, bunga kering di dalam cecair dan enam batang reed yang mewangikan bilik perlahan-lahan.", "Clear glass, dried petals in the liquid and six reeds that scent a room slowly.")}</p>
    <ul class="ticks"><li>${t("Hiasan yang wangi", "A fragrant décor piece")}</li><li>${t("Kotak hadiah", "Gift box")}</li><li>${t("Infak RM13.90", "RM13.90 given")}</li></ul></div>
   <div class="pr"><div><em>${t("Paling bermakna", "Most meaningful")}</em><div class="v">RM139</div><div class="u">${t("sebotol", "a bottle")}</div></div><a class="btn plum" href="#tempah" data-add="reed-melur">${t("Tambah Reed Melur", "Add Jasmine Reed")}</a></div></article>
 </div></div></section>

<section class="band alt" id="produk"><div class="wrap">
 <div class="sh"><div><h2>${t("Semua produk", "All products")}</h2><p>${t("Harga tertera pada setiap gambar. Tekan Tambah untuk masukkan ke pesanan.", "Prices are on every picture. Tap Add to put it in your order.")}</p></div></div>
 <div class="grid">${P.slice().sort(byRank).map(card).join("")}</div>
</div></section>

${spinBlock()}

<section class="band" id="kenapa"><div class="wrap">
 <div class="intro" style="padding-top:0"><h2 style="font-size:clamp(32px,3.6vw,46px)">${t("Kenapa BUNGO", "Why BUNGO")}</h2></div>
 <div class="split"><img src="${PH.melur[1]}" alt="Bunga melur" loading="lazy"><div><h2>${t("Bunga yang sudah lama di rumah kita", "Flowers long at home with us")}</h2><p>${t("Melur dironce untuk pengantin, kenanga ditabur di katil pengantin, cempaka diselit pada sanggul. BUNGO membawa wangian yang sudah biasa di rumah Melayu.", "Jasmine strung for brides, ylang-ylang scattered on the bridal bed, champaca tucked in the hair. BUNGO brings scents long familiar in Malay homes.")}</p></div></div>
 <div class="split"><div><h2>${t("Setiap hembusan, satu ingatan", "Every breath, a reminder")}</h2><p>${t("Nabi ﷺ menyukai wangian dan tidak pernah menolak hadiah wangian. Setiap kotak BUNGO membawa selawat dan #AlwaysSelawat, supaya rumah yang wangi turut mengingatkan kita.", "The Prophet ﷺ loved fragrance and never refused a gift of perfume. Every BUNGO box carries a selawat and #AlwaysSelawat, so a fragrant home also reminds us.")}</p><p class="note">Sahih al-Bukhari 2582 · ${t("terjemahan disemak ustaz", "translation reviewed by an ustaz")}</p></div><img src="img/inbox-mawar.jpg" alt="Kotak BUNGO Mawar" loading="lazy"></div>
 <h3 style="font-size:28px;margin:30px 0 16px">${t("Apa kata kajian tentang bau bunga", "What studies say about flower scent")}</h3>
 <div class="studies">${FL.map(f => `<article><img src="${PH[f.k][0]}" alt="${f.bm}" loading="lazy"><div><h3>${f.bm}</h3><p>${t(f.f[0][0], f.f[0][1])}</p></div></article>`).join("")}</div>
 <p class="note" style="margin-top:12px">${t("Kajian ini tentang bau bunga, bukan tuntutan perubatan produk BUNGO.", "These studies concern the flower scents, not medical claims for BUNGO products.")}</p>
</div></section>

<section class="band" style="padding-top:0" id="infak"><div class="wrap"><div class="infak"><div>
 <span class="pill" style="background:rgba(255,255,255,.15);color:#fff">${t("Infak 10%", "10% Giving")}</span>
 <h2 style="margin:14px 0">${t("Anda pilih ke mana infak anda pergi", "You choose where your giving goes")}</h2>
 <p>${t("10% daripada harga jualan, bukan keuntungan. Pilih sekolah tahfiz, wakaf negeri melalui Majlis Agama Islam Negeri, atau anak yatim semasa membuat pesanan.", "10% of the sale price, not profit. Choose a tahfiz school, state waqf through the State Islamic Council, or orphans when you order.")}</p>
 <p style="margin:0">Reed RM139 → <b>RM13.90</b> · ${t("Set", "Set")} RM129 → <b>RM12.90</b> · Pati RM29.90 → <b>RM2.99</b></p></div><div class="n">10%</div></div></div></section>

<section class="band alt" id="tempah"><div class="wrap">
 <div class="intro" style="padding-top:0"><h2 style="font-size:clamp(32px,3.6vw,46px)">${t("Buat pesanan", "Place your order")}</h2><p>${t("Pilih produk, pilih tempat infak, isi alamat. Pasukan BUNGO akan mengesahkan dan menghantar pautan bayaran.", "Pick products, choose where your giving goes, add your address. The BUNGO team will confirm and send a payment link.")}</p></div>
 <div class="order" id="order"></div>
</div></section>

<section class="band" id="soalan"><div class="wrap" style="max-width:900px"><div class="intro" style="padding-top:0"><h2 style="font-size:clamp(30px,3.4vw,42px)">${t("Soalan lazim", "Questions")}</h2></div><div class="faq">${FAQ_HTML}</div></div></section>`; }

function orderHTML() {
 const ls = lines(), sub = subtotal(), inf = Math.round(sub * 10) / 100;
 if (doneText) return `<div class="done" style="grid-column:1/-1"><span class="pill">${t("Pesanan diterima", "Order received")}</span><h3 style="font-size:32px;margin:12px 0">${t("Terima kasih", "Thank you")}</h3><p>${t("Pasukan BUNGO akan menghubungi anda untuk pengesahan dan pautan bayaran.", "The BUNGO team will contact you to confirm and send a payment link.")}</p><pre class="order" id="otxt">${esc(doneText)}</pre><button class="btn" type="button" id="copy">${t("Salin ringkasan", "Copy summary")}</button> <button class="btn ghost" type="button" id="again">${t("Pesanan baharu", "New order")}</button></div>`;
 const row = p => `<div class="orow"${p.live ? "" : ' aria-disabled="true"'}><img src="${p.card}" alt="" style="background:${FLW[p.k].c}${p.card.includes("/box-") ? ";object-fit:contain" : ""}"><span><b>${esc(L(p.bm, p.en))}</b><small>${p.size} · ${M(p.price)}${p.was ? ` · <span class="save">${t("Jimat RM20.50", "Save RM20.50")}</span>` : ""}${p.live ? "" : " · " + L("akan datang", "coming soon")}</small></span>
  <span class="step"><button type="button" data-q="${p.id}" data-d="-1" aria-label="Kurang"${p.live ? "" : " disabled"}>−</button><output>${cart[p.id] || 0}</output><button type="button" data-q="${p.id}" data-d="1" aria-label="Tambah"${p.live ? "" : " disabled"}>+</button></span></div>`;
 const singles = ls.filter(l => l.p.type === "pati").reduce((a, l) => a + l.n, 0);
 return `<div class="olist">
  <h3>${t("Set 5 bunga", "5-flower set")}</h3>${row(PID["pati-set"])}
  <h3>${t("Pati Wangian sebotol", "Single concentrate")}</h3>${P.filter(p => p.type === "pati").map(row).join("")}
  <h3>Reed Diffuser 150 ml</h3>${P.filter(p => p.type === "reed").map(row).join("")}
  ${singles >= 5 ? `<p class="welcome" style="background:var(--plum2);border-color:#D8D2E6;margin:12px 0">${t("Anda pilih " + singles + " botol Pati Wangian. Set 5 bunga hanya RM129, jimat RM20.50.", "You picked " + singles + " concentrate bottles. The 5-flower set is only RM129, saving RM20.50.")}</p>` : ""}
  <div class="give" style="margin:18px 0"><h3 style="font-size:24px">${t("Infak anda: ", "Your giving: ")}<em>${M(inf)}</em></h3>
   <div class="cats2" id="gcat">${[["tahfiz", "Sekolah tahfiz", "Tahfiz schools"], ["wakaf", "Wakaf negeri", "State waqf"], ["yatim", "Anak yatim", "Orphans"]].map(([k, a, b]) => `<button type="button" data-cat="${k}" aria-pressed="${give.cat === k}">${t(a, b)}</button>`).join("")}</div>
   <div class="bodies" id="gbody">${INFAK[give.cat].map(r => `<label><input type="radio" name="gb" value="${esc(r[0])}"${r[0] === give.body ? " checked" : ""}><span><b>${esc(r[0])}</b><small>${esc(r[1])}</small></span></label>`).join("")}</div></div>
 </div>
 <div class="panel"><form id="co" class="done" novalidate><h3 style="font-size:26px;margin-bottom:16px">${t("Penghantaran", "Delivery")}</h3>
  <div class="form">
   <label>${t("Nama penuh", "Full name")}<input id="nm" autocomplete="name"></label>
   <label>${t("Telefon", "Phone")}<input id="ph" type="tel" autocomplete="tel"></label>
   <label class="full">${t("E-mel", "Email")}<input id="em" type="email" autocomplete="email"></label>
   <label class="full">${t("Alamat", "Address")}<textarea id="ad" rows="2" autocomplete="street-address"></textarea></label>
   <label>${t("Poskod", "Postcode")}<input id="pc" inputmode="numeric" maxlength="5" autocomplete="postal-code"></label>
   <label>${t("Negeri", "State")}<select id="st">${STATES.map(s => `<option${s === "Selangor" ? " selected" : ""}>${s}</option>`).join("")}</select></label>
  </div>
  <div class="pay" style="margin-top:14px">${[["FPX", "FPX (perbankan dalam talian)", "FPX (online banking)"], ["Kad", "Kad debit / kredit", "Debit / credit card"], ["E-dompet", "E-dompet", "E-wallet"]].map(([v, a, b], i) => `<label><input type="radio" name="pm" value="${v}"${i ? "" : " checked"}> ${t(a, b)}</label>`).join("")}</div>
  <div class="sum" style="padding:20px;margin-top:16px">
   ${ls.length ? ls.map(({p, n}) => `<div class="r2" style="font-size:16px"><span>${esc(L(p.bm, p.en))} × ${n}</span><span>${M(p.price * n)}</span></div>`).join("") : `<p class="note">${t("Belum ada produk dipilih.", "No products chosen yet.")}</p>`}
   <div class="r2" style="font-size:16px"><span>${t("Infak 10% ke", "Giving 10% to")} <small>${esc(give.body)}</small></span><span>${M(inf)}</span></div>
   <div class="r2" style="font-size:16px"><span>${t("Penghantaran", "Delivery")}</span><span id="shp">${L("Percuma", "Free")}</span></div>
   <div class="r2 t"><span>${t("Jumlah", "Total")}</span><span id="tot">${M(sub)}</span></div></div>
  <p class="err" id="err" role="alert"></p>
  <button class="btn block" type="submit">${t("Hantar pesanan", "Send order")}</button>
  <p class="note">${t("Gerbang pembayaran sedang disambungkan. Pesanan anda dirumus untuk disahkan oleh pasukan BUNGO.", "The payment gateway is being connected. Your order is summarised for the BUNGO team to confirm.")}</p></form></div>`;
}
function renderOrder() {
 badge(); const o = $("#order"); if (!o) return;
 const keep = {}; ["nm", "ph", "em", "ad", "pc", "st"].forEach(id => { const el = $("#" + id); if (el) keep[id] = el.value; });
 o.innerHTML = orderHTML();
 Object.entries(keep).forEach(([id, v]) => { const el = $("#" + id); if (el && v) el.value = v; });
 const sub = subtotal(); $("#stot").textContent = M(sub); $("#sticky").classList.toggle("on", sub > 0);
 const st = $("#st"); if (st) { const upd = () => { const s = EAST.includes(st.value) ? SHIPPING.east : SHIPPING.west; $("#shp").textContent = s ? "RM" + s : L("Percuma", "Free"); $("#tot").textContent = M(subtotal() + s); }; st.onchange = upd; upd(); }
 const co = $("#co"); if (co) co.onsubmit = e => {
  e.preventDefault(); const v = id => $(id).value.trim();
  if (!lines().length) { $("#err").textContent = L("Pilih sekurang-kurangnya satu produk.", "Choose at least one product."); return; }
  if (!v("#nm") || v("#ph").replace(/\D/g, "").length < 9 || !/^\S+@\S+\.\S+$/.test(v("#em")) || !v("#ad") || !/^\d{5}$/.test(v("#pc"))) { $("#err").textContent = L("Lengkapkan nama, telefon, e-mel, alamat dan poskod 5 digit.", "Complete your name, phone, email, address and 5-digit postcode."); return; }
  const s = EAST.includes($("#st").value) ? SHIPPING.east : SHIPPING.west, sub = subtotal();
  doneText = [L("Pesanan BUNGO (landing page)", "BUNGO order (landing page)"), ...lines().map(({p, n}) => `${p.bm} (${p.size}) x ${n} = ${M(p.price * n)}`), `${L("Penghantaran", "Delivery")}: ${s ? "RM" + s : L("Percuma", "Free")}`, `${L("Jumlah", "Total")}: ${M(sub + s)}`, `${L("Infak 10%", "Giving 10%")}: ${M(sub / 10)} → ${give.body}`, `${L("Bayaran", "Payment")}: ${$("input[name=pm]:checked").value}`, "", v("#nm"), v("#ph"), v("#em"), `${v("#ad")}, ${v("#pc")} ${$("#st").value}`].join("\n");
  if (window.HQ) HQ.hantar('bungo', 'pesanan', {nama: v("#nm"), tel: v("#ph"), emel: v("#em"), pdpa: true, data: {laman: "landing page", jumlah: sub + s, alamat: v("#ad") + ', ' + v("#pc") + ' ' + $("#st").value, ringkasan: doneText}});
  if (CHECKOUT_URL) { location.href = CHECKOUT_URL; return; }
  cart = {}; saveCart(); renderOrder(); $("#tempah").scrollIntoView();
 };
 const cp = $("#copy"); if (cp) cp.onclick = () => { try { navigator.clipboard.writeText(doneText); cp.innerHTML = t("Disalin", "Copied"); } catch (e) {} };
 const ag = $("#again"); if (ag) ag.onclick = () => { doneText = ""; renderOrder(); };
}
function renderAll() { $("#top").innerHTML = page(); mountSpin(); renderOrder(); }
document.addEventListener("click", e => {
 const a = e.target.closest("[data-add]"); if (a && !a.disabled) { add(a.dataset.add); }
 const q = e.target.closest("[data-q]"); if (q && !q.disabled) { const id = q.dataset.q; cart[id] = Math.max(0, (cart[id] || 0) + +q.dataset.d); if (!cart[id]) delete cart[id]; saveCart(); renderOrder(); }
 const c = e.target.closest("[data-cat]"); if (c) { give = {cat: c.dataset.cat, body: INFAK[c.dataset.cat][0][0]}; store.set("bungo2-give", give); renderOrder(); }
});
document.addEventListener("change", e => { if (e.target.name === "gb") { give.body = e.target.value; store.set("bungo2-give", give); renderOrder(); } });
function setLang(l) { lang = l; store.set("bungo2-lang", l); document.documentElement.dataset.l = l; document.documentElement.lang = l === "bm" ? "ms" : "en"; document.querySelectorAll("[data-lang]").forEach(b => b.setAttribute("aria-pressed", b.dataset.lang === l)); renderAll(); }
document.querySelectorAll("[data-lang]").forEach(b => b.onclick = () => setLang(b.dataset.lang));
document.documentElement.dataset.l = lang; document.querySelectorAll("[data-lang]").forEach(b => b.setAttribute("aria-pressed", b.dataset.lang === lang));
renderAll();
