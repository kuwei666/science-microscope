/*!
 * 证据数据与可离线保存的证据报告（V0.3.2 大众科普版）。
 * 所有观察文本里的数字都由 ScienceModel 实时计算。
 */
(function (root) {
  'use strict';

  var M = root.ScienceModel;
  var C = root.ScienceContent;

  function guessLabel(levelId, guessId) {
    var g = C.GUESSES[levelId];
    if (!g || !guessId) return null;
    for (var i = 0; i < g.options.length; i++) if (g.options[i].id === guessId) return g.options[i].label;
    return null;
  }

  function transferLabel(levelId, transferId) {
    var t = C.TRANSFERS[levelId];
    if (!t || !transferId) return null;
    for (var i = 0; i < t.options.length; i++) if (t.options[i].id === transferId) return t.options[i].label;
    return null;
  }

  function formatDate(iso) {
    if (!iso) return '';
    var dt = new Date(iso);
    if (isNaN(dt.getTime())) return '';
    var mm = String(dt.getMonth() + 1).padStart(2, '0');
    var dd = String(dt.getDate()).padStart(2, '0');
    return dt.getFullYear() + '.' + mm + '.' + dd;
  }

  function num(v) { return Number(v).toFixed(1).replace('-', '−'); }

  function observedWheel() {
    var low = M.wheelAlias(1, 8), high = M.wheelAlias(1, 30), still = M.wheelAlias(1, 5);
    var mark = M.wheelAlias(1, M.WHEEL.frameFps, M.WHEEL.spokes);
    return [
      '把录像暂停、拆成照片：红标记每张向前 <b>' + mark.actualStepDeg.toFixed(0) + '°</b>；旁边没标记的辐条却落在上一张的 <b>−' + Math.abs(mark.aliasStepDeg).toFixed(0) + '°</b> 处，眼睛容易接错。',
      '同一只轮子：拍得慢时看起来在倒转，拍得快时向前转；<b>每秒 5 张</b>时还像停住了。'
    ];
  }

  function observedFan(state) {
    var off = M.idealBoxTemperature({ fanOn: false });
    var on = M.idealBoxTemperature({ fanOn: true });
    var sensor = M.sensorTemperatures();
    var closed = M.roomTemperature({ initialC: on, achPerHour: 0 });
    var open = M.roomTemperature({ initialC: on, achPerHour: M.FAN.windowAchPerHour });
    var drop = sensor.dryC - sensor.wetC;
    var list = [
      '同样吹风的两块布：干布 <b>' + num(sensor.dryC) + '°C</b>，湿布 <b>' + num(sensor.wetC) + '°C</b>，湿布低 <b>' + num(drop) + '°C</b>；空气没有变凉。',
      '隔热密封箱里（箱壁不传热；内部只有空气、风扇和温度计）：不开风扇 <b>' + num(off) + '°C</b>，开风扇 <b>' + num(on) + '°C</b>，反而高 <b>' + num(on - off) + '°C</b>。'
    ];
    if (state && state.labs && state.labs.fan && state.labs.fan.windowDone) {
      list.push('进一步打开窗（外面 ' + num(M.FAN.openOutdoorC) + '°C）：继续关窗 <b>' + num(closed) + '°C</b>；打开窗 <b>' + num(open) + '°C</b>（低 <b>' + num(closed - open) + '°C</b>）。要外面更凉、空气能进出，才会降温。');
    }
    return list;
  }

  function observedMoon() {
    var rc = M.moonRatioChange();
    return [
      '人往后退、镜头不动：楼明显变小，月亮几乎没变。两个虚线圈一样大，楼高线却变短了。',
      '再把镜头放大：月亮和楼一起变大，相对大小没变。最终画面中月亮看起来比楼高。'
    ];
  }

  function evidenceFor(state, index) {
    var lvl = C.LEVELS[index];
    var guess = guessLabel(lvl.id, state.guesses[index]);
    var transfer = transferLabel(lvl.id, state.transfers && state.transfers[index]);
    var observed = lvl.id === 'wheel' ? observedWheel() : lvl.id === 'fan' ? observedFan(state) : observedMoon();
    var done = !!(state.completed && state.completed[index]);
    return {
      id: lvl.id,
      index: index,
      order: lvl.order,
      name: lvl.name,
      icon: lvl.icon,
      mapNote: lvl.mapNote,
      guessLabel: guess,
      transferLabel: transfer,
      observed: observed,
      observedText: observed.join(' ').replace(/<[^>]*>/g, ''),
      conclusion: C.CONCLUSIONS[lvl.id],
      completed: done,
      completedAt: state.completedAt ? state.completedAt[index] : null,
      completedDate: formatDate(state.completedAt ? state.completedAt[index] : null)
    };
  }

  function allEvidence(state) {
    return C.LEVELS.map(function (_, i) { return evidenceFor(state, i); });
  }

  function escapeHtml(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  function reportCSS() {
    return [
      ':root{color-scheme:light;--ink:#182125;--muted:#526168;--paper:#f8f2e5;--line:#dbd1bd;--night:#0b1726;--gold:#eab45d;--mint:#6fd2bc;--coral:#e78368}',
      '*{box-sizing:border-box}html{background:#0b1726}body{margin:0;color:var(--ink);font-family:"Noto Sans SC","Microsoft YaHei","PingFang SC",sans-serif;line-height:1.75;background:radial-gradient(circle at 90% 0,#253951 0,#0b1726 48%,#070f1b 100%);}',
      '.top{max-width:1120px;margin:0 auto;padding:26px 28px 0;display:flex;justify-content:space-between;align-items:center;color:#f7efdf;font-size:14px;letter-spacing:.04em}',
      '.brand{display:flex;align-items:center;gap:10px;font-family:"Noto Serif SC","Songti SC",serif;font-weight:700;font-size:18px}.brand i{display:inline-block;width:22px;height:22px;border:2px solid currentColor;border-radius:50%;box-shadow:inset 0 0 0 5px #0b1726,inset 0 0 0 7px #eab45d}',
      '.print{border:1px solid rgba(255,255,255,.35);background:transparent;color:inherit;border-radius:999px;padding:9px 17px;font:inherit;cursor:pointer}.print:hover{background:rgba(255,255,255,.12)}',
      'main{max-width:1120px;margin:0 auto;padding:54px 28px 62px;color:var(--ink)}',
      '.eyebrow{color:#f2c87d;font-size:13px;font-weight:700;letter-spacing:.18em;margin:0 0 12px}',
      'h1{font-family:"Noto Serif SC","Songti SC",serif;font-weight:700;font-size:clamp(38px,6vw,72px);line-height:1.18;letter-spacing:-.02em;color:#fbf4e5;margin:0 0 20px}',
      '.lead{color:#cbd4dd;max-width:670px;font-size:16px;margin:0 0 26px}',
      '.meta{display:flex;flex-wrap:wrap;gap:10px;margin:0 0 38px}.meta span{border:1px solid rgba(255,255,255,.2);border-radius:999px;padding:6px 14px;color:#e7e5dd;font-size:13px}',
      '.authors{color:#d9c7a7;font-size:13px;margin:-25px 0 30px;line-height:1.7}',
      '.cards{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:18px}',
      '.card{background:var(--paper);border-radius:22px;padding:24px 23px 21px;display:flex;flex-direction:column;border-top:5px solid var(--accent);break-inside:avoid;box-shadow:0 20px 50px rgba(0,0,0,.18);position:relative;overflow:hidden}',
      '.card-wheels{--accent:#e6a447}.card-fan{--accent:#3c9a91}.card-moon{--accent:#c79c39}',
      '.card-head{display:flex;align-items:center;gap:11px;margin-bottom:17px}.card-icon{width:42px;height:42px;border-radius:50%;display:grid;place-items:center;background:var(--accent);color:#1c2730;flex:none;font-size:21px;font-weight:800;font-family:"Noto Serif SC",serif}',
      '.card-kicker{font-size:12px;letter-spacing:.12em;color:var(--muted);margin:0}.card h2{font-family:"Noto Serif SC","Songti SC",serif;font-size:25px;margin:0;line-height:1.25}',
      '.row{border-top:1px solid var(--line);padding-top:13px;margin-top:13px}.row-label{display:block;font-size:12px;font-weight:700;letter-spacing:.12em;color:#68757a;margin-bottom:4px}.row p{margin:0;font-size:14px;line-height:1.75}.row b{color:#1a2328;background:linear-gradient(transparent 62%,rgba(226,178,95,.28) 62%);font-weight:700}',
      '.guess{font-weight:700;font-size:15px!important}',
      '.conclusion{border-top:2px solid var(--ink);padding-top:15px;margin-top:20px}.conclusion .row-label{color:#4d5d63}.conclusion p{font-family:"Noto Serif SC","Songti SC",serif;font-size:20px!important;line-height:1.5;font-weight:700}',
      '.card-foot{margin-top:15px;color:#7a8587;font-size:11px;display:flex;justify-content:space-between;gap:8px}.card-foot .stamp{color:var(--accent);font-weight:700;letter-spacing:.08em}',
      '.missing{opacity:.55}.missing .row p{color:#69767b}',
      '.takeaways-export{margin-top:26px;background:#f3e4c6;border-radius:22px;padding:24px 27px;color:#1b2528}.takeaways-export .eyebrow{color:#8b5a1f;letter-spacing:.14em;margin-bottom:12px}.takeaways-export h2{font-family:"Noto Serif SC","Songti SC",serif;font-size:28px;line-height:1.3;margin:0 0 16px}.takeaways-export ol{list-style:none;margin:0;padding:0;display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:16px}.takeaways-export li{border-top:2px solid #a47735;padding-top:10px}.takeaways-export li span{font-family:"Noto Serif SC",serif;color:#966b2d;font-size:22px;font-weight:700}.takeaways-export li p{font-family:"Noto Serif SC","Songti SC",serif;font-size:19px;font-weight:700;line-height:1.5;margin:4px 0 0}',
      '.method{margin-top:26px;background:rgba(255,255,255,.075);border:1px solid rgba(255,255,255,.14);border-radius:20px;padding:22px 24px;color:#d7dde4;font-size:13px;line-height:1.8}',
      '.method h3{color:#f5ddb1;font-family:"Noto Serif SC","Songti SC",serif;font-size:20px;margin:0 0 7px}.method p{margin:0 0 8px}.method code{color:#f3d4a0;font-size:.95em;white-space:normal}',
      'footer{color:#96a2ad;font-size:12px;line-height:1.8;margin-top:26px}.footer-rule{height:1px;background:rgba(255,255,255,.15);margin:0 0 15px}',
      '@media(max-width:900px){.cards{grid-template-columns:1fr}.takeaways-export ol{grid-template-columns:1fr}.top,main{padding-left:19px;padding-right:19px}.card{padding:22px}}',
      '@media print{html,body{background:#fff!important}body{print-color-adjust:exact;-webkit-print-color-adjust:exact}.top{padding-top:0;color:#182125}.print{display:none}main{padding:24px 0 0;max-width:none}.eyebrow{color:#6c4e1e}h1{color:#182125;font-size:42px}.lead{color:#45525a}.meta span{color:#45525a;border-color:#b8b6ae}.cards{grid-template-columns:1fr 1fr}.method{background:#f2f1ec;border-color:#d3d1ca;color:#303b41}.method h3{color:#4a381d}.method code{color:#6c4e1e}footer{color:#5e6b72}.card{box-shadow:none;border:1px solid #d9d0bf}.cards .card:last-child{grid-column:1/-1}.card{break-inside:avoid}.row p{font-size:13px}.conclusion p{font-size:18px!important}.takeaways-export{break-inside:avoid}@page{size:A4;margin:13mm}}',
      '@media(prefers-reduced-motion:reduce){*{scroll-behavior:auto!important}}'
    ].join('');
  }

  function buildReportHTML(state) {
    var evs = allEvidence(state);
    var completedCount = evs.filter(function (e) { return e.completed; }).length;
    var gen = new Date();
    var genText = gen.getFullYear() + '.' + String(gen.getMonth() + 1).padStart(2, '0') + '.' + String(gen.getDate()).padStart(2, '0');
    var cardsHtml = evs.map(function (e) {
      var cls = 'card card-' + (e.id === 'wheel' ? 'wheels' : e.id === 'fan' ? 'fan' : 'moon') + (e.completed ? '' : ' missing');
      var guess = e.completed ? escapeHtml(e.guessLabel || '（没有记录）') : '这一站还没有完成。';
      var observed = e.completed ? e.observed.join('<br>') : '完成这一站后，亲手观察到的现象会出现在这里。';
      var conclusion = e.completed ? escapeHtml(e.conclusion) : '等待你来验证。';
      return '<article class="' + cls + '">' +
        '<div class="card-head"><span class="card-icon">' + e.order + '</span><div><p class="card-kicker">第 ' + e.order + ' 站</p><h2>' + escapeHtml(e.name) + '</h2></div></div>' +
        '<div class="row"><span class="row-label">我原来的猜想</span><p class="guess">' + guess + '</p></div>' +
        '<div class="row"><span class="row-label">我亲手观察到的现象</span><p>' + observed + '</p></div>' +
        '<div class="conclusion"><span class="row-label">最终科学结论</span><p>' + conclusion + '</p></div>' +
        '<div class="card-foot"><span>' + (e.completed ? '已用亲手操作验证' : '尚未采集') + '</span><span class="stamp">' + (e.completed ? '已验证' : '还未完成') + '</span></div>' +
        '</article>';
    }).join('');
    var ts = C.TAKEAWAYS.map(function (line, i) {
      return '<li><span>0' + (i + 1) + '</span><p>' + escapeHtml(line) + '</p></li>';
    }).join('');

    return '<!doctype html>\n<html lang="zh-CN"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>科学显微镜：看见真相 · 我的证据报告</title><style>' + reportCSS() + '</style></head>' +
      '<body><header class="top"><div class="brand"><i></i><span>科学显微镜 · 看见真相</span></div><button class="print" onclick="window.print()">打印 / 存为 PDF</button></header>' +
      '<main><p class="eyebrow">我的真相档案 · V0.3.2</p><h1>三份证据，<br>三种看见真相的方法。</h1>' +
      '<p class="lead">这份报告不是标准答案的截图。它记录了你亲手切换的变量、观察到的对比，以及模型实时计算出来的结果。</p>' +
      '<div class="meta"><span>完成 ' + completedCount + ' / 3 站</span><span>生成于 ' + genText + '</span><span>无需联网 · 可直接打印</span></div>' +
      '<p class="authors">作者：魏少恒、张涵（共同作品，最终排序与分工以两位作者确认为准）</p>' +
      '<section class="cards">' + cardsHtml + '</section>' +
      '<section class="takeaways-export"><p class="eyebrow">带走三句话</p><h2>一次被看见的错觉，<br>三句以后也用得上的话。</h2><ol>' + ts + '</ol></section>' +
      '<section class="method"><h3>这些数字从哪里来？</h3>' +
      '<p>所有结果都由随作品发布的 <code>js/model.js</code> 实时计算，而不是预先写在画面里的固定答案。关键假设：</p>' +
      '<p><b>车轮</b>：5 根相同辐条、无其他不对称装饰，图案每 72° 重复；红标记只用于揭示真实转角。真实转速 0.50 / 1.00 圈/秒，帧率 5 / 8 / 30 帧/秒。每帧相位差按 360°/5 的周期取最小等价角。8 帧/秒、1 圈/秒时：真实 +45°，看到 −27°；5 帧/秒、1 圈/秒时看似静止。</p>' +
      '<p><b>风扇</b>：双层隔热壁的理想绝热箱，箱壁不传热，只计空气热容约 26.7 kJ/K，风扇 45 W、20 分钟，起始 30.0°C；所以开风扇后约 32.0°C——这是理想箱的模拟，不是普通房间实测。普通房间近似只使用空气热容，未计入家具和墙体的热容；含 UA=1.2 W/K 与 4 次/小时换气、室外 26.0°C；开窗一步再比较 33.7°C 与 28.6°C。湿布传感器用 Stull (2011) 湿球温度经验式（空气 32.0°C、相对湿度 50%），得约 24.0°C，为示意模型，非人体实测。高温情境仅作说明：39°C、80% 湿度时湿球约 35.8°C。</p>' +
      '<p><b>月亮</b>：月球平均半径 1737.4 km、平均距离 384400 km，平均角直径约 0.518°；18 m 高楼；机位 600 m → 2.4 km，全画幅等效焦距 210 → 600 mm；全画幅 36×24 mm，光轴仰角 1.10°、月心仰角 1.98°。用 <code>x=f tanθ</code> 的精确小孔投影作图。月/楼比约 30% → 121%，即约 4 倍、约 90 个百分点（不是“增长 90%”）。</p>' +
      '<p>这是用于理解机制的理想化科普模型，不是工程仿真或实测。科学依据、第三方授权和 AI 辅助说明见作品目录的 <code>docs/</code>。真实世界还要考虑空气湿度、风速、快门、地形、镜头畸变等条件。</p></section>' +
      '<footer><div class="footer-rule"></div>《科学显微镜：看见真相》V0.3.2 · 互动科普作品<br>把猜想留下，把变量改好，让证据说话。</footer></main></body></html>';
  }

  function buildReportJSON(state) {
    var evs = allEvidence(state);
    return {
      work: '科学显微镜：看见真相',
      version: '0.3.2',
      exportedAt: new Date().toISOString(),
      takeaways: C.TAKEAWAYS,
      progress: {
        completedCount: evs.filter(function (e) { return e.completed; }).length,
        totalLevels: evs.length
      },
      evidence: evs.map(function (e) {
        return {
          id: e.id,
          order: e.order,
          name: e.name,
          completed: e.completed,
          completedAt: e.completedAt,
          originalGuess: e.guessLabel,
          transferJudgement: e.transferLabel,
          observedText: e.observedText,
          scientificConclusion: e.conclusion
        };
      })
    };
  }

  root.ScienceReport = {
    evidenceFor: evidenceFor,
    allEvidence: allEvidence,
    buildReportHTML: buildReportHTML,
    buildReportJSON: buildReportJSON,
    formatDate: formatDate,
    guessLabel: guessLabel,
    transferLabel: transferLabel
  };
})(typeof globalThis !== 'undefined' ? globalThis : this);
