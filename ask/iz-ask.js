/* iz-ask v1 — «اسأل إسلام»: مساعد كتابة وصوت بإجابات ثابتة كتبها إسلام (من غير API).
   الطبقة 1: بحث ذكي بالكلمات (توحيد حروف + جذور خفيفة + تشابه حروف).
   الطبقة 2 (اختيارية): نموذج فهم معنى صغير يشتغل في متصفح الزائر (multilingual-e5-small) — بيختار إجابة من القاعدة بس، مش بيكتب.
   التسجيل: نفس فورم عدّاد الموقع ⇐ شيت «تحليل زوار الموقع والحملات». المصدر: tasweeq-aamali/02_…/_مصدر_المساعد */
(function () {
  "use strict";
  if (window.__izAsk) return; window.__izAsk = 1;
  var KB = window.IZ_KB; if (!KB || !KB.items) return;
  var M = KB.meta, ITEMS = KB.items, BYID = {};
  ITEMS.forEach(function (it) { BYID[it.id] = it; });

  /* ---------- إعدادات ---------- */
  var LIVE = /(^|\.)islamzidan\.com$/.test(location.hostname);
  var ROOT = window.IZ_ASK_ROOT || (LIVE ? "/" : "https://islamzidan.com/");
  var WA = "966535212052", CAL = "https://cal.com/islamzidan/30min";
  var FORM = "https://docs.google.com/forms/d/e/1FAIpQLSffmkKkkLUwS8DHRgZ1iZ-Kuo5YNYjG2iu9g08En8i8Z0KoHw/formResponse";
  var VOICES = M.voices || { sa: [], eg: [] }; var DIAL = "sa";
  var EGM = /(^| )(عايز|عاوز|عايزه|ازاي|إزاي|ايه|إيه|فين|امتى|إمتى|دلوقتي|كده|بتاع|بتاعي|بتاعتي|مش|اوي|أوي|خالص|ليه|بقى|هو انا|انت فين|ابعتلك|هبعت|عشان|بردو|برضو|ماشي)( |$|[؟?!.,،])/;
  var SAM = /(^| )(وش|ايش|إيش|ابغى|أبغى|ابي|أبي|وين|كذا|الحين|زين|مره|مرة حلو|ودي|حيل|يعطيك|ابشر|أبشر|عساك|تكفى|شلون|ليش)( |$|[؟?!.,،])/;
  function dial(t) { var n = " " + String(t || "") + " "; if (EGM.test(n) && !SAM.test(n)) DIAL = "eg"; else if (SAM.test(n) && !EGM.test(n)) DIAL = "sa"; }
  var path = location.pathname;
  var SEC = (path.match(/\/(fuel|contracting|manufacturing|retail|hire)(\/|$)/) || [])[1] || "default";
  if (window.IZ_ASK_SEC) SEC = window.IZ_ASK_SEC;

  /* ---------- التسجيل ---------- */
  var NOLOG = false;
  try { NOLOG = !!localStorage.getItem("izNoCount"); } catch (e) {}
  if (navigator.webdriver || /bot\/|crawl|spider|headless|lighthouse|python-|playwright|puppeteer/i.test(navigator.userAgent || "")) NOLOG = true;
  function vid() { try { return localStorage.getItem("izvid") || ""; } catch (e) { return ""; } }
  function rc() { try { return sessionStorage.getItem("izr_cur") || ""; } catch (e) { return ""; } }
  function log(t, d) {
    if (window.izEv) try { window.izEv("ask_" + t.replace(/\s.*/, ""), { detail: String(d || "").slice(0, 90) }); } catch (e) {}
    if (!LIVE || NOLOG) { if (window.console) console.log("[iz-ask]", t, d); return; }
    try {
      var b = new URLSearchParams(); var r = rc();
      b.append("entry.1227711280", "مساعد: " + t);
      b.append("entry.1003896826", path + (r ? "?r=" + r : "") + " ~" + vid() + " | " + String(d || "").slice(0, 450));
      if (!(navigator.sendBeacon && navigator.sendBeacon(FORM, b))) fetch(FORM, { method: "POST", mode: "no-cors", body: b, keepalive: true });
    } catch (e) {}
  }

  /* ---------- النص العربي ---------- */
  function norm(s) {
    s = String(s || "").toLowerCase();
    s = s.replace(/[ً-ٰٟـ]/g, "")
      .replace(/[إأآٱ]/g, "ا").replace(/ى/g, "ي").replace(/ة/g, "ه").replace(/ؤ/g, "و").replace(/ئ/g, "ي")
      .replace(/[٠-٩]/g, function (d) { return "٠١٢٣٤٥٦٧٨٩".indexOf(d); })
      .replace(/[^ء-يa-z0-9%&.\s]/g, " ").replace(/\.(?!\d)/g, " ");
    return s.replace(/\s+/g, " ").trim();
  }
  var STOP = {};
  ("هل ما ماذا ماهو ماهي ايه ايش وش شو انا انت انتم احنا نحن في من على عن الى الي يا لو اذا هو هي هذا هذه ده دي دا دى اللي الذي التي او و ف ب ل ممكن عايز عاوز ابغى ابغي ابي اريد بدي حابب ودي طيب يعني بس كمان ايضا مع عند عندي عندك لي لك ليا ليك كده كذا كدا انه ان اني لكن بعض كل اي ازاي كيف ليه لماذا امتى متى فين وين كم قد please the a an is are do you i").split(" ").forEach(function (w) { STOP[w] = 1; });
  function stem(w) {
    if (/^[a-z0-9%&.]+$/.test(w)) return w;
    var p = ["وبال", "وال", "بال", "فال", "كال", "لل", "ال", "و", "ف", "ب", "ل"];
    for (var i = 0; i < p.length; i++) if (w.indexOf(p[i]) === 0 && w.length - p[i].length >= 3) { w = w.slice(p[i].length); break; }
    var s = ["كما", "هما", "تين", "ات", "ين", "ون", "ها", "هم", "كم", "كن", "نا", "ني", "يه", "يا", "ه", "ي", "ك", "ا"];
    for (var j = 0; j < s.length; j++) if (w.length - s[j].length >= 3 && w.slice(-s[j].length) === s[j]) { w = w.slice(0, -s[j].length); break; }
    return w;
  }
  var SYN = { "تسعيره": "سعر", "تسعير": "سعر", "اسعار": "سعر", "سعار": "سعر", "غالي": "سعر", "غاليه": "سعر", "رخيص": "سعر", "تكاليف": "تكلف", "تكلفه": "تكلف", "مشاريع": "مشروع", "مشار": "مشروع", "فواتير": "فاتور", "فاتوره": "فاتور", "اصناف": "صنف", "بيانات": "بيان", "معلومات": "بيان", "ملفات": "ملف", "مصروفات": "مصروف", "مصاريف": "مصروف", "مصروف": "مصروف", "ارباح": "ربح", "مبيعات": "مبيع", "داشبورد": "لوح", "لوحه": "لوح", "dashboard": "لوح", "سنين": "سن", "سنوات": "سن", "سنه": "سن", "محطات": "محط", "محطه": "محط", "مصانع": "مصنع", "شركات": "شرك", "شركه": "شرك" };
  function toks(s) {
    var out = [];
    norm(s).split(" ").forEach(function (w) { if (w && !STOP[w] && (w.length > 1 || /\d/.test(w))) { var x = SYN[w] || stem(w); out.push(SYN[x] || x); } });
    return out;
  }
  function grams(s) {
    var t = " " + norm(s).replace(/\s+/g, " ") + " ", g = {};
    for (var i = 0; i < t.length - 2; i++) g[t.substr(i, 3)] = 1;
    return g;
  }
  function jac(a, b) { var n = 0, u = 0, k; for (k in a) { u++; if (b[k]) n++; } for (k in b) if (!a[k]) u++; return u ? n / u : 0; }
  function lev1(a, b) { // مسافة تعديل ≤ 1
    if (Math.abs(a.length - b.length) > 1) return false;
    var i = 0, j = 0, e = 0;
    while (i < a.length && j < b.length) { if (a[i] === b[j]) { i++; j++; continue; } if (++e > 1) return false; if (a.length > b.length) i++; else if (b.length > a.length) j++; else { i++; j++; } }
    return e + (a.length - i) + (b.length - j) <= 1;
  }
  function tokEq(a, b) {
    if (a === b) return 1;
    if (a.length >= 4 && b.length >= 4 && (a.indexOf(b) === 0 || b.indexOf(a) === 0)) return 0.85;
    if (a.length >= 5 && b.length >= 5 && lev1(a, b)) return 0.75;
    return 0;
  }

  /* ---------- الفهرس ---------- */
  var DOCS = [], DF = {}, ND = 0;
  ITEMS.forEach(function (it) {
    [it.q].concat(it.v || []).forEach(function (txt) {
      var t = toks(txt); if (!t.length) return;
      DOCS.push({ id: it.id, t: t, g: grams(txt), n: norm(txt) }); ND++;
      var seen = {}; t.forEach(function (w) { if (!seen[w]) { seen[w] = 1; DF[w] = (DF[w] || 0) + 1; } });
    });
  });
  function idf(w) { return Math.log(1 + ND / (1 + (DF[w] || 0))); }
  function kwSearch(q) {
    var qt = toks(q), qg = grams(q), qn = norm(q), best = {};
    if (!qt.length && !qn) return [];
    var qw = 0; qt.forEach(function (w) { qw += idf(w); });
    DOCS.forEach(function (d) {
      var hit = 0, cov = 0;
      qt.forEach(function (w) { var m = 0; d.t.forEach(function (x) { var e = tokEq(w, x); if (e > m) m = e; }); hit += m * idf(w); });
      d.t.forEach(function (x) { var m = 0; qt.forEach(function (w) { var e = tokEq(w, x); if (e > m) m = e; }); cov += m; });
      var a = qw ? hit / qw : 0, c = d.t.length ? cov / d.t.length : 0;
      var s = 0.55 * a + 0.25 * c + 0.2 * jac(qg, d.g);
      if (d.n.length >= 4 && (" " + qn + " ").indexOf(" " + d.n + " ") > -1) s = Math.max(s, 0.8 + 0.1 * Math.min(1, d.n.length / 15));
      if (!best[d.id] || s > best[d.id]) best[d.id] = s;
    });
    return Object.keys(best).map(function (k) { return { id: k, s: best[k] }; }).sort(function (x, y) { return y.s - x.s; });
  }

  /* ---------- الطبقة 2: نموذج فهم المعنى (اختياري، في Web Worker عشان الصفحة ماتعلّقش) ---------- */
  var SEM = { st: 0, w: null, n: 0, cb: {} }; // st: 0 لم يبدأ، 1 بيحمّل، 2 جاهز، -1 متاح
  function semOK() {
    var c = navigator.connection || {};
    if (c.saveData || /2g/.test(c.effectiveType || "")) return false;
    if (navigator.deviceMemory && navigator.deviceMemory < 4) return false;
    return !!window.WebAssembly && !!window.Worker && !window.IZ_ASK_NOSEM;
  }
  var WCODE = "var ext=null,vec=null;self.onmessage=async function(e){var m=e.data;try{if(m.t==='init'){var T=await import('https://cdn.jsdelivr.net/npm/@huggingface/transformers@3.1.2');ext=await T.pipeline('feature-extraction','Xenova/multilingual-e5-small',{dtype:'q8'});vec=[];for(var j=0;j<m.docs.length;j+=8){var o=await ext(m.docs.slice(j,j+8),{pooling:'mean',normalize:true});var d=o.dims[1];for(var i=0;i<o.dims[0];i++)vec.push(o.data.slice(i*d,(i+1)*d));}self.postMessage({t:'ready'});}else if(m.t==='q'){var q=await ext(['query: '+m.q],{pooling:'mean',normalize:true});var v=q.data;var r=vec.map(function(w,i){var s=0;for(var k=0;k<w.length;k++)s+=w[k]*v[k];return s});self.postMessage({t:'r',id:m.id,r:r});}}catch(err){self.postMessage({t:'err',id:m.id,e:String(err)})}};";
  function semLoad() {
    if (SEM.st || !semOK()) return;
    SEM.st = 1;
    try {
      SEM.w = new Worker(URL.createObjectURL(new Blob([WCODE], { type: "text/javascript" })), { type: "module" });
      SEM.w.onmessage = function (e) {
        var m = e.data;
        if (m.t === "ready") { SEM.st = 2; log("نموذج جاهز", ""); }
        else if (m.t === "r" && SEM.cb[m.id]) { SEM.cb[m.id](m.r); delete SEM.cb[m.id]; }
        else if (m.t === "err") { if (SEM.st === 1) SEM.st = -1; if (SEM.cb[m.id]) { SEM.cb[m.id](null); delete SEM.cb[m.id]; } }
      };
      SEM.w.onerror = function () { SEM.st = -1; };
      SEM.w.postMessage({ t: "init", docs: ITEMS.map(function (it) { return "passage: " + it.q + " | " + (it.v || []).join(" | "); }) });
    } catch (e) { SEM.st = -1; }
  }
  function semSearch(q) {
    if (SEM.st !== 2) return Promise.resolve(null);
    return new Promise(function (res) {
      var id = ++SEM.n, done = false;
      SEM.cb[id] = function (r) { if (done) return; done = true; res(r ? r.map(function (s, i) { return { id: ITEMS[i].id, s: s }; }).sort(function (a, b) { return b.s - a.s; }) : null); };
      setTimeout(function () { if (!done) { done = true; delete SEM.cb[id]; res(null); } }, 4000);
      SEM.w.postMessage({ t: "q", id: id, q: q });
    });
  }

  /* ---------- الإجراءات (الأزرار تحت كل إجابة) ---------- */
  var LAST_Q = "", HIST = [];
  function waLink(extra) {
    var t = "السلام عليكم أستاذ إسلام، " + (extra || ("عندي سؤال: " + (LAST_Q || "")));
    return "https://wa.me/" + WA + "?text=" + encodeURIComponent(t);
  }
  var LIVE_NAMES = { complex: "مجمع المحطة والماركت", fuel: "محطة الوقود", contracting: "المقاولات", factory: "الفروع الصناعية", pl: "قوائم الدخل", callcenter: "مركز الاتصال", sales: "المبيعات", invoices: "محوّل الفواتير", mutabiq: "مُطابق", vat: "صانع الإقرار", office: "المكتب المالي", legal: "مكتب المحاماة", gold: "محفظة الذهب" };
  var SEC_AR = { fuel: "محطات الوقود", contracting: "المقاولات", manufacturing: "المصانع", retail: "التجزئة" };
  function act(code) {
    var p = code.split(":"), k = p[0], v = p[1];
    switch (k) {
      case "free": return { t: "اطلب التحليل المجاني", h: waLink("أريد التحليل المجاني لسؤال واحد من بياناتي." + (LAST_Q ? " سؤالي: " + LAST_Q : "")), main: 1 };
      case "quote": return { t: "اطلب عرض سعر خلال 24 ساعة", h: waLink("أريد عرض سعر." + (SEC_AR[SEC] ? " القطاع: " + SEC_AR[SEC] + "." : "") + " التفاصيل: "), main: 1 };
      case "wa": return { t: "اسأل إسلام على واتساب", h: waLink(), wa: 1 };
      case "hire_wa": return { t: "راسلني بخصوص الوظيفة", h: waLink("بخصوص فرصة وظيفية: " + (LAST_Q || "")), wa: 1 };
      case "cal": return { t: "احجز مكالمة 30 دقيقة", h: CAL };
      case "case": return { t: "حمّل دراسة الحالة PDF", h: ROOT + "media/" + v + "_case_study_ar.pdf" };
      case "live": return { t: "جرّب " + (LIVE_NAMES[v] || "النسخة الحية"), h: ROOT + "live/" + v + ".html" };
      case "page": return v === "services" ? { t: "شاهد الباقات", h: ROOT + "#services" } : { t: "صفحة " + (SEC_AR[v] || v), h: ROOT + v + "/" };
      case "link": return { t: { "/#ba": "شاهد قبل وبعد", "/#works": "شاهد أعمالي", "/#cases": "دراسات الحالة", "/#tools": "الأدوات", "/#skills": "مهاراتي", "/#services": "الباقات" }[v] || "افتح", h: ROOT + v.replace(/^\//, "") };
      case "demos": return { t: "شاهد أعمالي", h: ROOT + "#works" };
      case "hire": return { t: "ملفي المهني للتوظيف", h: ROOT + "hire/" };
      case "cv": return { t: "حمّل السيرة PDF", h: ROOT + "cv/Islam_Mohamed_Ahmed_CV.pdf" };
      case "license": return { t: "اطلب النسخة الكاملة", h: waLink("أريد النسخة الكاملة من أداة: "), wa: 1 };
    }
    return null;
  }

  /* ---------- الصوت ---------- */
  var SPEAK = false, AUD = null;
  function plain(html) { var d = document.createElement("div"); d.innerHTML = html.replace(/<br\s*\/?>/g, "، "); return d.textContent.replace(/\(الحالة من مشروع.*?\)/, "").replace(/[•⇐]/g, "،").replace(/\s+/g, " "); }
  function stopVoice() { try { if (AUD) { AUD.pause(); AUD = null; } speechSynthesis && speechSynthesis.cancel(); } catch (e) {} }
  function speak(it, btn) {
    stopVoice();
    if ((VOICES[DIAL] || []).indexOf(it.id) > -1) {
      AUD = new Audio(ROOT + "ask/voice/" + DIAL + "/" + it.id + ".mp3"); AUD.play().catch(function () {}); log("استماع", it.id + " (Leda " + DIAL + ")"); return;
    }
    if (!window.speechSynthesis) return;
    var u = new SpeechSynthesisUtterance(it["s_" + DIAL] || it.s_sa || plain(it.a)); u.lang = DIAL === "eg" ? "ar-EG" : "ar-SA"; u.rate = 1;
    var vs = speechSynthesis.getVoices().filter(function (v) { return /^ar/i.test(v.lang); });
    var RG = DIAL === "eg" ? /EG/i : /SA/i;
    var pick = vs.filter(function (v) { return RG.test(v.lang) && /female|Zariyah|Hoda|Laila|Salma|Amira|Mariam|أنثى/i.test(v.name); })[0] || vs.filter(function (v) { return RG.test(v.lang); })[0] || vs[0];
    if (pick) u.voice = pick;
    speechSynthesis.speak(u); log("استماع", it.id + " (صوت المتصفح)");
  }
  var REC = window.SpeechRecognition || window.webkitSpeechRecognition;

  /* ---------- الواجهة ---------- */
  var css = "\
.iza-l{position:fixed;left:18px;bottom:82px;z-index:9990;width:62px;height:62px;border-radius:50%;border:2px solid #e8c47a;padding:0;cursor:pointer;background:#0a2a3e;box-shadow:0 10px 30px rgba(0,0,0,.45);transition:transform .2s}\
.iza-l:hover{transform:scale(1.06)}.iza-l img{width:100%;height:100%;border-radius:50%;object-fit:cover;display:block}\
.iza-l:after{content:'';position:absolute;inset:-6px;border-radius:50%;border:2px solid rgba(232,196,122,.6);animation:izap 2.2s infinite}\
.iza-dot{position:absolute;right:2px;bottom:2px;width:14px;height:14px;border-radius:50%;background:#25D366;border:2px solid #0a2a3e}\
@keyframes izap{0%{transform:scale(.95);opacity:1}100%{transform:scale(1.35);opacity:0}}\
.iza-t{position:fixed;left:18px;bottom:156px;z-index:9990;max-width:260px;background:#fff;color:#0a2a3e;padding:12px 34px 12px 14px;border-radius:16px 16px 16px 4px;font:700 14px/1.6 Cairo,Tahoma,sans-serif;direction:rtl;box-shadow:0 12px 30px rgba(0,0,0,.35);cursor:pointer;animation:izin .35s ease}\
.iza-t b{color:#0d6b9a}.iza-tx{position:absolute;top:4px;right:8px;border:0;background:none;color:#7aa9c4;font-size:18px;cursor:pointer}\
@keyframes izin{from{opacity:0;transform:translateY(10px)}to{opacity:1;transform:none}}\
.iza-p{position:fixed;left:18px;bottom:18px;z-index:9991;width:380px;max-width:calc(100vw - 24px);height:600px;max-height:calc(100vh - 36px);display:flex;flex-direction:column;background:#071824;color:#eef4f8;border:1px solid rgba(232,196,122,.4);border-radius:20px;box-shadow:0 24px 60px rgba(0,0,0,.55);font:15px/1.75 Cairo,Tahoma,sans-serif;direction:rtl;overflow:hidden;animation:izin .3s ease}\
.iza-h{display:flex;align-items:center;gap:10px;padding:12px 14px;background:linear-gradient(135deg,#0d3550,#0a2a3e);border-bottom:1px solid rgba(232,196,122,.25)}\
.iza-h img{width:44px;height:44px;border-radius:50%;object-fit:cover;border:2px solid #e8c47a}\
.iza-h .n{font-weight:800;font-size:16px;line-height:1.3}.iza-h .s{font-size:11.5px;color:#9ec5dc;line-height:1.4}\
.iza-h .s i{display:inline-block;width:8px;height:8px;border-radius:50%;background:#25D366;margin-left:5px;vertical-align:middle}\
.iza-hb{margin-right:auto;display:flex;gap:4px}.iza-hb button{width:34px;height:34px;border-radius:10px;border:1px solid rgba(255,255,255,.15);background:rgba(255,255,255,.06);color:#eef4f8;cursor:pointer;font-size:16px}\
.iza-hb button.on{background:#e8c47a;color:#071824;border-color:#e8c47a}\
.iza-m{flex:1;overflow-y:auto;padding:14px 12px;display:flex;flex-direction:column;gap:10px;scroll-behavior:smooth}\
.iza-b{max-width:88%;padding:10px 13px;border-radius:16px;word-wrap:break-word}\
.iza-b.bot{align-self:flex-start;background:rgba(255,255,255,.08);border:1px solid rgba(255,255,255,.1);border-top-right-radius:4px}\
.iza-b.me{align-self:flex-end;background:#0d6b9a;border-top-left-radius:4px}\
.iza-b b{color:#e8c47a}.iza-acts{display:flex;flex-wrap:wrap;gap:6px;margin-top:8px}\
.iza-acts a{display:inline-block;padding:6px 11px;border-radius:999px;border:1px solid rgba(232,196,122,.55);color:#e8c47a;text-decoration:none;font-size:13px;font-weight:700;line-height:1.5}\
.iza-acts a.iza-main{background:#e8c47a;color:#071824}.iza-acts a.iza-wa{background:#25D366;border-color:#25D366;color:#fff}\
.iza-f{display:flex;gap:4px;align-items:center;margin-top:6px;font-size:12px;color:#7aa9c4}\
.iza-f button{border:0;background:none;cursor:pointer;font-size:15px;padding:2px 5px;border-radius:8px;color:#9ec5dc;filter:grayscale(.3)}.iza-f button:hover{background:rgba(255,255,255,.08)}\
.iza-f button.sel{background:rgba(232,196,122,.25)}\
.iza-c{display:flex;gap:6px;overflow-x:auto;padding:8px 12px 2px;scrollbar-width:none}.iza-c::-webkit-scrollbar{display:none}\
.iza-c button{flex:0 0 auto;padding:6px 12px;border-radius:999px;border:1px solid rgba(26,163,232,.45);background:rgba(26,163,232,.1);color:#eef4f8;font-weight:600;font-size:13px;line-height:1.5;font-family:inherit;cursor:pointer;white-space:nowrap}\
.iza-i{display:flex;gap:6px;align-items:flex-end;padding:8px 10px 6px}\
.iza-i textarea{flex:1;resize:none;height:44px;max-height:96px;padding:10px 12px;border-radius:14px;border:1px solid rgba(255,255,255,.2);background:rgba(255,255,255,.06);color:#eef4f8;font-size:15px;line-height:1.5;font-family:inherit;outline:none}\
.iza-i textarea:focus{border-color:#e8c47a}\
.iza-i button{width:44px;height:44px;flex:0 0 44px;border-radius:14px;border:0;cursor:pointer;font-size:18px;display:flex;align-items:center;justify-content:center}\
.iza-mic{background:rgba(255,255,255,.1);color:#eef4f8}.iza-mic.rec{background:#ef5350;animation:izr 1s infinite}\
@keyframes izr{50%{opacity:.6}}.iza-go{background:#e8c47a;color:#071824}\
.iza-pv{font-size:11px;color:#7aa9c4;text-align:center;padding:0 10px 8px}\
.iza-ty{display:inline-flex;gap:4px;padding:4px 2px}.iza-ty i{width:7px;height:7px;border-radius:50%;background:#9ec5dc;animation:izty 1s infinite}\
.iza-ty i:nth-child(2){animation-delay:.15s}.iza-ty i:nth-child(3){animation-delay:.3s}@keyframes izty{50%{transform:translateY(-5px);opacity:.5}}\
.iza-form{display:flex;flex-direction:column;gap:6px;margin-top:8px}.iza-form input{padding:9px 11px;border-radius:10px;border:1px solid rgba(255,255,255,.22);background:rgba(255,255,255,.06);color:#eef4f8;font-size:14px;font-family:inherit}\
.iza-form button{padding:9px;border-radius:10px;border:0;background:#e8c47a;color:#071824;font-weight:800;font-size:14px;font-family:inherit;cursor:pointer}\
body.iza-on .wa{display:none!important}@media(max-width:560px){.iza-p{left:0;right:0;bottom:0;width:100%;max-width:100%;height:100%;max-height:100%;border-radius:0;border:0}.iza-l{left:14px;bottom:84px;width:56px;height:56px}.iza-t{left:14px;bottom:150px}}";
  var st = document.createElement("style"); st.textContent = css; document.head.appendChild(st);
  var AV = window.IZ_ASK_AVATAR || (ROOT + "media/me.jpg");

  var L = document.createElement("button");
  L.className = "iza-l"; L.setAttribute("aria-label", "اسأل إسلام");
  L.innerHTML = '<img src="' + AV + '" alt="إسلام زيدان"><span class="iza-dot"></span>';
  document.body.appendChild(L);

  var P = null, MB, CH, TA, MIC, SPK, OPENED = false, NQ = 0, LEAD = false, MISSES = 0, TEASE = null;

  function el(tag, cls, html) { var e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; }
  function scroll() { MB.scrollTop = MB.scrollHeight; }

  function build() {
    P = el("div", "iza-p"); P.setAttribute("role", "dialog"); P.setAttribute("aria-label", "اسأل إسلام");
    P.innerHTML = '<div class="iza-h"><img src="' + AV + '" alt=""><div><div class="n">' + (M.name || "إسلام زيدان") + '</div><div class="s"><i></i>' + M.sub + '</div></div><div class="iza-hb"><button class="iza-spk" title="شغّل الصوت: الردود تتقال لك" aria-label="الصوت">🔈</button><button class="iza-x" title="إغلاق" aria-label="إغلاق">✕</button></div></div>'
      + '<div class="iza-m" aria-live="polite"></div><div class="iza-c"></div>'
      + '<div class="iza-i"><button class="iza-mic" title="اسأل بصوتك" aria-label="اسأل بصوتك">🎤</button><textarea rows="1" placeholder="اكتب سؤالك… أو اضغط 🎤 وتكلم"></textarea><button class="iza-go" aria-label="إرسال">➤</button></div>'
      + '<div class="iza-pv">' + M.privacy + '</div>';
    document.body.appendChild(P);
    MB = P.querySelector(".iza-m"); CH = P.querySelector(".iza-c"); TA = P.querySelector("textarea"); MIC = P.querySelector(".iza-mic"); SPK = P.querySelector(".iza-spk");
    P.querySelector(".iza-x").onclick = close;
    P.querySelector(".iza-go").onclick = function () { send(TA.value); };
    TA.addEventListener("keydown", function (e) { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); send(TA.value); } });
    TA.addEventListener("input", function () { TA.style.height = "44px"; TA.style.height = Math.min(96, TA.scrollHeight) + "px"; });
    var GREETED = false;
    SPK.onclick = function () { SPEAK = !SPEAK; if (SPEAK && !GREETED && (VOICES[DIAL] || []).indexOf("hi_0") > -1) { GREETED = true; stopVoice(); AUD = new Audio(ROOT + "ask/voice/" + DIAL + "/hi_0.mp3"); AUD.play().catch(function () {}); } SPK.classList.toggle("on", SPEAK); SPK.textContent = SPEAK ? "🔊" : "🔈"; if (!SPEAK) stopVoice(); log("الصوت", SPEAK ? "تشغيل" : "إيقاف"); };
    if (!REC) MIC.style.display = "none"; else MIC.onclick = listen;
    MB.addEventListener("click", function (e) {
      var a = e.target.closest && e.target.closest("a[href]"); if (a) log("ضغط", a.textContent.trim() + " ⇐ " + (a.dataset.q || ""));
    });
    botSay(M.hello[SEC] || M.hello["default"], null, true);
    chips(M.chips[SEC] || M.chips["default"]);
  }
  function open(src) {
    if (TEASE) { TEASE.remove(); TEASE = null; }
    if (!P) build(); P.style.display = "flex"; L.style.display = "none"; document.body.classList.add("iza-on");
    if (!OPENED) { OPENED = true; log("فتح", src || "زر"); }
    setTimeout(function () { if (innerWidth > 560) TA.focus(); }, 200);
  }
  function close() { P.style.display = "none"; L.style.display = ""; document.body.classList.remove("iza-on"); stopVoice(); }
  L.onclick = function () { open("زر"); };

  function chips(ids) {
    CH.innerHTML = "";
    (ids || []).forEach(function (id) {
      var it = BYID[id]; if (!it) return;
      var b = el("button", "", it.q); b.onclick = function () { send(it.q, id); }; CH.appendChild(b);
    });
  }
  function typing() { var t = el("div", "iza-b bot", '<span class="iza-ty"><i></i><i></i><i></i></span>'); MB.appendChild(t); scroll(); return t; }

  function botSay(html, it, plainMsg, acts) {
    var b = el("div", "iza-b bot", html);
    if (acts && acts.length) {
      var w = el("div", "iza-acts");
      acts.forEach(function (c) { var a = act(c); if (!a) return; var x = el("a", (a.main ? "iza-main" : "") + (a.wa ? " iza-wa" : ""), a.t); x.href = a.h; x.target = "_blank"; x.rel = "noopener"; x.dataset.q = it ? it.id : ""; w.appendChild(x); });
      b.appendChild(w);
    }
    if (it && !plainMsg) {
      var f = el("div", "iza-f", '<button class="up" title="مفيدة">👍</button><button class="dn" title="غير مفيدة">👎</button>' + (window.speechSynthesis || (VOICES.sa || []).indexOf(it.id) > -1 ? '<button class="sp" title="اسمع الرد">▶ اسمع الرد</button>' : ""));
      f.querySelector(".up").onclick = function () { this.classList.add("sel"); this.nextSibling.classList.remove("sel"); log("رأي 👍", it.id); };
      f.querySelector(".dn").onclick = function () { this.classList.add("sel"); this.previousSibling.classList.remove("sel"); log("رأي 👎", it.id + " | س: " + LAST_Q); askMissing(it); };
      var sp = f.querySelector(".sp"); if (sp) sp.onclick = function () { speak(it); };
      b.appendChild(f);
    }
    MB.appendChild(b); scroll(); return b;
  }
  function askMissing(it) {
    var b = botSay((DIAL === "eg" ? 'معلش إن الإجابة ماكفّتش. إيه اللي كان ناقص؟ اكتبه هنا وهيوصل لإسلام على طول:' : 'آسفة إن الإجابة ما كفّت. وش اللي كان ناقص؟ اكتبه هنا ويوصل لإسلام على طول:') + '<div class="iza-form"><input placeholder="مثلاً: أريد رقماً تقريبياً للسعر"><button>أرسل لإسلام</button></div>', null, true);
    var i = b.querySelector("input"), s = b.querySelector("button");
    s.onclick = function () { var v = i.value.trim(); if (!v) return; log("الناقص", it.id + " | " + v); b.querySelector(".iza-form").outerHTML = DIAL === "eg" ? "<div>وصلت، شكراً! وإسلام هيضيفها للإجابة. ولو حابب رد شخصي دلوقتي:</div>" : "<div>وصلت، شكراً لك! وإسلام بيضيفها للإجابة. وإذا تبي رد شخصي الحين:</div>"; botSay("", null, true, ["wa"]); };
  }
  function leadCard() {
    if (LEAD) return; LEAD = true;
    var b = botSay((DIAL === "eg" ? 'تحب إسلام يرد عليك <b>بنفسه</b> بخصوص شركتك؟ سيب رقم واتساب أو إيميل، ويكلمك خلال 24 ساعة:' : 'تبي إسلام يرد عليك <b>بنفسه</b> بخصوص شركتك؟ اترك رقم واتساب أو إيميل، ويتواصل معك خلال 24 ساعة:') + '<div class="iza-form"><input class="nm" placeholder="الاسم والشركة (اختياري)"><input class="ct" placeholder="واتساب أو البريد" inputmode="email"><button>أرسل</button></div>', null, true);
    var nm = b.querySelector(".nm"), ct = b.querySelector(".ct");
    b.querySelector("button").onclick = function () {
      var c = ct.value.trim();
      if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(c) && !/^\+?[\d\s-]{8,}$/.test(c)) { ct.style.borderColor = "#ef5350"; ct.focus(); return; }
      log("تواصل", "✉ " + c + (nm.value.trim() ? " | " + nm.value.trim() : "") + " | أسئلته: " + HIST.slice(-5).join(" / "));
      b.querySelector(".iza-form").outerHTML = "<div>✓ وصلت لإسلام، ويتواصل معك خلال 24 ساعة إن شاء الله.</div>";
    };
  }

  function txt(it) { var t = it["s_" + DIAL] || it.s_sa; return t ? t.replace(/[<>&]/g, function (c) { return { "<": "&lt;", ">": "&gt;", "&": "&amp;" }[c]; }) : it.a; }
  function answer(it, how, q) {
    var t = typing();
    log("رد", it.id + " | " + plain(txt(it)).slice(0, 280));
    setTimeout(function () {
      t.remove();
      botSay(txt(it), it, false, it.act);
      chips(it.next && it.next.length ? it.next : (M.chips[SEC] || M.chips["default"]));
      if (SPEAK) speak(it);
      NQ++;
      if (!LEAD && (NQ >= 3 || /^(price|quote|free|how_start|fuel_free|con_free|call)$/.test(it.id) && NQ >= 2)) setTimeout(leadCard, 900);
    }, 450 + Math.min(900, txt(it).length * 3));
  }
  function suggest(list, q, how) {
    var t = typing();
    setTimeout(function () {
      t.remove();
      var b = botSay(DIAL === "eg" ? "أظنك تقصد حاجة من دول:" : "أظنك تقصد وحدة من هذي:", null, true);
      var w = el("div", "iza-acts");
      list.forEach(function (r) { var it = BYID[r.id]; var a = el("a", "", it.q); a.href = "#"; a.onclick = function (e) { e.preventDefault(); log("اختار اقتراح", it.id + " | س: " + q); answer(it); }; w.appendChild(a); });
      b.appendChild(w); scroll();
    }, 500);
  }
  function miss(q) {
    MISSES++;
    var t = typing();
    setTimeout(function () { t.remove(); botSay(typeof M.miss === "object" ? (M.miss[DIAL] || M.miss.sa) : M.miss, null, true, ["wa", "cal"]); chips(M.chips[SEC] || M.chips["default"]); if (MISSES >= 2) leadCard(); }, 700);
  }

  function send(text, forcedId, byVoice) {
    text = String(text || "").trim(); if (!text) return;
    TA.value = ""; TA.style.height = "44px"; stopVoice();
    MB.appendChild(el("div", "iza-b me", text.replace(/[<>&]/g, function (c) { return { "<": "&lt;", ">": "&gt;", "&": "&amp;" }[c]; })));
    scroll(); LAST_Q = text.slice(0, 200); HIST.push(LAST_Q); if (!forcedId) dial(text); setTimeout(semLoad, 1500);
    if (byVoice && !SPEAK) { SPEAK = true; SPK.classList.add("on"); SPK.textContent = "🔊"; }
    if (forcedId) { log("سؤال", "زر: " + forcedId); answer(BYID[forcedId]); return; }
    var kw = kwSearch(text), top = kw[0] || { s: 0 }, via = byVoice ? "صوت" : "كتابة";
    if (top.s >= 0.5 && (!kw[1] || top.s - kw[1].s >= 0.04 || top.s >= 0.7)) {
      log("سؤال", "س: " + text + " ⇐ " + top.id + " (كلمات " + top.s.toFixed(2) + " · " + via + " · " + DIAL + ")"); answer(BYID[top.id]); return;
    }
    semSearch(text).then(function (sm) {
      var s0 = sm && sm[0];
      if (s0 && s0.s >= 0.87 && (!sm[1] || s0.s - sm[1].s >= 0.008)) {
        log("سؤال", "س: " + text + " ⇐ " + s0.id + " (نموذج " + s0.s.toFixed(3) + " · كلمات " + top.s.toFixed(2) + " · " + via + ")"); answer(BYID[s0.id]); return;
      }
      var cand = [];
      if (sm) sm.slice(0, 3).forEach(function (r) { if (r.s >= 0.845 && r.s >= s0.s - 0.012) cand.push(r); });
      kw.slice(0, 3).forEach(function (r) { if (r.s >= 0.3 && !cand.some(function (c) { return c.id === r.id; })) cand.push(r); });
      if (cand.length) { log("سؤال", "س: " + text + " ⇐ اقتراحات " + cand.slice(0, 3).map(function (c) { return c.id; }).join("،") + " (كلمات " + top.s.toFixed(2) + (s0 ? " · نموذج " + s0.s.toFixed(3) : "") + " · " + via + ")"); suggest(cand.slice(0, 3), text); return; }
      log("بدون إجابة", "س: " + text + " (كلمات " + top.s.toFixed(2) + (s0 ? " · نموذج " + s0.s.toFixed(3) : "") + " · " + via + ")"); miss(text);
    });
  }

  function listen() {
    stopVoice();
    var r = new REC(); r.lang = "ar-SA"; r.interimResults = true; r.maxAlternatives = 1;
    var fin = "";
    MIC.classList.add("rec"); TA.placeholder = "أسمعك… تكلم الآن";
    r.onresult = function (e) { var s = ""; for (var i = 0; i < e.results.length; i++) s += e.results[i][0].transcript; TA.value = s; fin = s; };
    r.onerror = function (e) { MIC.classList.remove("rec"); TA.placeholder = "لم أسمع جيداً، جرّب مرة أخرى أو اكتب سؤالك"; log("مايك خطأ", e.error || ""); };
    r.onend = function () { MIC.classList.remove("rec"); TA.placeholder = "اكتب سؤالك… أو اضغط 🎤 وتكلم"; if (fin.trim()) send(fin, null, true); };
    try { r.start(); } catch (e) { MIC.classList.remove("rec"); }
  }

  /* ---------- الجذب: فقاعة ترحيب بعد ثوانٍ (مرة في الجلسة) ---------- */
  var seen = false; try { seen = !!sessionStorage.getItem("izaT"); } catch (e) {}
  if (!seen && !window.IZ_ASK_NOTEASE) setTimeout(function () {
    if (OPENED || document.visibilityState === "hidden") return;
    try { sessionStorage.setItem("izaT", 1); } catch (e) {}
    TEASE = el("div", "iza-t", (M.teaser[SEC] || M.teaser["default"]) + '<button class="iza-tx" aria-label="إغلاق">×</button>');
    TEASE.onclick = function (e) { if (e.target.className === "iza-tx") { TEASE.remove(); TEASE = null; log("فقاعة أُغلقت", SEC); return; } open("فقاعة"); };
    document.body.appendChild(TEASE);
    log("فقاعة ظهرت", SEC);
  }, window.IZ_ASK_TEASE_MS || 9000);

  window.izAsk = { open: open, search: kwSearch, norm: norm, toks: toks, sem: function () { return SEM.st; } };
})();
