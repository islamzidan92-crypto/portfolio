/* iz-trial.js — قفل النسخة التجريبية لأدوات islamzidan.com (قرار إسلام 01-12: الملف الكامل على واتساب بس)
   الاستخدام: <script src="lib/iz-trial.js" data-tool="vat" data-name="صانع الإقرار الضريبي الشهري" [data-mask="ورقة,ورقة"] [data-rows="10"] [data-notrial="1"] [data-lang="en"]></script>
   - التجربة على الشاشة مفتوحة بالكامل.
   - تصدير Excel ⇒ نافذة: «ابعتلي الملف الكامل على واتساب» (رسالة جاهزة فيها ملخص التجربة، والزائر يبعت ملفاته في نفس المحادثة)
     + «حمّل ملف تجريبي» (أول N صفوف من كل ورقة + علامة «نسخة تجريبية»، والأوراق في data-mask أرقامها مقفولة).
   - data-notrial: مفيش ملف تجريبي خالص (المحوّل) — الأداة تنادي IZTrial.request(ملخص) بدل التصدير.
   - مفيش ملف كامل بيتحمّل من الموقع أبداً. تصدير CSV مقفول. */
(function () {
  var me = document.currentScript || {};
  var ds = me.dataset || {};
  var TOOL = ds.tool || 'tool', NAME = ds.name || document.title;
  var MASK = (ds.mask || '').split(',').map(function (x) { return x.trim(); }).filter(Boolean);
  var EN = (ds.lang || document.documentElement.lang || 'ar').toLowerCase().indexOf('en') === 0;
  var ROWS = +(ds.rows || 10), NOTRIAL = ds.notrial === '1';
  var PHONE = '966535212052';
  function waLink(summary) {
    var t = EN
      ? 'Hello Islam, I tried "' + NAME + '" on your website' + (summary ? ' (' + summary + ')' : '') + ' and I would like the full Excel file. I will send you my files here.'
      : 'السلام عليكم أستاذ إسلام، جرّبت «' + NAME + '» على موقعك' + (summary ? ' (' + summary + ')' : '') + ' وعايز ملف Excel الكامل. هبعتلك ملفاتي هنا.';
    return 'https://wa.me/' + PHONE + '?text=' + encodeURIComponent(t);
  }
  var BUY = 'https://wa.me/' + PHONE + '?text=' + encodeURIComponent(EN
    ? 'Hello, I tried "' + NAME + '" on your website and I would like the full version for my company. What is the price and how do I pay?'
    : 'مرحباً، جرّبت «' + NAME + '» على موقعك وأريد النسخة الكاملة لشركتي. ما السعر وطريقة الدفع؟');
  var T = EN ? {
    bar: 'Trial version: try it freely — the full Excel file reaches you on WhatsApp.', full: '🔑 Get the full version',
    h: 'Get the Excel file', wa: '💬 Send me the full file on WhatsApp',
    waP: 'A ready message opens in WhatsApp — send your files in the same chat and I will send back the complete Excel file.',
    tr: 'Download a trial file', trP: 'Trial file: first ' + ROWS + ' rows of each sheet, marked “Trial”.',
    csv: 'CSV export is available in the full version.', note: '⚠ Trial version: first ' + ROWS + ' rows only — full file on WhatsApp +966 53 521 2052 · islamzidan.com',
    lock: '🔒 full version', sheet: 'Trial', sheetTxt: ['This file was exported from the trial version of “' + NAME + '”.', 'It shows the first ' + ROWS + ' rows of each sheet only.', 'Full file / full version for your company: WhatsApp +966 53 521 2052 — islamzidan.com']
  } : {
    bar: 'نسخة تجريبية: جرّب بحرية، والملف الكامل بيوصلك على واتساب.', full: '🔑 اطلب النسخة الكاملة',
    h: 'ملف Excel', wa: '💬 ابعتلي الملف الكامل على واتساب',
    waP: 'هتتفتح محادثة واتساب برسالة جاهزة. ابعت ملفاتك في نفس المحادثة، وهبعتلك ملف Excel الكامل.',
    tr: 'حمّل ملف تجريبي', trP: 'ملف تجريبي: أول ' + ROWS + ' صفوف من كل ورقة، وعليه علامة «نسخة تجريبية».',
    csv: 'تصدير CSV متاح في النسخة الكاملة.', note: '⚠ نسخة تجريبية: أول ' + ROWS + ' صفوف فقط — الملف الكامل على واتساب ‎+966 53 521 2052 · islamzidan.com',
    lock: '🔒 النسخة الكاملة', sheet: 'نسخة تجريبية', sheetTxt: ['الملف ده متصدّر من النسخة التجريبية لـ«' + NAME + '».', 'فيه أول ' + ROWS + ' صفوف بس من كل ورقة.', 'الملف الكامل / النسخة الكاملة لشركتك: واتساب ‎+966 53 521 2052 — islamzidan.com']
  };
  function ev(n) { try { if (window.gtag) gtag('event', n, { tool: TOOL }); } catch (e) {} }

  var css = '.izt-bar{position:fixed;inset-inline:0;bottom:0;z-index:99998;display:flex;gap:10px;align-items:center;justify-content:center;flex-wrap:wrap;padding:8px 12px;background:#0b2533;color:#fff;font:600 14px/1.5 Cairo,system-ui,sans-serif;border-top:2px solid #d8b45a}'
    + '.izt-bar a{background:#25d366;color:#fff;text-decoration:none;border-radius:999px;padding:5px 14px;font-weight:800;white-space:nowrap}'
    + '.iz-cta{display:none!important}' /* زرار واتساب العائم مكرر مع «اطلب النسخة الكاملة» في الشريط (قرار إسلام 2-12) */
    + '.izt-bar a.izt-back{background:transparent;border:1px solid #2ee59d;color:#2ee59d}'
    + '.izt-ov{position:fixed;inset:0;z-index:99999;background:rgba(0,0,0,.6);display:flex;align-items:center;justify-content:center;padding:16px}'
    + '.izt-m{background:#0f2b38;color:#fff;max-width:440px;width:100%;border-radius:18px;padding:22px;border:1px solid #d8b45a;font:15px/1.8 Cairo,system-ui,sans-serif;box-shadow:0 20px 60px rgba(0,0,0,.5)}'
    + '.izt-m h3{margin:0 0 10px;font-size:20px;color:#e9c977}.izt-m p{margin:8px 0}'
    + '.izt-m button,.izt-m a.izt-btn{display:block;box-sizing:border-box;width:100%;margin:8px 0;padding:11px;border-radius:12px;border:0;font:800 15px Cairo,system-ui,sans-serif;cursor:pointer;text-align:center;text-decoration:none}'
    + '.izt-w{background:#25d366;color:#fff!important}.izt-s{background:transparent;color:#fff;border:1px solid rgba(255,255,255,.35)!important}'
    + '.izt-m .izt-x{float:inline-end;background:none;width:auto;color:#fff;font-size:20px;padding:0;margin:-6px 0 0;display:inline}'
    + '.izt-m hr{border:0;border-top:1px solid rgba(255,255,255,.15);margin:14px 0}.izt-m small{color:#a9c4bd}body{padding-bottom:52px}';
  function addCss() { var s = document.createElement('style'); s.textContent = css; document.head.appendChild(s); }
  function bar() {
    var b = document.createElement('div'); b.className = 'izt-bar'; b.dir = EN ? 'ltr' : 'rtl';
    var hasBack = [].some.call(document.querySelectorAll('a[href*="#tools"]'), function (a) { return getComputedStyle(a).position === 'fixed'; });
    b.innerHTML = (hasBack ? '' : '<a class="izt-back" href="' + (EN ? '../en/#tools' : '../index.html#tools') + '">' + (EN ? '← Back to the website' : '→ العودة إلى الموقع') + '</a>')
      + '<span>🧪 ' + T.bar + '</span><a target="_blank" rel="noopener" href="' + BUY + '">' + T.full + '</a>';
    document.body.appendChild(b);
    /* الأزرار العائمة (العودة/واتساب/المساعد) كانت بتستخبى ورا الشريط ⇒ ترتفع فوقه (تقرير 2-12) */
    var lifted = [];
    function lift() {
      var h = b.offsetHeight || 0;
      [].forEach.call(document.querySelectorAll('body *'), function (x) {
        if (x === b || b.contains(x) || x.closest('.izt-ov')) return;
        var cs = getComputedStyle(x); if (cs.position !== 'fixed') return;
        if (x.dataset.iztB === undefined) { var bt = parseFloat(cs.bottom); if (isNaN(bt) || bt > 120 || cs.top !== 'auto' && parseFloat(cs.top) < 40) return; x.dataset.iztB = bt; lifted.push(x); }
      });
      lifted.forEach(function (x) { x.style.setProperty('bottom', (h + (+x.dataset.iztB)) + 'px', 'important'); });
      document.body.style.paddingBottom = (h + 70) + 'px';
    }
    lift(); setTimeout(lift, 600); setTimeout(lift, 2500); addEventListener('resize', lift);
  }
  function el(h) { var d = document.createElement('div'); d.innerHTML = h; return d.firstChild; }

  /* النافذة: يرجّع 'trial' لو هيتعمل ملف تجريبي، أو 'none' */
  function modal(summary, allowTrial) {
    return new Promise(function (res) {
      var ov = el('<div class="izt-ov"><div class="izt-m" dir="' + (EN ? 'ltr' : 'rtl') + '"><button class="izt-x" aria-label="x">×</button><h3>' + T.h + '</h3>'
        + '<p>' + T.waP + '</p><a class="izt-btn izt-w" target="_blank" rel="noopener" href="' + waLink(summary) + '">' + T.wa + '</a>'
        + (allowTrial ? '<hr><p><small>' + T.trP + '</small></p><button class="izt-s" data-a="t">' + T.tr + '</button>' : '')
        + '</div></div>');
      var done = false;
      function fin(v) { if (done) return; done = true; ov.remove(); res(v); }
      ov.querySelector('.izt-w').onclick = function () { ev('tool_full_request_whatsapp'); setTimeout(function () { fin('none'); }, 50); };
      var t = ov.querySelector('[data-a="t"]'); if (t) t.onclick = function () { ev('tool_trial_export'); fin('trial'); };
      ov.querySelector('.izt-x').onclick = function () { fin('none'); };
      ov.onclick = function (e) { if (e.target === ov) fin('none'); };
      document.body.appendChild(ov);
    });
  }

  function cellVal(c) { var v = c.value; if (v && typeof v === 'object' && ('formula' in v || 'sharedFormula' in v)) return v.result === undefined ? null : v.result; return v; }
  function trim(wb) {
    wb.eachSheet(function (ws) {
      ws.eachRow({ includeEmpty: false }, function (r) { r.eachCell({ includeEmpty: false }, function (c) { var v = c.value; if (v && typeof v === 'object' && ('formula' in v || 'sharedFormula' in v)) c.value = cellVal(c); }); });
      if (MASK.indexOf(ws.name) >= 0) {
        ws.eachRow({ includeEmpty: false }, function (r) { r.eachCell({ includeEmpty: false }, function (c) { if (typeof c.value === 'number') c.value = T.lock; }); });
      } else if (ws.rowCount > ROWS + 1) {
        ws.spliceRows(ROWS + 2, ws.rowCount - (ROWS + 1));
      }
      var n = ws.addRow([T.note]); n.font = { bold: true, color: { argb: 'FFC0392B' } };
      try { ws.headerFooter.oddHeader = '&C' + (EN ? 'TRIAL — islamzidan.com' : 'نسخة تجريبية — islamzidan.com'); } catch (e) {}
    });
    var s = wb.addWorksheet(T.sheet, { views: [{ rightToLeft: !EN }] });
    T.sheetTxt.forEach(function (t) { s.addRow([t]); }); s.getColumn(1).width = 90; s.getRow(1).font = { bold: true, size: 14 };
  }

  /* أي ملف Excel بيتعمل في الأداة: النافذة الأول. لو اختار التجريبي ⇒ ملف ناقص، غير كده ⇒ مفيش ملف (الكامل على واتساب بس) */
  function hookExcel() {
    if (!window.ExcelJS || hookExcel.ok) return !!hookExcel.ok;
    var P = Object.getPrototypeOf(new window.ExcelJS.Workbook().xlsx), orig = P.writeBuffer;
    P.writeBuffer = async function () {
      var c = await modal(window.IZTrialSummary ? window.IZTrialSummary() : '', true);
      trim(this.workbook);                                  // في كل الأحوال الملف اللي بيتبني تجريبي
      if (c !== 'trial') blockUntil = Date.now() + 8000;    // اختار واتساب/قفل ⇒ ماينزلش أي ملف (الأداة تكمّل عادي من غير رسالة خطأ)
      return orig.apply(this, arguments);
    };
    hookExcel.ok = true; return true;
  }
  var blockUntil = 0;
  var A = HTMLAnchorElement.prototype, oc = A.click;
  A.click = function () {
    if (this.download && /\.csv$/i.test(this.download)) {
      var ov = el('<div class="izt-ov"><div class="izt-m" dir="' + (EN ? 'ltr' : 'rtl') + '"><p>' + T.csv + '</p><a class="izt-btn izt-w" target="_blank" rel="noopener" href="' + waLink('') + '">' + T.wa + '</a><button class="izt-s">OK</button></div></div>');
      ov.querySelector('button').onclick = function () { ov.remove(); };
      document.body.appendChild(ov); return;
    }
    if (this.download && /\.xlsx?$/i.test(this.download) && Date.now() < blockUntil) { blockUntil = 0; return; }
    return oc.apply(this, arguments);
  };
  function boot() { addCss(); bar(); if (!NOTRIAL && !hookExcel()) { var i = setInterval(function () { if (hookExcel()) clearInterval(i); }, 300); setTimeout(function () { clearInterval(i); }, 30000); } }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
  window.IZTrial = { request: function (summary) { return modal(summary || '', false); } };
})();
