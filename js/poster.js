/*!
 * 科学显微镜：看见真相 · V0.3.2
 * “我的真相海报”：完全在本机用 Canvas 生成 1080px 宽的竖版 PNG。
 * 不读网络、不上传姓名；姓名只画进这张图片里，不保存。
 */
(function (root) {
  'use strict';

  var W = 1080;
  var H = 2200;
  var C = root.ScienceContent;
  var R = root.ScienceReport;

  var SERIF = '"SM Serif","Noto Serif SC","Songti SC",serif';
  var SANS = '"SM Sans","Noto Sans SC","PingFang SC","Microsoft YaHei",sans-serif';
  var ACCENTS = [
    { ink: '#a36119', bright: '#ffbe6e', pale: '#ffe2b9' },
    { ink: '#16685f', bright: '#91e7cc', pale: '#d4f5eb' },
    { ink: '#836922', bright: '#eedc9e', pale: '#f6edcb' }
  ];

  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
  function rr(ctx, x, y, w, h, r) {
    r = Math.min(r, w / 2, h / 2);
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }
  function txt(ctx, text, x, y, font, color, align, baseline) {
    ctx.font = font;
    ctx.fillStyle = color;
    ctx.textAlign = align || 'left';
    ctx.textBaseline = baseline || 'alphabetic';
    ctx.fillText(text, x, y);
  }
  function wrap(ctx, text, maxWidth) {
    var lines = [], line = '';
    for (var i = 0; i < text.length; i++) {
      var ch = text[i];
      if (ch === '\n') { lines.push(line); line = ''; continue; }
      var test = line + ch;
      if (line && ctx.measureText(test).width > maxWidth) { lines.push(line); line = ch; }
      else line = test;
    }
    if (line) lines.push(line);
    return lines;
  }
  function stars(ctx, seed, count, maxX, maxY) {
    var r = seed || 1;
    function rnd() { r = (r * 9301 + 49297) % 233280; return r / 233280; }
    for (var i = 0; i < count; i++) {
      var x = rnd() * maxX, y = rnd() * maxY, radius = 0.7 + rnd() * 1.7;
      ctx.globalAlpha = 0.18 + rnd() * 0.55;
      ctx.fillStyle = i % 6 === 0 ? '#ffe6b2' : '#eef4ff';
      ctx.beginPath(); ctx.arc(x, y, radius, 0, Math.PI * 2); ctx.fill();
    }
    ctx.globalAlpha = 1;
  }
  function moonGlow(ctx, cx, cy, r) {
    var g = ctx.createRadialGradient(cx, cy, r * 0.46, cx, cy, r * 2.6);
    g.addColorStop(0, 'rgba(255,225,162,0.34)');
    g.addColorStop(0.45, 'rgba(255,216,150,0.12)');
    g.addColorStop(1, 'rgba(255,216,150,0)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(cx, cy, r * 2.6, 0, Math.PI * 2); ctx.fill();
  }

  /* ------------------------------- three mini illustrations ------------------------------- */
  function drawWheelArt(ctx, x, y, w, h) {
    ctx.save(); rr(ctx, x, y, w, h, 24); ctx.clip();
    var bg = ctx.createLinearGradient(0, y, 0, y + h);
    bg.addColorStop(0, '#081525'); bg.addColorStop(0.62, '#2b2945'); bg.addColorStop(1, '#c07857');
    ctx.fillStyle = bg; ctx.fillRect(x, y, w, h);
    stars(ctx, 23, 28, x + w, y + h * 0.58);
    ctx.fillStyle = '#111b2d'; ctx.beginPath(); ctx.moveTo(x, y + h); ctx.lineTo(x, y + h * 0.79);
    ctx.quadraticCurveTo(x + w * 0.3, y + h * 0.68, x + w * 0.55, y + h * 0.78);
    ctx.quadraticCurveTo(x + w * 0.8, y + h * 0.87, x + w, y + h * 0.75);
    ctx.lineTo(x + w, y + h); ctx.closePath(); ctx.fill();
    var cx = x + w / 2, cy = y + h * 0.46, r = w * 0.31;
    ctx.lineCap = 'round';
    ctx.strokeStyle = '#050b13'; ctx.lineWidth = 16; ctx.beginPath(); ctx.arc(cx, cy, r + 12, 0, Math.PI * 2); ctx.stroke();
    ctx.strokeStyle = '#d8bc8b'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.stroke();
    for (var i = 0; i < 5; i++) {
      var a = (-90 + i * 72) * Math.PI / 180;
      ctx.strokeStyle = i === 0 ? '#ff6b5f' : '#eadfc9';
      ctx.lineWidth = i === 0 ? 8 : 5;
      ctx.beginPath(); ctx.moveTo(cx + Math.cos(a) * r * 0.3, cy + Math.sin(a) * r * 0.3);
      ctx.lineTo(cx + Math.cos(a) * r * 0.88, cy + Math.sin(a) * r * 0.88); ctx.stroke();
    }
    var ma = -90 * Math.PI / 180;
    ctx.fillStyle = '#ff6b5f'; ctx.strokeStyle = '#fff1d7'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(cx + Math.cos(ma) * r * 0.67, cy + Math.sin(ma) * r * 0.67, 11, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#d5b580'; ctx.beginPath(); ctx.arc(cx, cy, r * 0.16, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#6e5639'; ctx.beginPath(); ctx.arc(cx, cy, r * 0.06, 0, Math.PI * 2); ctx.fill();
    // small ghost of the previous marked spoke + true arrow
    ctx.strokeStyle = '#9ce7d4'; ctx.lineWidth = 7;
    ctx.beginPath(); ctx.arc(cx, cy, r + 32, -90 * Math.PI / 180, -45 * Math.PI / 180); ctx.stroke();
    txt(ctx, '逐帧看', x + 18, y + h - 22, '600 20px ' + SANS, 'rgba(255,240,217,.66)');
    ctx.restore();
  }

  function drawFanArt(ctx, x, y, w, h) {
    ctx.save(); rr(ctx, x, y, w, h, 24); ctx.clip();
    var bg = ctx.createLinearGradient(0, y, 0, y + h);
    bg.addColorStop(0, '#153b3c'); bg.addColorStop(1, '#051418');
    ctx.fillStyle = bg; ctx.fillRect(x, y, w, h);
    // double layered insulated casing
    var bx = x + 24, by = y + 36, bw = w - 48, bh = h - 88;
    rr(ctx, bx, by, bw, bh, 22); ctx.fillStyle = '#cbd5c5'; ctx.fill();
    rr(ctx, bx + 9, by + 9, bw - 18, bh - 18, 17); ctx.fillStyle = '#334f4d'; ctx.fill();
    ctx.strokeStyle = 'rgba(15,35,35,.22)'; ctx.lineWidth = 2;
    for (var k = -bh; k < bw + bh; k += 16) {
      ctx.beginPath(); ctx.moveTo(bx + Math.max(0, k), by + Math.max(0, -k));
      ctx.lineTo(bx + Math.min(bw, k + bh), by + Math.min(bh, k + bw + bh)); ctx.stroke();
    }
    rr(ctx, bx + 28, by + 28, bw - 56, bh - 56, 13); ctx.fillStyle = '#0c2b2d'; ctx.fill();
    ctx.strokeStyle = '#a9cfc2'; ctx.lineWidth = 2; ctx.stroke();
    var cx = bx + bw / 2 - 10, cy = by + bh * 0.42;
    ctx.strokeStyle = '#b9cfbd'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(cx, cy, 48, 0, Math.PI * 2); ctx.stroke();
    ctx.fillStyle = '#e7dbc5';
    for (var i = 0; i < 3; i++) {
      ctx.save(); ctx.translate(cx, cy); ctx.rotate(i * Math.PI * 2 / 3);
      ctx.beginPath(); ctx.moveTo(0, 4); ctx.bezierCurveTo(-18, -26, -10, -45, 8, -44); ctx.bezierCurveTo(25, -34, 20, -10, 4, 5); ctx.closePath(); ctx.fill(); ctx.restore();
    }
    ctx.fillStyle = '#e6d6b6'; ctx.beginPath(); ctx.arc(cx, cy, 11, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#9ab8ac'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(cx, cy + 48); ctx.lineTo(cx, by + bh - 36); ctx.stroke();
    // thermometer
    var tx = x + w - 50, ty = y + h * 0.32;
    ctx.strokeStyle = '#d6e5d8'; ctx.lineWidth = 3; rr(ctx, tx, ty, 12, 95, 6); ctx.stroke();
    ctx.fillStyle = '#ffb471'; rr(ctx, tx + 3.5, ty + 46, 5, 46, 2.5); ctx.fill();
    ctx.fillStyle = '#ffb471'; ctx.beginPath(); ctx.arc(tx + 6, ty + 102, 13, 0, Math.PI * 2); ctx.fill();
    // little energy marks
    txt(ctx, '电 → 风 → 热', x + 18, y + h - 22, '600 20px ' + SANS, 'rgba(220,247,235,.68)');
    ctx.restore();
  }

  function drawMoonArt(ctx, x, y, w, h) {
    ctx.save(); rr(ctx, x, y, w, h, 24); ctx.clip();
    var bg = ctx.createLinearGradient(0, y, 0, y + h);
    bg.addColorStop(0, '#071323'); bg.addColorStop(0.64, '#21314e'); bg.addColorStop(1, '#a36c68');
    ctx.fillStyle = bg; ctx.fillRect(x, y, w, h);
    stars(ctx, 73, 34, x + w, y + h * 0.64);
    var mx = x + w / 2, my = y + h * 0.28, mr = w * 0.185;
    moonGlow(ctx, mx, my, mr);
    ctx.fillStyle = '#f2d99e'; ctx.beginPath(); ctx.arc(mx, my, mr, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = 'rgba(255,251,228,.26)'; ctx.beginPath(); ctx.arc(mx - mr * 0.3, my - mr * 0.34, mr * 0.72, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = 'rgba(150,121,72,.3)';
    ctx.beginPath(); ctx.arc(mx + mr * 0.22, my + mr * 0.1, mr * 0.22, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(mx - mr * 0.28, my + mr * 0.36, mr * 0.13, 0, Math.PI * 2); ctx.fill();
    // skyline: 18 m clock tower centred under the moon, drawn with a 121% moon/building proportion cue
    var base = y + h - 28;
    var tallestH = h * 0.285;
    var buildings = [
      [-0.34, 0.11, 0.12], [-0.22, 0.085, 0.16], [-0.1, 0.1, 0.15],
      [0, 0.115, tallestH / h], [0.11, 0.09, 0.19], [0.22, 0.1, 0.14], [0.34, 0.08, 0.11]
    ];
    buildings.forEach(function (b, i) {
      var bw = w * b[1], bh = h * b[2], bx = x + w * (0.5 + b[0]) - bw / 2;
      ctx.fillStyle = i === 3 ? '#17243a' : '#0e1728';
      ctx.fillRect(bx, base - bh, bw, bh);
      ctx.fillStyle = 'rgba(255,225,168,.72)';
      for (var r = 0; r < Math.floor(bh / 20); r++) for (var c = 0; c < 2; c++) {
        if (!((i * 17 + r * 5 + c * 3) % 4)) continue;
        ctx.fillRect(bx + bw * (0.24 + c * 0.4), base - bh + 14 + r * 19, Math.max(2, bw * 0.11), Math.max(2, bh * 0.035));
      }
      if (i === 3) {
        ctx.fillStyle = '#ffe2a7'; ctx.beginPath(); ctx.arc(x + w * 0.5, base - tallestH + 22, 6.5, 0, Math.PI * 2); ctx.fill();
      }
    });
    // rooftop / moon sightline cue: a thin warm vector linking roof top to the moon
    ctx.strokeStyle = 'rgba(255,230,171,.32)'; ctx.lineWidth = 1.5; ctx.setLineDash([4, 8]);
    ctx.beginPath(); ctx.moveTo(x + w * 0.5, base - tallestH); ctx.lineTo(x + w * 0.5, my + mr); ctx.stroke(); ctx.setLineDash([]);
    ctx.fillStyle = '#0a0e17'; ctx.fillRect(x, base, w, h * 0.11);
    txt(ctx, '同位置 · 换长焦', x + 18, y + h - 22, '600 20px ' + SANS, 'rgba(255,239,214,.68)');
    ctx.restore();
  }

  /* ------------------------------- poster parts ------------------------------- */
  function drawPill(ctx, text, x, y, opts) {
    opts = opts || {};
    var font = '700 24px ' + SANS;
    ctx.font = font;
    var tw = ctx.measureText(text).width;
    var pw = tw + 38, ph = 46;
    rr(ctx, x, y, pw, ph, 23);
    ctx.fillStyle = opts.fill || 'rgba(255,241,213,.14)';
    ctx.fill();
    if (opts.stroke) { ctx.strokeStyle = opts.stroke; ctx.lineWidth = 1.5; ctx.stroke(); }
    txt(ctx, text, x + 19, y + 30, font, opts.color || '#ffe4b3');
    return pw;
  }

  function drawCard(ctx, ev, y, accent) {
    var x = 56, w = W - 112, h = 386;
    ctx.save();
    ctx.shadowColor = 'rgba(62,45,27,.16)'; ctx.shadowBlur = 28; ctx.shadowOffsetY = 10;
    rr(ctx, x, y, w, h, 30); ctx.fillStyle = '#fff9ec'; ctx.fill();
    ctx.restore();
    rr(ctx, x, y, w, h, 30); ctx.strokeStyle = '#e2d2b8'; ctx.lineWidth = 2; ctx.stroke();
    // top accent line
    rr(ctx, x + 26, y, 120, 7, 3); ctx.fillStyle = accent.bright; ctx.fill();
    var ax = x + 26, ay = y + 28, aw = 254, ah = h - 52;
    if (ev.id === 'wheel') drawWheelArt(ctx, ax, ay, aw, ah);
    else if (ev.id === 'fan') drawFanArt(ctx, ax, ay, aw, ah);
    else drawMoonArt(ctx, ax, ay, aw, ah);

    var tx = x + 311, maxW = w - 311 - 42;
    txt(ctx, '0' + ev.order, tx, y + 58, '700 28px ' + SANS, accent.ink);
    txt(ctx, ev.name, tx + 51, y + 58, '700 43px ' + SERIF, '#1b252b');
    txt(ctx, '我原来的猜想', tx, y + 103, '700 21px ' + SANS, accent.ink);
    var guess = ev.guessLabel || '（未记录）';
    ctx.font = '600 28px ' + SANS;
    var gl = wrap(ctx, guess, maxW);
    txt(ctx, gl[0] + (gl.length > 1 ? '…' : ''), tx, y + 137, '600 28px ' + SANS, '#1b252b');

    txt(ctx, '新情境里的判断', tx, y + 185, '700 21px ' + SANS, accent.ink);
    var tr = ev.transferLabel || '（未记录）';
    ctx.font = '600 28px ' + SANS;
    var tl = wrap(ctx, tr, maxW);
    txt(ctx, tl[0] + (tl.length > 1 ? '…' : ''), tx, y + 219, '600 28px ' + SANS, '#1b252b');

    txt(ctx, '科学结论', tx, y + 266, '700 21px ' + SANS, accent.ink);
    ctx.font = '700 27px ' + SERIF;
    var lines = wrap(ctx, ev.conclusion, maxW);
    for (var i = 0; i < Math.min(3, lines.length); i++) {
      txt(ctx, lines[i], tx, y + 299 + i * 36, '700 27px ' + SERIF, '#1b252b');
    }
  }

  function render(canvas, state, name) {
    name = String(name == null ? '' : name).trim().slice(0, 16);
    canvas.width = W; canvas.height = H;
    var ctx = canvas.getContext('2d');
    if (!ctx) return null;
    ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic';
    // paper
    ctx.fillStyle = '#f3e8d3'; ctx.fillRect(0, 0, W, H);
    // subtle paper dots
    var pr = 7119;
    function rnd() { pr = (pr * 9301 + 49297) % 233280; return pr / 233280; }
    for (var py = 0; py < H; py += 24) for (var px = 0; px < W; px += 24) {
      if (rnd() < 0.56) continue;
      ctx.globalAlpha = 0.035; ctx.fillStyle = '#1b252b';
      ctx.beginPath(); ctx.arc(px + rnd() * 8, py + rnd() * 8, 0.75, 0, Math.PI * 2); ctx.fill();
    }
    ctx.globalAlpha = 1;

    // dark night header
    var hh = 390;
    var hg = ctx.createLinearGradient(0, 0, W, hh);
    hg.addColorStop(0, '#071321'); hg.addColorStop(0.62, '#12273f'); hg.addColorStop(1, '#27394f');
    ctx.fillStyle = hg; ctx.fillRect(0, 0, W, hh);
    stars(ctx, 1907, 85, W, hh - 50);
    // moon in header
    var mx = 858, my = 166, mr = 116;
    moonGlow(ctx, mx, my, mr);
    ctx.fillStyle = '#efd9a4'; ctx.beginPath(); ctx.arc(mx, my, mr, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = 'rgba(255,247,220,.31)'; ctx.beginPath(); ctx.arc(mx - mr * 0.33, my - mr * 0.36, mr * 0.66, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = 'rgba(152,124,77,.34)'; ctx.beginPath(); ctx.arc(mx + mr * 0.2, my + mr * 0.14, mr * 0.25, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(mx - mr * 0.25, my + mr * 0.4, mr * 0.13, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = 'rgba(255,227,171,.22)'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(mx, my, mr + 33, 0, Math.PI * 2); ctx.stroke();

    txt(ctx, '科学显微镜 · V0.3.2 · 三关实验手记', 64, 96, '700 26px ' + SANS, '#f2c37b');
    txt(ctx, '我的真相手记', 62, 206, '700 96px ' + SERIF, '#fbf3e4');
    txt(ctx, '把「看见」变成「验证」的三次练习', 66, 260, '500 28px ' + SANS, '#d7c7ad');
    var px0 = 64;
    px0 += drawPill(ctx, '模拟结果 · 不是实测', px0, 298, { fill: 'rgba(255,206,128,.16)', stroke: 'rgba(255,230,183,.35)', color: '#ffe4b3' }) + 14;
    if (name) drawPill(ctx, '记录人 · ' + name, px0, 298, { fill: 'rgba(137,231,205,.16)', stroke: 'rgba(180,241,226,.34)', color: '#c9f1e6' });

    // three evidence cards
    var evs = R.allEvidence(state);
    var y = 420;
    for (var i = 0; i < evs.length; i++) {
      drawCard(ctx, evs[i], y, ACCENTS[i]);
      y += 408;
    }

    // three thinking prompts
    var ty = 1652;
    ctx.save();
    ctx.shadowColor = 'rgba(0,0,0,.2)'; ctx.shadowBlur = 30; ctx.shadowOffsetY = 12;
    rr(ctx, 56, ty, W - 112, 296, 28); ctx.fillStyle = '#0b1a29'; ctx.fill(); ctx.restore();
    rr(ctx, 56, ty, W - 112, 296, 28); ctx.strokeStyle = 'rgba(255,234,192,.2)'; ctx.lineWidth = 2; ctx.stroke();
    txt(ctx, '带走三句话', 96, ty + 54, '700 24px ' + SANS, '#eab45d');
    for (var k = 0; k < 3; k++) {
      txt(ctx, '0' + (k + 1), 98, ty + 112 + k * 60, '700 30px ' + SANS, '#eab45d');
      txt(ctx, C.TAKEAWAYS[k], 160, ty + 112 + k * 60, '700 38px ' + SERIF, '#f7efdd');
    }

    // footnotes and privacy
    var fy = 1970;
    ctx.strokeStyle = 'rgba(40,49,49,.18)'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(56, fy); ctx.lineTo(W - 56, fy); ctx.stroke();
    txt(ctx, '科学显微镜：看见真相 · V0.3.2', 56, fy + 42, '700 24px ' + SANS, '#27343a');
    txt(ctx, '本地 Canvas 生成 · 未上传个人数据', W - 56, fy + 42, '500 22px ' + SANS, '#657278', 'right');
    var d = new Date();
    var dateText = d.getFullYear() + '.' + String(d.getMonth() + 1).padStart(2, '0') + '.' + String(d.getDate()).padStart(2, '0');
    txt(ctx, '生成于 ' + dateText, W - 56, fy + 76, '500 21px ' + SANS, '#7d888b', 'right');
    txt(ctx, '海报中的数值与图形来自理想化模型，是模拟结果，不是实测。', 56, fy + 77, '500 23px ' + SANS, '#526168');
    txt(ctx, '三关图形为示意；不代替真实房间测量、人体试验或摄影测量。', 56, fy + 112, '500 23px ' + SANS, '#526168');
    txt(ctx, '姓名可留空，只画在这张本机图片里，不保存也不上传。', 56, fy + 147, '500 23px ' + SANS, '#526168');
    txt(ctx, '作者：魏少恒、张涵（共同作品，最终排序与分工以两位作者确认为准）', 56, fy + 184, '700 20px ' + SANS, '#2c3b41');
    return { width: W, height: H };
  }

  function toBlob(state, name) {
    return new Promise(function (resolve, reject) {
      try {
        var canvas = document.createElement('canvas');
        render(canvas, state, name);
        canvas.toBlob(function (blob) {
          if (blob) resolve(blob); else reject(new Error('海报生成失败'));
        }, 'image/png');
      } catch (err) { reject(err); }
    });
  }

  function fileName() {
    var d = new Date();
    return '我的真相海报_' + d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0') + '.png';
  }

  root.SciencePoster = { WIDTH: W, HEIGHT: H, render: render, toBlob: toBlob, fileName: fileName };
})(typeof window !== 'undefined' ? window : this);
