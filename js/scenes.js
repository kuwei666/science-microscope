/*!
 * 场景与动画。所有可视数值来自 ScienceModel；不读取预设结果。
 */
(function (root) {
  'use strict';

  var M = root.ScienceModel;
  var I = function (name, cls) { return root.ScienceIcons.icon(name, cls); };
  var DEG = Math.PI / 180;
  var instanceSeq = 0;
  var ROOM_TEMP_MIN = 28;
  var ROOM_TEMP_MAX = 36;

  function prefersReduced() {
    return !!(root.matchMedia && root.matchMedia('(prefers-reduced-motion: reduce)').matches);
  }

  function mulberry32(seed) {
    var a = seed >>> 0;
    return function () {
      a |= 0; a = a + 0x6D2B79F5 | 0;
      var t = Math.imul(a ^ a >>> 15, 1 | a);
      t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
      return ((t ^ t >>> 14) >>> 0) / 4294967296;
    };
  }

  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }

  function setSvgRotation(el, deg) {
    if (el) el.setAttribute('transform', 'rotate(' + deg.toFixed(2) + ' 110 110)');
  }

  function percent(v, max, digits) {
    return (100 * v / max).toFixed(digits == null ? 1 : digits) + '%';
  }

  /* ================================================================== *
   * 01 · WHEEL
   * ================================================================== */
  function wheelSpokes() {
    var out = '';
    for (var i = 0; i < 5; i++) {
      out += '<g transform="rotate(' + (i * 72) + ' 110 110)">' +
        '<line x1="110" y1="31" x2="110" y2="93" />' +
        '<circle cx="110" cy="52" r="2.2" class="wheel-nipple" />' +
        '</g>';
    }
    return out;
  }

  function wheelSvg(kind) {
    var uid = 'wh-' + kind + '-' + (++instanceSeq);
    var motor;
    if (kind === 'record') {
      motor = '<g class="wheel-rotor" data-wheel-rotor="record">' + wheelSpokes() +
        '<circle cx="110" cy="110" r="92" class="wheel-interior-rim" />' +
        '<circle cx="110" cy="110" r="18" class="wheel-hub" />' +
        '<circle cx="110" cy="110" r="7" class="wheel-hub-core" />' +
        '</g>';
    } else {
      motor = '<g class="wheel-ghost" data-wheel-ghost="true">' + wheelSpokes() + '</g>' +
        '<g class="wheel-ghost" data-wheel-ghost="true">' + wheelSpokes() + '</g>' +
        '<g class="wheel-rotor" data-wheel-rotor="true">' + wheelSpokes() +
        '<circle cx="110" cy="110" r="92" class="wheel-interior-rim" />' +
        '<circle cx="110" cy="110" r="18" class="wheel-hub" />' +
        '<circle cx="110" cy="110" r="7" class="wheel-hub-core" />' +
        '</g>';
    }
    return '<svg class="wheel-svg" viewBox="0 0 220 220" aria-hidden="true">' +
      '<defs>' +
      '<radialGradient id="' + uid + '-tire" cx="35%" cy="28%" r="80%"><stop offset="0" stop-color="#344453"/><stop offset="0.62" stop-color="#111c29"/><stop offset="1" stop-color="#060c14"/></radialGradient>' +
      '<radialGradient id="' + uid + '-rim" cx="35%" cy="25%" r="80%"><stop offset="0" stop-color="#fff4d9"/><stop offset="0.6" stop-color="#d8bd8d"/><stop offset="1" stop-color="#786242"/></radialGradient>' +
      '<radialGradient id="' + uid + '-hub" cx="35%" cy="25%" r="85%"><stop offset="0" stop-color="#ffe9b7"/><stop offset="1" stop-color="#7e5d32"/></radialGradient>' +
      '</defs>' +
      '<circle cx="110" cy="110" r="103" fill="none" stroke="#050a11" stroke-width="16" />' +
      '<circle cx="110" cy="110" r="103" fill="none" stroke="url(#' + uid + '-tire)" stroke-width="10" />' +
      '<circle cx="110" cy="110" r="96" fill="none" stroke="url(#' + uid + '-rim)" stroke-width="3.2" opacity="0.9" />' +
      motor +
      '<circle cx="110" cy="110" r="101.2" fill="none" stroke="#fff7e3" stroke-width="1" opacity="0.25" />' +
      '</svg>';
  }

  function wheelBackdrop() {
    var dots = '';
    var rnd = mulberry32(20261225);
    for (var i = 0; i < 64; i++) {
      var x = Math.round(rnd() * 1200);
      var y = Math.round(rnd() * 420);
      var r = 0.8 + rnd() * 1.4;
      dots += '<circle cx="' + x + '" cy="' + y + '" r="' + r.toFixed(1) + '" fill="#fff4d7" opacity="' + (0.22 + rnd() * 0.5).toFixed(2) + '"/>';
    }
    return '<svg class="wheel-backdrop" viewBox="0 0 1200 800" preserveAspectRatio="xMidYMid slice" aria-hidden="true">' +
      '<defs>' +
      '<linearGradient id="wh-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#071323"/><stop offset="0.5" stop-color="#1d2944"/><stop offset="0.78" stop-color="#64475d"/><stop offset="1" stop-color="#c07857"/></linearGradient>' +
      '<radialGradient id="wh-glow" cx="50%" cy="50%" r="50%"><stop offset="0" stop-color="#ffd293" stop-opacity="0.55"/><stop offset="0.5" stop-color="#ff9c64" stop-opacity="0.16"/><stop offset="1" stop-color="#ff9c64" stop-opacity="0"/></radialGradient>' +
      '<linearGradient id="wh-road" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2e2c3f"/><stop offset="1" stop-color="#0b111c"/></linearGradient>' +
      '<linearGradient id="wh-shade" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#07111e" stop-opacity="0"/><stop offset="1" stop-color="#07111e" stop-opacity="0.7"/></linearGradient>' +
      '</defs>' +
      '<rect width="1200" height="800" fill="url(#wh-sky)"/>' + dots +
      '<ellipse cx="930" cy="530" rx="330" ry="180" fill="url(#wh-glow)"/>' +
      '<circle cx="930" cy="498" r="70" fill="#ffd8a5" opacity="0.16"/>' +
      '<path d="M0 560 L70 536 L134 550 L200 524 L266 548 L332 532 L395 548 L464 530 L530 550 L612 538 L690 552 L760 532 L840 548 L920 540 L1000 548 L1200 520 L1200 800 L0 800Z" fill="#1c2337"/>' +
      '<path d="M0 615 L160 590 L284 603 L408 592 L552 612 L690 598 L820 609 L955 592 L1200 612 L1200 800 L0 800Z" fill="#111a2b"/>' +
      '<path d="M342 800 L555 592 L645 592 L858 800Z" fill="url(#wh-road)"/>' +
      '<path d="M603 615 L602 800" stroke="#f8d490" stroke-width="9" stroke-dasharray="28 28" opacity="0.65"/>' +
      '<path d="M345 800 L548 592 M855 800 L650 592" stroke="#f7cf94" stroke-width="4" opacity="0.33"/>' +
      '<g fill="#ffd79d">' +
      '<circle cx="110" cy="590" r="4" opacity=".7"/><circle cx="190" cy="580" r="3" opacity=".45"/><circle cx="380" cy="603" r="3" opacity=".4"/><circle cx="1040" cy="594" r="4" opacity=".75"/><circle cx="1110" cy="614" r="3" opacity=".5"/>' +
      '</g>' +
      '<rect y="610" width="1200" height="190" fill="url(#wh-shade)"/>' +
      '</svg>';
  }

  function wheelHTML(data) {
    var rps = data.rps;
    var fps = data.fps;
    var alias = M.wheelAlias(rps, fps);
    var recordDirection = alias.direction;
    var recordIcon = recordDirection === 'backward' ? 'rotate-ccw' : recordDirection === 'forward' ? 'rotate-cw' : 'circle-pause';
    var trueText = '车轮一直在向前转';
    var recordText = recordDirection === 'backward' ? '看起来在倒转' : recordDirection === 'forward' ? '看起来在向前转' : '看起来像停住';
    var recordSub = '每秒拍 ' + fps + ' 张';
    var aria = '对比画面：真实车轮一直在向前转。手机录像里，车轮' + recordText + '。';

    return '<div class="wheel-scene" data-scene="wheel" data-fps="' + fps + '" data-rps="' + rps + '" role="group" aria-label="' + aria + '">' +
      wheelBackdrop() +
      '<div class="wheel-panels">' +
      '<section class="wheel-panel wheel-true" aria-label="真实车轮：' + trueText + '">' +
      '<div class="wheel-panel-head">' +
      '<span class="wheel-head-icon">' + I('eye') + '</span>' +
      '<div><p class="wheel-kicker">亲眼所见</p><h2 class="wheel-panel-title">真实车轮</h2></div>' +
      '</div>' +
      '<div class="wheel-art">' + wheelSvg('true') + '</div>' +
      '<div class="wheel-readout"><span class="wheel-direction">' + I('rotate-cw') + trueText + '</span>' +
      '<span class="wheel-sub">' + (rps < 1 ? '骑得慢' : '骑得快') + '</span></div>' +
      '</section>' +
      '<section class="wheel-panel wheel-record is-' + recordDirection + '" aria-label="手机录像：' + recordText + '">' +
      '<div class="wheel-panel-head">' +
      '<span class="wheel-head-icon">' + I('camera') + '</span>' +
      '<div><p class="wheel-kicker">手机里</p><h2 class="wheel-panel-title">录像画面</h2></div>' +
      '</div>' +
      '<div class="wheel-art">' + wheelSvg('record') + '</div>' +
      '<div class="wheel-readout"><span class="wheel-direction">' + I(recordIcon) + recordText + '</span>' +
      '<span class="wheel-sub">' + recordSub + '</span></div>' +
      '</section>' +
      '</div>' +
      '</div>';
  }

  function mountWheel(el) {
    var fps = parseFloat(el.dataset.fps);
    var rps = parseFloat(el.dataset.rps);
    var trueRotors = Array.prototype.slice.call(el.querySelectorAll('[data-wheel-rotor="true"]'));
    var recordRotors = Array.prototype.slice.call(el.querySelectorAll('[data-wheel-rotor="record"]'));
    var ghosts = Array.prototype.slice.call(el.querySelectorAll('[data-wheel-ghost="true"]'));
    var reduce = prefersReduced();
    var raf = 0;
    var start = performance.now();

    if (reduce) {
      trueRotors.forEach(function (r) { setSvgRotation(r, 24); });
      recordRotors.forEach(function (r) { setSvgRotation(r, 0); });
      ghosts.forEach(function (g, i) { setSvgRotation(g, -(i + 1) * 6); });
      return { destroy: function () {} };
    }

    function frame(now) {
      raf = requestAnimationFrame(frame);
      // 真实车轮每一帧都按实际经过时间推进，尽量跟上屏幕刷新率；
      // 录像轮只在 1/fps 的采样时刻更新。
      var t = Math.max(0, (now - start) / 1000);
      var actualAngle = (t * rps * 360) % 360;
      trueRotors.forEach(function (r) { setSvgRotation(r, actualAngle); });
      ghosts.forEach(function (g, i) { setSvgRotation(g, actualAngle - (i + 1) * 6.5); });
      // 录像机只按 1/fps 秒取样；帧与帧之间保持画面不动。
      var sampledTime = Math.floor(t * fps + 1e-7) / fps;
      recordRotors.forEach(function (r) { setSvgRotation(r, (sampledTime * rps * 360) % 360); });
    }
    raf = requestAnimationFrame(frame);
    return { destroy: function () { cancelAnimationFrame(raf); } };
  }

  /* ================================================================== *
   * 01b · CAR + PHONE (hook / guess: no direction words, no answer)
   * ================================================================== */
  function carBackdrop() {
    var dots = '';
    var rnd = mulberry32(5512);
    for (var i = 0; i < 72; i++) {
      var x = Math.round(rnd() * 1200), y = Math.round(rnd() * 360);
      dots += '<circle cx="' + x + '" cy="' + y + '" r="' + (0.8 + rnd() * 1.4).toFixed(1) +
        '" fill="#fff3d3" opacity="' + (0.2 + rnd() * 0.55).toFixed(2) + '"/>';
    }
    return '<svg class="car-backdrop" viewBox="0 0 1200 800" preserveAspectRatio="xMidYMid slice" aria-hidden="true">' +
      '<defs>' +
      '<linearGradient id="car-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#071323"/><stop offset="0.48" stop-color="#192845"/><stop offset="0.73" stop-color="#4a3d5d"/><stop offset="0.83" stop-color="#bb795a"/><stop offset="1" stop-color="#f2b372"/></linearGradient>' +
      '<radialGradient id="car-sun" cx="50%" cy="50%" r="50%"><stop offset="0" stop-color="#ffdba8" stop-opacity=".5"/><stop offset="0.5" stop-color="#ffab6b" stop-opacity=".15"/><stop offset="1" stop-color="#ffab6b" stop-opacity="0"/></radialGradient>' +
      '<linearGradient id="car-ground" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#252a3d"/><stop offset="1" stop-color="#080e18"/></linearGradient>' +
      '<linearGradient id="car-road" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#383449"/><stop offset="0.35" stop-color="#1b2031"/><stop offset="1" stop-color="#090e18"/></linearGradient>' +
      '</defs>' +
      '<rect width="1200" height="800" fill="url(#car-sky)"/>' + dots +
      '<ellipse cx="870" cy="525" rx="340" ry="170" fill="url(#car-sun)"/>' +
      '<path d="M0 500 L80 482 L156 490 L238 468 L310 486 L392 472 L470 490 L552 476 L640 492 L735 481 L820 494 L915 480 L1000 492 L1080 473 L1200 486 L1200 620 L0 620Z" fill="#151e31"/>' +
      '<path d="M0 566 L1000 554 L1200 566 L1200 640 L0 640Z" fill="url(#car-ground)"/>' +
      '<rect y="604" width="1200" height="196" fill="url(#car-road)"/>' +
      '<path d="M0 605 H1200" stroke="#ffd59a" stroke-width="2.5" opacity=".26"/>' +
      '<path d="M0 700 H1200" stroke="#eea86e" stroke-width="1.3" opacity=".14"/>' +
      // two street lamps far left/right
      '<g opacity=".9"><path d="M46 604V340" stroke="#080e17" stroke-width="7"/><path d="M46 340 Q46 310 76 310" stroke="#080e17" stroke-width="7" fill="none"/><circle cx="80" cy="310" r="42" fill="url(#car-sun)"/><circle cx="80" cy="310" r="8" fill="#ffe3ae"/><path d="M1120 604V352" stroke="#080e17" stroke-width="7"/><path d="M1120 352 Q1120 322 1090 322" stroke="#080e17" stroke-width="7" fill="none"/><circle cx="1086" cy="322" r="42" fill="url(#car-sun)"/><circle cx="1086" cy="322" r="8" fill="#ffe3ae"/></g>' +
      '</svg>';
  }

  function carBodySVG() {
    return '<svg class="car-shape-svg" viewBox="0 0 620 260" aria-hidden="true">' +
      '<defs>' +
      '<linearGradient id="car-body-grad" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffc37f"/><stop offset="0.55" stop-color="#db8550"/><stop offset="1" stop-color="#8b4735"/></linearGradient>' +
      '<linearGradient id="car-window-grad" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#36577a"/><stop offset="0.55" stop-color="#172b44"/><stop offset="1" stop-color="#0a1626"/></linearGradient>' +
      '<linearGradient id="car-roof-grad" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffe3b6"/><stop offset="1" stop-color="#e49960"/></linearGradient>' +
      '</defs>' +
      '<ellipse cx="312" cy="226" rx="287" ry="24" fill="#03060c" opacity=".55"/>' +
      '<path d="M22 186 C24 166 42 153 78 149 L120 145 C150 105 192 86 250 83 L360 83 C410 86 449 103 486 136 L558 149 C584 154 596 169 594 191 L589 204 L490 204 C486 161 461 136 426 136 C390 136 365 161 362 204 L226 204 C222 161 196 136 162 136 C128 136 102 160 96 204 L32 204 C23 202 20 197 22 186 Z" fill="url(#car-body-grad)" stroke="#ffdfb0" stroke-width="2" stroke-opacity=".42"/>' +
      '<path d="M132 145 C158 110 196 96 248 94 L365 94 C408 98 442 113 475 141Z" fill="url(#car-roof-grad)" opacity=".85"/>' +
      '<path d="M168 139 C190 110 219 102 253 100 L298 100 L298 139 Z" fill="url(#car-window-grad)" stroke="#07111c" stroke-width="2.5"/>' +
      '<path d="M313 100 L360 100 C394 103 423 118 448 139 L313 139 Z" fill="url(#car-window-grad)" stroke="#07111c" stroke-width="2.5"/>' +
      '<path d="M300 100 L300 144" stroke="#ffdcb0" stroke-width="4" opacity=".72"/>' +
      '<path d="M126 144 Q310 158 475 144" stroke="#8b4c35" stroke-width="2" opacity=".5" fill="none"/>' +
      '<path d="M300 148 L298 198 M375 150 L370 195" stroke="#7b3f2f" stroke-width="2" opacity=".55"/>' +
      '<rect x="283" y="158" width="24" height="6" rx="3" fill="#ffe1b0" opacity=".82"/><rect x="390" y="158" width="24" height="6" rx="3" fill="#ffe1b0" opacity=".82"/>' +
      '<rect x="557" y="160" width="30" height="15" rx="7" fill="#ffe7a5" stroke="#fff6dc" stroke-width="1.5"/><rect x="23" y="159" width="12" height="20" rx="5" fill="#ff8c71"/>' +
      '<rect x="18" y="189" width="79" height="11" rx="5" fill="#4c3030" opacity=".75"/><rect x="502" y="190" width="89" height="11" rx="5" fill="#4c3030" opacity=".75"/>' +
      '<circle cx="588" cy="180" r="25" fill="#ffe2a3" opacity=".14"/>' +
      '</svg>';
  }

  function carHTML(data) {
    var rps = data.rps == null ? 1 : data.rps;
    var fps = data.fps == null ? 8 : data.fps;
    return '<div class="car-scene" data-scene="wheelcar" data-fps="' + fps + '" data-rps="' + rps + '" role="group" aria-label="路上，一辆小车向前开。手机录像里，车轮的转动和眼睛看到的不一样。">' +
      carBackdrop() +
      '<div class="car-lane" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i></div>' +
      '<div class="car-tag">' + I('arrow-right') + '<span>小车向前开</span></div>' +
      '<div class="car-body-wrap">' +
      '<div class="car-beam" aria-hidden="true"></div>' +
      '<div class="car-body">' + carBodySVG() + '</div>' +
      '<div class="car-wheel car-wheel-rear">' + wheelSvg('true') + '</div>' +
      '<div class="car-wheel car-wheel-front">' + wheelSvg('true') + '</div>' +
      '</div>' +
      '<div class="car-phone">' +
      '<div class="car-phone-head"><span class="car-rec-dot"></span><span>手机录像</span><span class="car-phone-fps">每秒 ' + fps + ' 张</span></div>' +
      '<div class="car-phone-screen">' + wheelSvg('record') + '</div>' +
      '</div>' +
      '</div>';
  }

  /* ================================================================== *
   * 01b-2 · CAMPUS BIKE + PASSER-BY PHONE (V0.3.2 hook / guess)
   * ================================================================== */
  function bikeBackdrop() {
    var dots = '';
    var rnd = mulberry32(8132);
    for (var i = 0; i < 82; i++) {
      var x = Math.round(rnd() * 1200), y = Math.round(rnd() * 370);
      dots += '<circle cx="' + x + '" cy="' + y + '" r="' + (0.7 + rnd() * 1.3).toFixed(1) +
        '" fill="#fff3d3" opacity="' + (0.18 + rnd() * 0.5).toFixed(2) + '"/>';
    }
    var libWindows = '';
    for (var r = 0; r < 3; r++) for (var c = 0; c < 6; c++) {
      libWindows += '<rect x="' + (724 + c * 47) + '" y="' + (408 + r * 43) + '" width="25" height="25" rx="3" fill="' +
        ((r + c) % 4 ? '#ffd690' : '#7d8b98') + '" opacity="' + ((r + c) % 4 ? (0.58 + (r * c % 3) * 0.1) : 0.3) + '"/>';
    }
    return '<svg class="bike-backdrop" viewBox="0 0 1200 800" preserveAspectRatio="xMidYMid slice" aria-hidden="true">' +
      '<defs>' +
      '<linearGradient id="bk-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#06111f"/><stop offset="0.5" stop-color="#182744"/><stop offset="0.78" stop-color="#4a3d5b"/><stop offset="0.91" stop-color="#bb785c"/><stop offset="1" stop-color="#de9b67"/></linearGradient>' +
      '<radialGradient id="bk-glow" cx="50%" cy="50%" r="50%"><stop offset="0" stop-color="#ffdba8" stop-opacity=".42"/><stop offset="0.55" stop-color="#ffab6b" stop-opacity=".11"/><stop offset="1" stop-color="#ffab6b" stop-opacity="0"/></radialGradient>' +
      '<linearGradient id="bk-road" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#353145"/><stop offset="0.4" stop-color="#1b2032"/><stop offset="1" stop-color="#080e18"/></linearGradient>' +
      '<linearGradient id="bk-tree" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#284c4a"/><stop offset="1" stop-color="#0d2227"/></linearGradient>' +
      '</defs>' +
      '<rect width="1200" height="800" fill="url(#bk-sky)"/>' + dots +
      '<circle cx="933" cy="155" r="42" fill="#ffe1ab" opacity=".82"/>' +
      '<ellipse cx="933" cy="155" rx="160" ry="120" fill="url(#bk-glow)"/>' +
      '<path d="M0 535 L80 518 L156 526 L238 502 L314 522 L398 510 L476 530 L564 514 L650 531 L742 516 L826 534 L918 518 L1000 532 L1080 512 L1200 526 L1200 640 L0 640Z" fill="#131e31"/>' +
      '<path d="M0 570 L1000 556 L1200 570 L1200 640 L0 640Z" fill="#18263a"/>' +
      // campus library with a low roof and warm windows
      '<g class="bike-library">' +
      '<rect x="690" y="362" width="360" height="191" rx="4" fill="#1b2a40" stroke="#b99b77" stroke-width="2"/>' +
      '<path d="M670 362 L870 292 L1070 362Z" fill="#263850" stroke="#d7ba8e" stroke-width="2"/>' +
      '<path d="M824 314 H916 V348 H824Z" fill="#142237" stroke="#d7ba8e" stroke-width="1.6"/>' +
      '<circle cx="870" cy="332" r="8" fill="#ffdb9d"/><path d="M870 332 V325 M870 332 L876 336" stroke="#8a6c54" stroke-width="2"/>' +
      libWindows +
      '<rect x="848" y="495" width="46" height="58" rx="3" fill="#ffdfad" opacity=".75"/><path d="M871 495 V553" stroke="#695247" stroke-width="2.5"/>' +
      '<path d="M714 553 H1026" stroke="#d8b387" stroke-width="2" opacity=".35"/>' +
      '</g>' +
      // campus gate pillars
      '<g><rect x="1082" y="425" width="30" height="145" rx="4" fill="#3b3540" stroke="#d8b88e" stroke-width="2"/>' +
      '<rect x="1142" y="425" width="30" height="145" rx="4" fill="#3b3540" stroke="#d8b88e" stroke-width="2"/>' +
      '<path d="M1088 425 Q1127 386 1166 425" fill="none" stroke="#e3bf8b" stroke-width="6"/>' +
      '<circle cx="1112" cy="392" r="16" fill="url(#bk-glow)"/><circle cx="1112" cy="392" r="4" fill="#ffe6b1"/></g>' +
      // trees
      '<g class="bike-tree"><rect x="92" y="432" width="17" height="132" rx="5" fill="#3a302f"/>' +
      '<circle cx="77" cy="403" r="61" fill="url(#bk-tree)"/><circle cx="142" cy="384" r="70" fill="url(#bk-tree)"/><circle cx="56" cy="349" r="46" fill="url(#bk-tree)"/><circle cx="120" cy="330" r="49" fill="url(#bk-tree)"/></g>' +
      '<g class="bike-tree bike-tree-small"><rect x="1130" y="480" width="11" height="92" rx="4" fill="#3a302f"/><circle cx="1122" cy="457" r="38" fill="url(#bk-tree)"/><circle cx="1154" cy="441" r="42" fill="url(#bk-tree)"/></g>' +
      // street lamp
      '<g><path d="M604 616V354" stroke="#060d17" stroke-width="6"/><path d="M604 354 Q604 324 636 324" stroke="#060d17" stroke-width="6" fill="none"/>' +
      '<circle cx="634" cy="324" r="36" fill="url(#bk-glow)"/><circle cx="634" cy="324" r="7" fill="#ffe4ae"/></g>' +
      // road and markings
      '<rect y="602" width="1200" height="198" fill="url(#bk-road)"/>' +
      '<path d="M0 603 H1200" stroke="#ffd59a" stroke-width="2.5" opacity=".24"/>' +
      '<path d="M0 721 H1200" stroke="#eea86e" stroke-width="1.4" opacity=".15"/>' +
      '<g fill="#f4c48e" opacity=".46"><rect x="120" y="684" width="120" height="5" rx="2.5"/><rect x="470" y="684" width="120" height="5" rx="2.5"/><rect x="820" y="684" width="120" height="5" rx="2.5"/></g>' +
      '</svg>';
  }

  function bikeRiderSVG() {
    return '<svg class="bike-rider-svg" viewBox="0 0 600 360" aria-hidden="true">' +
      '<g fill="none" stroke-linecap="round" stroke-linejoin="round">' +
      // bicycle frame
      '<path d="M130 270 L244 168 L408 162 L468 270" stroke="#e6c18c" stroke-width="8"/>' +
      '<path d="M244 168 L290 270 L408 162" stroke="#d6a878" stroke-width="8"/>' +
      '<path d="M130 270 L290 270" stroke="#c39b73" stroke-width="6"/>' +
      '<path d="M244 168 L220 143 L204 148" stroke="#c5d7cc" stroke-width="7"/>' +
      '<path d="M262 166 L242 148" stroke="#c5d7cc" stroke-width="5"/>' +
      '<path d="M408 162 L422 137 L454 140" stroke="#c5d7cc" stroke-width="6"/>' +
      '<path d="M422 137 L438 118" stroke="#c5d7cc" stroke-width="5"/>' +
      '</g>' +
      '<circle cx="290" cy="270" r="29" fill="#102131" stroke="#e5c590" stroke-width="4"/><circle cx="290" cy="270" r="8" fill="#d7b680"/>' +
      '<path d="M260 286 L323 254 M280 290 L300 250" stroke="#b3b9b0" stroke-width="4" stroke-linecap="round"/>' +
      // rider: a simple student silhouette leaning forward, not a photo
      '<path d="M247 171 C275 137 329 112 374 111 C392 116 401 132 394 147 C351 153 312 177 284 202Z" fill="#385d73" stroke="#f5e0bd" stroke-width="2.5"/>' +
      '<path d="M292 157 C316 192 319 228 309 260 L327 263 C346 227 345 187 326 156Z" fill="#22384a" stroke="#d6c09b" stroke-width="2"/>' +
      '<path d="M257 168 C267 205 277 239 286 264 L304 259 C297 229 286 194 276 170Z" fill="#1c2f3f" stroke="#d6c09b" stroke-width="2"/>' +
      '<path d="M388 128 Q420 126 443 140" stroke="#385d73" stroke-width="13" fill="none" stroke-linecap="round"/>' +
      '<circle cx="445" cy="141" r="8" fill="#d6a27e"/>' +
      '<circle cx="398" cy="78" r="28" fill="#d7a47e"/>' +
      '<path d="M369 74 C372 41 409 34 429 56 C435 63 430 79 419 79 C401 61 386 67 369 74Z" fill="#1c2c37"/>' +
      '<path d="M369 74 C372 64 379 58 386 53" stroke="#82adac" stroke-width="4" fill="none" opacity=".9"/>' +
      '<path d="M389 84 Q398 91 407 84" stroke="#603b34" stroke-width="2.6" fill="none" stroke-linecap="round"/>' +
      '<path d="M307 263 L331 263" stroke="#e7d1ae" stroke-width="7" stroke-linecap="round"/>' +
      '<path d="M403 125 L433 129" stroke="#e7d1ae" stroke-width="6" stroke-linecap="round"/>' +
      '</svg>';
  }

  function bikeHTML(data) {
    var rps = data.rps == null ? 1 : data.rps;
    var fps = data.fps == null ? 8 : data.fps;
    return '<div class="bike-scene" data-scene="bike" data-fps="' + fps + '" data-rps="' + rps + '" role="group" aria-label="校园路边，一位同学骑着自行车往前。路人举着手机录下车轮。">' +
      bikeBackdrop() +
      '<div class="bike-tag">' + I('map-pin') + '<span>放学路上 · 校园路边</span></div>' +
      '<div class="bike-rider-wrap">' +
      '<div class="bike-wheel bike-wheel-rear">' + wheelSvg('true') + '</div>' +
      '<div class="bike-wheel bike-wheel-front">' + wheelSvg('true') + '</div>' +
      bikeRiderSVG() +
      '</div>' +
      '<div class="car-phone bike-phone">' +
      '<div class="car-phone-head"><span class="car-rec-dot"></span><span>路人手机里</span></div>' +
      '<div class="car-phone-screen">' + wheelSvg('record') + '</div>' +
      '</div>' +
      '</div>';
  }

  /* ================================================================== *
   * 01c · FRAME BY FRAME (red marker + ghost + arcs)
   * ================================================================== */
  function framePolar(r, deg) {
    return [360 + Math.sin(deg * DEG) * r, 360 - Math.cos(deg * DEG) * r];
  }

  function frameArc(r, a0, a1) {
    var p0 = framePolar(r, a0), p1 = framePolar(r, a1);
    var sweep = a1 > a0 ? 1 : 0;
    return 'M' + p0[0].toFixed(1) + ' ' + p0[1].toFixed(1) + ' A' + r + ' ' + r +
      ' 0 0 ' + sweep + ' ' + p1[0].toFixed(1) + ' ' + p1[1].toFixed(1);
  }

  function frameSpokes(angle, marked, adjacent, ghost) {
    var out = '';
    for (var i = 0; i < 5; i++) {
      var a = angle + i * 72;
      var p0 = framePolar(54, a), p1 = framePolar(190, a);
      var cls = 'frame-spoke';
      if (i === 0) cls += ' is-marked';
      if (adjacent && i === 4) cls += ' is-adjacent';
      out += '<line class="' + cls + '" x1="' + p0[0].toFixed(1) + '" y1="' + p0[1].toFixed(1) +
        '" x2="' + p1[0].toFixed(1) + '" y2="' + p1[1].toFixed(1) + '"/>';
    }
    if (marked) {
      var mp = framePolar(152, angle);
      out += '<circle class="frame-mark-dot" cx="' + mp[0].toFixed(1) + '" cy="' + mp[1].toFixed(1) + '" r="14"/>';
      if (!ghost) out += '<circle class="frame-mark-ring" cx="' + mp[0].toFixed(1) + '" cy="' + mp[1].toFixed(1) + '" r="22"/>';
    }
    if (ghost) {
      var gp = framePolar(152, angle);
      out += '<circle class="frame-ghost-dot" cx="' + gp[0].toFixed(1) + '" cy="' + gp[1].toFixed(1) + '" r="11"/>';
    }
    return out;
  }

  function frameWheelSVG(n, alias, uid) {
    uid = uid || ('frm' + (++instanceSeq));
    var angle = n * Math.abs(alias.actualStepDeg);
    var prev = angle - Math.abs(alias.actualStepDeg);
    var ghost = n > 0 ? '<g class="frame-ghost" opacity=".2">' + frameSpokes(prev, true, false, true) + '</g>' : '';
    var arcs = '';
    if (n > 0) {
      arcs = '<g class="frame-arcs" aria-hidden="true">' +
        '<path class="frame-arc-true" d="' + frameArc(274, prev, angle) + '" marker-end="url(#' + uid + '-arrow-true)"/>' +
        '<path class="frame-arc-false" d="' + frameArc(242, prev, prev + alias.aliasStepDeg) + '" marker-end="url(#' + uid + '-arrow-false)"/>' +
        '</g>';
    }
    return '<svg class="frame-svg" viewBox="0 0 720 720" aria-hidden="true">' +
      '<defs>' +
      '<marker id="' + uid + '-arrow-true" markerUnits="userSpaceOnUse" markerWidth="27" markerHeight="27" viewBox="0 0 10 10" refX="7" refY="5" orient="auto"><path d="M0 0L10 5L0 10Z" fill="#9ce7d4"/></marker>' +
      '<marker id="' + uid + '-arrow-false" markerUnits="userSpaceOnUse" markerWidth="25" markerHeight="25" viewBox="0 0 10 10" refX="7" refY="5" orient="auto"><path d="M0 0L10 5L0 10Z" fill="#ffb49a"/></marker>' +
      '<radialGradient id="' + uid + '-rim-grad" cx="35%" cy="25%" r="80%"><stop offset="0" stop-color="#fff4da"/><stop offset="0.6" stop-color="#d5ba8a"/><stop offset="1" stop-color="#75613f"/></radialGradient>' +
      '</defs>' +
      '<circle cx="360" cy="360" r="223" fill="none" stroke="#060b12" stroke-width="20"/>' +
      '<circle cx="360" cy="360" r="218" fill="none" stroke="url(#' + uid + '-rim-grad)" stroke-width="5"/>' +
      '<circle cx="360" cy="360" r="201" fill="none" stroke="#f6e8ce" stroke-width="1.7" opacity=".45"/>' +
      ghost +
      '<g class="frame-current">' + frameSpokes(angle, true, n > 0, false) + '</g>' +
      '<circle cx="360" cy="360" r="25" class="frame-hub"/>' +
      '<circle cx="360" cy="360" r="10" class="frame-hub-core"/>' +
      arcs +
      '</svg>';
  }

  function frameHTML(data) {
    var n = Math.max(0, data.frame || 0);
    var alias = M.wheelAlias(1, M.WHEEL.frameFps, M.WHEEL.spokes);
    var step = Math.abs(alias.actualStepDeg).toFixed(0);
    var back = Math.abs(alias.aliasStepDeg).toFixed(0);
    var aria = n > 0
      ? '第 ' + (n + 1) + ' 张。红标记辐条比上一张向前 ' + step + ' 度；旁边未标记的辐条落在上一张红标记的后面 ' + back + ' 度。'
      : '第 1 张。五根辐条里，有一根贴着红色标记。';
    return '<div class="frame-scene" data-scene="frames" data-frame="' + n + '" data-steps="' + n + '" role="group" aria-label="' + aria + '">' +
      wheelBackdrop() +
      '<div class="frame-top"><span class="frame-count">' + (n === 0 ? '第 1 张' : '第 ' + (n + 1) + ' 张') + '</span>' +
      (n > 0 ? '<span class="frame-ghost-note">淡色 = 上一张</span>' : '<span class="frame-ghost-note">贴了红标记</span>') + '</div>' +
      '<div class="frame-wheel-wrap">' + frameWheelSVG(n, alias) + '</div>' +
      (n > 0
        ? '<div class="frame-legend">' +
          '<span class="fl-item is-true">' + I('rotate-cw') + '真：红标记向前 +' + step + '°</span>' +
          '<span class="fl-item is-false">' + I('rotate-ccw') + '认错：旁边辐条 ' + '−' + back + '°</span>' +
          '</div>'
        : '<div class="frame-empty-note">点「拍下一张」，看看上一张的影子</div>') +
      '</div>';
  }

  function stripFrameSVG(n, alias) {
    var angle = n * Math.abs(alias.actualStepDeg);
    return '<svg class="frame-svg" viewBox="0 0 720 720" aria-hidden="true">' +
      '<circle cx="360" cy="360" r="223" fill="none" stroke="#060b12" stroke-width="20"/>' +
      '<circle cx="360" cy="360" r="218" fill="none" stroke="#d3b384" stroke-width="5"/>' +
      '<circle cx="360" cy="360" r="201" fill="none" stroke="#f6e8ce" stroke-width="1.7" opacity=".45"/>' +
      '<g class="frame-current">' + frameSpokes(angle, true, false, false) + '</g>' +
      '<circle cx="360" cy="360" r="25" class="frame-hub"/><circle cx="360" cy="360" r="10" class="frame-hub-core"/>' +
      '</svg>';
  }

  function photoLabHTML(stage) {
    stage = Math.max(0, Math.min(2, Number(stage) || 0));
    var alias = M.wheelAlias(1, M.WHEEL.frameFps, M.WHEEL.spokes);
    if (stage === 0) {
      return '<div class="photo-lab photo-lab--video" data-scene="photoLab" data-stage="0" role="group" aria-label="手机正录着车轮。点“把视频暂停，拆成照片”看看它由什么组成。">' +
        wheelBackdrop() +
        '<div class="photo-top"><span class="frame-count">手机录像</span><span class="frame-ghost-note">先看这段录像</span></div>' +
        '<div class="photo-video"><div class="photo-video-phone">' +
        '<div class="photo-video-head"><span class="car-rec-dot"></span>手机录像</div>' +
        '<div class="photo-video-screen">' + wheelSvg('record') + '</div>' +
        '</div></div>' +
        '<div class="photo-note">录像里的车轮，正在转。</div>' +
        '</div>';
    }
    if (stage === 1) {
      var strip = '';
      for (var i = 0; i < 5; i++) {
        strip += '<div class="photo-strip-frame"><div class="photo-strip-svg">' + stripFrameSVG(i, alias) + '</div><span>第 ' + (i + 1) + ' 张</span></div>';
      }
      return '<div class="photo-lab photo-lab--strip" data-scene="photoLab" data-stage="1" role="group" aria-label="把手机录像暂停后，拆成一排连续拍下的照片。点“放大相邻两张”看它们差了多少。">' +
        wheelBackdrop() +
        '<div class="photo-top"><span class="frame-count">拆成一排照片</span><span class="frame-ghost-note">每一张，隔一小会儿</span></div>' +
        '<div class="photo-strip">' + strip + '</div>' +
        '<div class="photo-note">照片是分开拍的，不是一条连续的线。</div>' +
        '</div>';
    }
    return '<div class="photo-lab photo-lab--adjacent" data-scene="photoLab" data-stage="2" role="group" aria-label="把相邻两张放大：红标记辐条真实向前；旁边没有标记的辐条却看起来向后，所以眼睛容易接错。">' +
      wheelBackdrop() +
      '<div class="photo-top"><span class="frame-count">放大相邻两张</span><span class="frame-ghost-note">只差了一小会儿</span></div>' +
      '<div class="photo-adjacent">' +
      '<div class="photo-shot photo-shot--prev"><span class="photo-shot-tag">上一张</span><div class="photo-shot-wheel">' + frameWheelSVG(0, alias, 'adj-prev') + '</div></div>' +
      '<div class="photo-shot photo-shot--next"><span class="photo-shot-tag">下一张</span><div class="photo-shot-wheel">' + frameWheelSVG(1, alias, 'adj-next') + '</div></div>' +
      '</div>' +
      '<div class="photo-legend"><span class="fl-item is-true">' + I('rotate-cw') + '红标记：真的向前转</span>' +
      '<span class="fl-item is-false">' + I('rotate-ccw') + '旁边那根：看着在退后</span></div>' +
      '</div>';
  }

  /* ================================================================== *
   * 02 · FAN ROOM (SVG cutaway; identical markup, only state changes)
   * ================================================================== */
  function boxSvg(uid, state) {
    var fanOn = !!state.fanOn;
    var tempC = Number(state.tempC);
    if (!isFinite(tempC)) tempC = ROOM_TEMP_MIN;
    var pct = clamp((tempC - ROOM_TEMP_MIN) / (ROOM_TEMP_MAX - ROOM_TEMP_MIN), 0.04, 1);
    var fillTop = 184 + (1 - pct) * 66;
    var fillH = Math.max(4, 260 - fillTop);
    var offT = M.idealBoxTemperature({ fanOn: false });
    var onT = M.idealBoxTemperature({ fanOn: true });
    var heatP = clamp((tempC - offT) / Math.max(0.001, onT - offT), 0, 1);
    var blades = '';
    for (var i = 0; i < 3; i++) {
      blades += '<path d="M180 132 C168 109 172 91 190 83 C205 97 201 121 189 135Z" transform="rotate(' + (i * 120) + ' 180 132)" fill="#e8ddc7" opacity=".9"/>';
    }
    var air = fanOn
      ? '<g class="fan-air" aria-hidden="true"><path d="M126 112 C106 100 96 130 74 120"/><path d="M123 136 C99 129 90 156 72 150"/><path d="M234 112 C254 100 264 130 286 120"/><path d="M237 136 C261 129 270 156 288 150"/></g>'
      : '';
    return '<svg class="room-svg box-svg" viewBox="0 0 360 400" preserveAspectRatio="xMidYMid meet" aria-hidden="true">' +
      '<defs>' +
      '<linearGradient id="' + uid + '-box-outer" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#b8c9ba"/><stop offset="1" stop-color="#637b72"/></linearGradient>' +
      '<linearGradient id="' + uid + '-box-insul" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e3e8d8"/><stop offset="1" stop-color="#b9c4b2"/></linearGradient>' +
      '<radialGradient id="' + uid + '-box-air" cx="50%" cy="40%" r="72%"><stop offset="0" stop-color="#2c5a57"/><stop offset="0.62" stop-color="#143b3d"/><stop offset="1" stop-color="#092023"/></radialGradient>' +
      '<pattern id="' + uid + '-box-hatch" width="14" height="14" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><path d="M0 0 V14" stroke="#61756b" stroke-width="2.2" opacity=".42"/></pattern>' +
      '<radialGradient id="' + uid + '-box-glow" cx="50%" cy="50%" r="50%"><stop offset="0" stop-color="#b8f4e2" stop-opacity=".12"/><stop offset="1" stop-color="#b8f4e2" stop-opacity="0"/></radialGradient>' +
      '<radialGradient id="' + uid + '-box-heat" cx="50%" cy="50%" r="50%"><stop offset="0" stop-color="#ffd28d" stop-opacity=".62"/><stop offset=".52" stop-color="#ff956c" stop-opacity=".26"/><stop offset="1" stop-color="#ff956c" stop-opacity="0"/></radialGradient>' +
      '</defs>' +
      '<rect width="360" height="400" fill="#081a20" fill-opacity=".42"/>' +
      '<ellipse cx="180" cy="365" rx="154" ry="21" fill="#02080c" opacity=".55"/>' +
      // transparent-looking double-layer insulated casing (glass-like outer shell + insulation hatch)
      '<rect x="15" y="18" width="330" height="328" rx="38" fill="#1d3038" fill-opacity=".62" stroke="#a8c4ba" stroke-opacity=".8" stroke-width="3"/>' +
      '<rect x="24" y="27" width="312" height="310" rx="31" fill="url(#' + uid + '-box-outer)" fill-opacity=".82" stroke="#d9e2d3" stroke-opacity=".82" stroke-width="2.5"/>' +
      '<rect x="37" y="40" width="286" height="284" rx="25" fill="url(#' + uid + '-box-insul)" fill-opacity=".72"/>' +
      '<rect x="37" y="40" width="286" height="284" rx="25" fill="url(#' + uid + '-box-hatch)" opacity=".85"/>' +
      '<rect x="37" y="40" width="286" height="284" rx="25" fill="none" stroke="#647a70" stroke-width="2" opacity=".7"/>' +
      '<rect x="47" y="50" width="266" height="264" rx="20" fill="none" stroke="#f2f5e8" stroke-width="1.6" opacity=".65" stroke-dasharray="5 6"/>' +
      // the sealed air chamber: no window, no furniture, no plant
      '<rect x="67" y="70" width="226" height="224" rx="18" fill="url(#' + uid + '-box-air)" fill-opacity=".9" stroke="#b9ddcf" stroke-opacity=".85" stroke-width="2"/>' +
      '<path d="M84 90 Q132 71 204 78 L156 286 Q111 296 82 274Z" fill="#d9fff4" opacity=".045" pointer-events="none"/>' +
      '<ellipse cx="180" cy="148" rx="128" ry="112" fill="url(#' + uid + '-box-glow)"/>' +
      '<ellipse class="box-heat-glow" data-box-heat cx="180" cy="220" rx="124" ry="108" fill="url(#' + uid + '-box-heat)" style="opacity:' + heatP.toFixed(2) + '"/>' +
      // fan (same visual language as the room fan; the only moving object)
      '<g class="room-fan">' +
      '<ellipse cx="180" cy="288" rx="30" ry="8" fill="#041013" opacity=".5"/>' +
      '<ellipse cx="180" cy="285" rx="26" ry="7" fill="#8e9f94"/>' +
      '<ellipse cx="180" cy="282" rx="19" ry="5" fill="#d8d9c5"/>' +
      '<path d="M176 186 V282 H184 V186Z" fill="#d7d6c2"/><path d="M178 186 V282 H182 V186Z" fill="#798b81"/>' +
      '<circle cx="180" cy="132" r="56" fill="#061a20" fill-opacity=".55" stroke="#d9e4d7" stroke-width="3.2"/>' +
      '<circle cx="180" cy="132" r="47" fill="none" stroke="#a8c9c5" stroke-width="1.2" opacity=".45"/>' +
      '<g class="fan-rotor" data-fan-rotor="' + (fanOn ? 'on' : 'off') + '">' + blades + '</g>' +
      '<circle cx="180" cy="132" r="10" fill="#d2c7ae" stroke="#605e50" stroke-width="2"/><circle cx="180" cy="132" r="4.2" fill="#7d7767"/>' +
      '<g stroke="#d9cfb8" stroke-width="1.2" opacity=".55" fill="none"><circle cx="180" cy="132" r="52" stroke-dasharray="2 7"/><path d="M180 76 V188 M124 132 H236 M140 92 L220 172 M220 92 L140 172"/></g>' +
      '</g>' + air +
      // thermometer inside the box (its liquid level is updated with the model value)
      '<g class="box-thermo" aria-hidden="true">' +
      '<text x="277" y="159" text-anchor="middle" font-size="10" fill="#cde4d7" opacity=".8" style="font-family:var(--sans)">温度计</text>' +
      '<rect x="269" y="168" width="16" height="98" rx="8" fill="rgba(236,252,243,.08)" stroke="#cde4d7" stroke-width="2"/>' +
      '<rect data-box-thermo x="273" y="' + fillTop.toFixed(1) + '" width="8" height="' + fillH.toFixed(1) + '" rx="4" fill="#ffb471"/>' +
      '<circle cx="277" cy="272" r="15" fill="#ffb471" stroke="#cde4d7" stroke-width="2"/>' +
      '<path d="M272 180 V254" stroke="#fff7e9" stroke-width="1.6" opacity=".25" stroke-linecap="round"/>' +
      '</g>' +
      '</svg>';
  }

  function roomSvg(uid, state) {
    if (state.box) return boxSvg(uid, state);
    var fanOn = !!state.fanOn;
    var windowOpen = !!state.windowOpen;

    var windowInterior = windowOpen
      ? '<g clip-path="url(#' + uid + '-winclip)">' +
        '<rect x="47" y="64" width="89" height="103" fill="url(#' + uid + '-sky)"/>' +
        '<circle cx="116" cy="85" r="13" fill="#ffd79d"/>' +
        '<path d="M47 143 Q76 126 105 143 T136 142 V167 H47Z" fill="#6a5b68" opacity=".78"/>' +
        '<path d="M48 65 L73 72 L73 157 L48 165Z" fill="#f4e6cf" opacity=".94" stroke="#a68f70" stroke-width="1.2"/>' +
        '<path d="M135 65 L110 72 L110 157 L135 165Z" fill="#f4e6cf" opacity=".94" stroke="#a68f70" stroke-width="1.2"/>' +
        '</g>'
      : '<g clip-path="url(#' + uid + '-winclip)">' +
        '<rect x="47" y="64" width="89" height="103" fill="url(#' + uid + '-sky)"/>' +
        '<circle cx="116" cy="85" r="13" fill="#ffd79d"/>' +
        '<path d="M47 143 Q76 126 105 143 T136 142 V167 H47Z" fill="#6a5b68" opacity=".78"/>' +
        '<path d="M47 64 L136 167 M136 64 L47 167" stroke="#fff5db" stroke-width="10" opacity=".11"/>' +
        '<path d="M47 64 L136 167" stroke="#fff5db" stroke-width="2" opacity=".22"/>' +
        '</g>' +
        '<path d="M91 65 V167 M48 116 H135" stroke="#f6ead5" stroke-width="4" opacity=".95"/>';

    var blades = '';
    for (var i = 0; i < 3; i++) {
      blades += '<path d="M230 134 C218 111 222 93 240 85 C255 99 251 123 239 137 Z" transform="rotate(' + (i * 120) + ' 230 134)" fill="#e8ddc7" opacity="0.9"/>';
    }
    var air = fanOn
      ? '<g class="fan-air" aria-hidden="true"><path d="M177 108 C156 96 148 125 124 113"/><path d="M172 135 C148 122 134 151 105 138"/><path d="M178 162 C157 153 142 179 118 168"/></g>'
      : '';

    var stars = '';
    var rnd = mulberry32(17 + (uid === 'L' ? 0 : 51));
    for (var s = 0; s < 6; s++) {
      var sx = 53 + rnd() * 77, sy = 70 + rnd() * 53;
      if (Math.hypot(sx - 116, sy - 85) > 17) stars += '<circle cx="' + sx.toFixed(1) + '" cy="' + sy.toFixed(1) + '" r="1" fill="#fff8e8"/>';
    }

    return '<svg class="room-svg" viewBox="0 0 360 400" preserveAspectRatio="xMidYMid meet" aria-hidden="true">' +
      '<defs>' +
      '<linearGradient id="' + uid + '-wall" x1="0" y1="0" x2="0.5" y2="1"><stop offset="0" stop-color="#e6cfa8"/><stop offset="0.55" stop-color="#c9aa7d"/><stop offset="1" stop-color="#9e8060"/></linearGradient>' +
      '<linearGradient id="' + uid + '-floor" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#6f5141"/><stop offset="1" stop-color="#382923"/></linearGradient>' +
      '<linearGradient id="' + uid + '-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#4b4d7b"/><stop offset="0.55" stop-color="#cf7e70"/><stop offset="1" stop-color="#ffd69b"/></linearGradient>' +
      '<radialGradient id="' + uid + '-warmlight" cx="50%" cy="50%" r="50%"><stop offset="0" stop-color="#ffe4ab" stop-opacity=".55"/><stop offset="1" stop-color="#ffe4ab" stop-opacity="0"/></radialGradient>' +
      '<clipPath id="' + uid + '-winclip"><rect x="48" y="65" width="87" height="100" rx="4"/></clipPath>' +
      '</defs>' +
      '<rect width="360" height="400" fill="#101b21"/>' +
      '<path d="M0 0 H360 V400 H0Z" fill="#4c3a2f" />' +
      '<path d="M27 24 H333 V284 H27Z" fill="url(#' + uid + '-wall)"/>' +
      '<path d="M0 0 L27 24 V284 L0 318Z" fill="#66503e"/>' +
      '<path d="M360 0 L333 24 V284 L360 318Z" fill="#917354"/>' +
      '<path d="M0 0 H360 L333 24 H27Z" fill="#3d3029"/>' +
      '<ellipse cx="184" cy="22" rx="170" ry="146" fill="url(#' + uid + '-warmlight)"/>' +
      // window glass, frame, sill and curtains
      '<rect x="36" y="53" width="111" height="125" rx="9" fill="#f3e4cb"/>' +
      '<rect x="43" y="60" width="97" height="111" rx="6" fill="#f9efdf"/>' +
      windowInterior +
      '<path d="M38 177 H146 L153 186 H33Z" fill="#faf0df"/>' +
      '<path d="M27 48 Q48 43 61 57 L59 183 Q44 174 28 185Z" fill="#8e5d4f" opacity=".95"/>' +
      '<path d="M157 48 Q137 43 123 57 L125 183 Q141 174 156 185Z" fill="#8e5d4f" opacity=".95"/>' +
      '<path d="M29 49 Q50 47 60 58" stroke="#ffdfa8" stroke-width="2" opacity=".5" fill="none"/>' +
      '<path d="M154 49 Q135 47 124 58" stroke="#ffdfa8" stroke-width="2" opacity=".5" fill="none"/>' +
      // floor and rug
      '<path d="M27 284 H333 L360 318 V400 H0 V318Z" fill="url(#' + uid + '-floor)"/>' +
      '<path d="M27 284 H333" stroke="#f1d7b4" stroke-width="5" opacity=".58"/>' +
      '<g stroke="#f0cdaa" stroke-width="1" opacity=".14"><path d="M0 334 H360"/><path d="M0 362 H360"/><path d="M0 390 H360"/><path d="M120 284 L40 400"/><path d="M240 284 L320 400"/><path d="M180 284 V400"/></g>' +
      '<ellipse cx="165" cy="353" rx="128" ry="31" fill="#a7624c" opacity=".75"/>' +
      '<ellipse cx="165" cy="353" rx="112" ry="24" fill="none" stroke="#ffd4b1" stroke-width="2" opacity=".25"/>' +
      // small window light on floor
      '<path d="M44 286 L147 286 L192 340 L66 340Z" fill="#ffe6ba" opacity=".12"/>' +
      // framed little picture (same both rooms)
      '<g transform="translate(276 212)"><rect width="48" height="53" rx="3" fill="#f2dfc2"/><rect x="5" y="5" width="38" height="43" rx="2" fill="#36415b"/><circle cx="32" cy="17" r="6" fill="#ffd894"/><path d="M5 42 L19 29 L27 36 L35 26 L43 39 V48 H5Z" fill="#6c5a66"/></g>' +
      // shadow, bed (right), plant (left)
      '<ellipse cx="298" cy="370" rx="53" ry="11" fill="#080f14" opacity=".38"/>' +
      '<g>' +
      '<rect x="247" y="298" width="94" height="74" rx="14" fill="#7d594c"/>' +
      '<rect x="252" y="303" width="84" height="42" rx="11" fill="#d7b593"/>' +
      '<rect x="259" y="308" width="31" height="23" rx="7" fill="#f3e3ca"/>' +
      '<path d="M252 344 Q292 334 336 346 V366 Q294 378 252 364Z" fill="#a56f5a"/>' +
      '<path d="M270 337 Q289 346 307 336" fill="none" stroke="#f0c9a1" stroke-width="2" opacity=".45"/>' +
      '<rect x="247" y="367" width="13" height="10" rx="3" fill="#4e372f"/><rect x="329" y="367" width="13" height="10" rx="3" fill="#4e372f"/>' +
      '</g>' +
      '<g>' +
      '<ellipse cx="73" cy="375" rx="23" ry="7" fill="#070d12" opacity=".36"/>' +
      '<path d="M52 377 Q39 354 46 332 Q64 347 73 365Z" fill="#466f62"/>' +
      '<path d="M70 374 Q59 340 71 310 Q86 336 82 365Z" fill="#689785"/>' +
      '<path d="M83 376 Q91 346 110 339 Q107 361 94 375Z" fill="#4f7f6d"/>' +
      '<path d="M55 371 H94 L89 398 H60Z" fill="#b56d52"/>' +
      '<path d="M55 371 H94" stroke="#f4c5a4" stroke-width="4"/>' +
      '</g>' +
      // pedestal fan (centre-left, large enough to read on a phone)
      '<g class="room-fan">' +
      '<ellipse cx="230" cy="327" rx="31" ry="8" fill="#060d13" opacity=".45"/>' +
      '<ellipse cx="230" cy="322" rx="27" ry="8" fill="#b4aa91"/>' +
      '<ellipse cx="230" cy="319" rx="20" ry="5" fill="#e6ddc8"/>' +
      '<path d="M226 191 V318 H234 V191Z" fill="#d8cfb9"/>' +
      '<path d="M228 191 V318 H232 V191Z" fill="#8f8573"/>' +
      '<circle cx="230" cy="134" r="62" fill="#0b1a22" fill-opacity=".42" stroke="#e7ddc5" stroke-width="3.5"/>' +
      '<circle cx="230" cy="134" r="53" fill="none" stroke="#a8c9c5" stroke-width="1.2" opacity=".45"/>' +
      '<g class="fan-rotor" data-fan-rotor="' + (fanOn ? 'on' : 'off') + '">' + blades + '</g>' +
      '<circle cx="230" cy="134" r="11" fill="#d2c7ae" stroke="#655947" stroke-width="2"/>' +
      '<circle cx="230" cy="134" r="4.5" fill="#84765f"/>' +
      '<g stroke="#d9cfb8" stroke-width="1.2" opacity=".55" fill="none">' +
      '<circle cx="230" cy="134" r="58" stroke-dasharray="2 7"/><path d="M230 73 V195 M169 134 H291 M187 91 L273 177 M273 91 L187 177"/>' +
      '</g>' +
      '</g>' +
      air +
      // a little label tag in the wall
      '<g opacity=".55"><path d="M198 214 H226" stroke="#6e553f" stroke-width="2"/><circle cx="230" cy="214" r="2.5" fill="#6e553f"/></g>' +
      '</svg>';
  }

  function roomHTML(spec) {
    var fill = clamp((spec.tempC - ROOM_TEMP_MIN) / (ROOM_TEMP_MAX - ROOM_TEMP_MIN) * 100, 4, 100);
    var target = spec.target ? ' is-target' : '';
    var isBox = spec.box ? ' is-box' : '';
    var aria = spec.name + '，' + spec.note + '，' + (spec.box ? '箱内只有空气、风扇和温度计，模拟画面，' : '') + '气温 ' + spec.tempC.toFixed(1) + ' 摄氏度';
    return '<section class="room-card room-' + spec.side + ' ' + (spec.fanOn ? 'is-fan-on' : '') + ' ' + (spec.windowOpen ? 'is-window-open' : '') + isBox + target + '" data-room="' + spec.side + '" aria-label="' + aria + '">' +
      '<div class="room-top"><h2 class="room-name">' + spec.name + '</h2><p class="room-note">' + I(spec.windowOpen ? 'wind' : 'lock') + spec.note + '</p></div>' +
      '<div class="room-art">' + roomSvg(spec.side === 'left' ? 'L' : 'R', spec) + (spec.box ? '<span class="box-sim-tag">模拟</span>' : '') + '</div>' +
      '<div class="room-readout">' +
      '<span class="room-temp"><span class="room-temp-num" data-temp-value>' + spec.tempC.toFixed(1) + '</span><span class="room-temp-unit">°C</span></span>' +
      '<span class="room-delta" data-room-delta>' + (spec.deltaText || '') + '</span>' +
      '<span class="thermo" aria-hidden="true"><i class="thermo-fill" data-thermo-fill style="--fill:' + fill.toFixed(1) + '%"></i></span>' +
      '</div>' +
      '</section>';
  }

  function roomsHTML(data) {
    var left = data.left;
    var right = data.right;
    var bridge = data.bridge || '对比';
    return '<div class="rooms-scene" data-scene="rooms" role="group" aria-label="' + (data.aria || '两间房的对照') + '">' +
      roomHTML(left) + '<div class="rooms-bridge" aria-hidden="true"><span>' + bridge + '</span></div>' + roomHTML(right) +
      '</div>';
  }

  function setRoomTemp(roomEl, tempC) {
    if (!roomEl) return;
    var num = roomEl.querySelector('[data-temp-value]');
    var fill = roomEl.querySelector('[data-thermo-fill]');
    if (num) num.textContent = tempC.toFixed(1);
    if (fill) fill.style.setProperty('--fill', clamp((tempC - ROOM_TEMP_MIN) / (ROOM_TEMP_MAX - ROOM_TEMP_MIN) * 100, 4, 100).toFixed(1) + '%');
    var boxFill = roomEl.querySelector('[data-box-thermo]');
    if (boxFill) {
      var top = 184 + (1 - clamp((tempC - ROOM_TEMP_MIN) / (ROOM_TEMP_MAX - ROOM_TEMP_MIN), 0.04, 1)) * 66;
      boxFill.setAttribute('y', top.toFixed(1));
      boxFill.setAttribute('height', Math.max(4, 260 - top).toFixed(1));
    }
    var heatGlow = roomEl.querySelector('[data-box-heat]');
    if (heatGlow) {
      var offT = M.idealBoxTemperature({ fanOn: false });
      var onT = M.idealBoxTemperature({ fanOn: true });
      heatGlow.style.opacity = clamp((tempC - offT) / Math.max(0.001, onT - offT), 0, 1).toFixed(2);
    }
  }

  /* ================================================================== *
   * 02 · SKIN CLOSE-UP
   * ================================================================== */
  function skinHTML(data) {
    var drops = '';
    var coords = [[206, 236, 1.05], [287, 184, 0.72], [328, 304, 1.18], [230, 349, 0.8], [391, 238, 0.68]];
    coords.forEach(function (d, i) {
      drops += '<g transform="translate(' + d[0] + ' ' + d[1] + ')"><g class="droplet" style="--d:' + (i * 70) + 'ms">' +
        '<path d="M0 2 C-9 -13 -16 -26 0 -42 C16 -26 9 -13 0 2Z" fill="#bfeef0" opacity=".86"/>' +
        '<path d="M-5 -18 C-8 -25 -4 -31 0 -34" stroke="#ffffff" stroke-width="2.6" stroke-linecap="round" opacity=".7" fill="none"/>' +
        '</g></g>';
    });
    var pores = '';
    var rnd = mulberry32(9042);
    for (var i = 0; i < 26; i++) {
      var x = 120 + rnd() * 330, y = 110 + rnd() * 270;
      if (Math.hypot(x - 288, y - 258) < 165) {
        pores += '<circle cx="' + x.toFixed(0) + '" cy="' + y.toFixed(0) + '" r="' + (1 + rnd() * 2.2).toFixed(1) + '" fill="#9e4e3f" opacity="' + (0.12 + rnd() * 0.15).toFixed(2) + '"/>';
      }
    }
    var windClass = data.windOn ? ' is-wind' : '';
    return '<div class="skin-scene' + windClass + '" data-scene="skin" role="group" aria-label="' + (data.aria || '皮肤表面特写') + '">' +
      '<svg class="skin-svg" viewBox="0 0 760 500" preserveAspectRatio="xMidYMid slice" aria-hidden="true">' +
      '<defs>' +
      '<radialGradient id="skin-base" cx="40%" cy="35%" r="75%"><stop offset="0" stop-color="#f6c09c"/><stop offset="0.55" stop-color="#e5a07d"/><stop offset="1" stop-color="#bf7259"/></radialGradient>' +
      '<radialGradient id="skin-lens-rim" cx="35%" cy="25%" r="85%"><stop offset="0" stop-color="#fff1d5"/><stop offset="0.55" stop-color="#d3bd94"/><stop offset="1" stop-color="#7d6a53"/></radialGradient>' +
      '<linearGradient id="skin-fan" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f2e7d2"/><stop offset="1" stop-color="#b8ab92"/></linearGradient>' +
      '<clipPath id="skin-lens-clip"><circle cx="292" cy="254" r="180"/></clipPath>' +
      '</defs>' +
      '<circle cx="292" cy="254" r="225" fill="#9ee6d5" opacity=".045"/>' +
      '<circle cx="292" cy="254" r="197" fill="#041319" opacity=".5"/>' +
      '<g clip-path="url(#skin-lens-clip)">' +
      '<rect x="100" y="65" width="390" height="385" fill="url(#skin-base)"/>' +
      '<path d="M110 218 Q210 167 330 201 T477 198" fill="none" stroke="#8f4c3e" stroke-width="3" opacity=".16"/>' +
      '<path d="M108 329 Q196 282 315 325 T480 306" fill="none" stroke="#8f4c3e" stroke-width="4" opacity=".14"/>' +
      '<path d="M142 413 Q250 358 385 405" fill="none" stroke="#8f4c3e" stroke-width="5" opacity=".1"/>' +
      pores + drops +
      '<g class="heat-arrows" aria-hidden="true">' +
      '<path d="M166 148 C153 122 174 110 166 87" fill="none" stroke="#ffdeaa" stroke-width="4" stroke-linecap="round" opacity=".72"/>' +
      '<path d="M394 145 C381 118 404 103 394 78" fill="none" stroke="#ffdeaa" stroke-width="4" stroke-linecap="round" opacity=".72"/>' +
      '<path d="M413 354 C402 334 419 318 410 301" fill="none" stroke="#ffdeaa" stroke-width="4" stroke-linecap="round" opacity=".55"/>' +
      '</g>' +
      '</g>' +
      '<circle cx="292" cy="254" r="185" fill="none" stroke="#06161b" stroke-width="17" opacity=".45"/>' +
      '<circle cx="292" cy="254" r="184" fill="none" stroke="url(#skin-lens-rim)" stroke-width="11"/>' +
      '<circle cx="292" cy="254" r="173" fill="none" stroke="#fff7e8" stroke-width="1.5" opacity=".42"/>' +
      '<path d="M431 391 L548 474" stroke="#05151b" stroke-width="29" opacity=".45" stroke-linecap="round"/>' +
      '<path d="M426 388 L541 469" stroke="url(#skin-fan)" stroke-width="22" stroke-linecap="round"/>' +
      '<path d="M432 393 L538 465" stroke="#fff5e1" stroke-width="3" stroke-linecap="round" opacity=".55"/>' +
      // fan to the right
      '<g class="skin-fan">' +
      '<ellipse cx="615" cy="389" rx="58" ry="15" fill="#031015" opacity=".45"/>' +
      '<ellipse cx="613" cy="377" rx="50" ry="14" fill="#c5baa0"/>' +
      '<ellipse cx="613" cy="371" rx="37" ry="10" fill="#efe3cc"/>' +
      '<path d="M606 244 V371 H619 V244Z" fill="#d1c5ad"/>' +
      '<circle cx="613" cy="166" r="88" fill="#08252b" fill-opacity=".64" stroke="#dcd1b9" stroke-width="4"/>' +
      '<circle cx="613" cy="166" r="75" fill="none" stroke="#8bb8b1" stroke-width="1.5" opacity=".5" stroke-dasharray="2 7"/>' +
      '<g class="skin-fan-rotor">' +
      '<path d="M613 166 C589 130 598 104 628 100 C652 124 648 153 629 168 Z" fill="#e8dcc5" opacity=".95"/>' +
      '<path d="M613 166 C589 130 598 104 628 100 C652 124 648 153 629 168 Z" fill="#e8dcc5" opacity=".95" transform="rotate(120 613 166)"/>' +
      '<path d="M613 166 C589 130 598 104 628 100 C652 124 648 153 629 168 Z" fill="#e8dcc5" opacity=".95" transform="rotate(240 613 166)"/>' +
      '</g>' +
      '<circle cx="613" cy="166" r="16" fill="#d3c6ad" stroke="#635c4a" stroke-width="3"/><circle cx="613" cy="166" r="6" fill="#5e5747"/>' +
      '<g stroke="#e7dac3" stroke-width="1.6" opacity=".55" fill="none"><circle cx="613" cy="166" r="82" stroke-dasharray="2 8"/><path d="M613 84 V248 M531 166 H695 M555 108 L671 224 M671 108 L555 224"/></g>' +
      '</g>' +
      '<g class="wind-lines" aria-hidden="true">' +
      '<path d="M516 132 C464 113 431 158 365 140"/>' +
      '<path d="M523 184 C462 155 424 219 337 192"/>' +
      '<path d="M522 244 C460 208 422 275 349 252"/>' +
      '</g>' +
      '</svg>' +
      '<div class="skin-air"><span>' + I('thermometer') + '房间 <b>' + data.airC.toFixed(1) + '°C</b></span><em>不变</em></div>' +
      '<div class="skin-tag">' + I('scan-eye') + '皮肤表面 · 放大看</div>' +
      '<div class="skin-read" aria-live="polite">' +
      '<span class="skin-read-label">皮肤温度</span>' +
      '<span class="skin-read-value"><span data-skin-before>' + data.calmC.toFixed(1) + '</span><span class="skin-read-unit">°C</span></span>' +
      '<span class="skin-read-after" data-skin-after>' + (data.windOn ? '<span class="arrow">→</span><span class="num">' + data.windC.toFixed(1) + '</span><span class="unit">°C</span>' : '') + '</span>' +
      '<span class="skin-read-note" data-skin-note>' + (data.windOn ? '汗珠更快蒸发，热散得更快' : '没有风，汗珠留在皮肤上') + '</span>' +
      '</div>' +
      '</div>';
  }

  function setSkinTemp(el, tempC, phase) {
    if (!el) return;
    var after = el.querySelector('[data-skin-after]');
    if (after) after.innerHTML = '<span class="arrow">→</span><span class="num">' + tempC.toFixed(1) + '</span><span class="unit">°C</span>';
    if (phase === 'running') {
      var note = el.querySelector('[data-skin-note]');
      if (note) note.textContent = '风来了，汗珠正在蒸发…';
    }
  }

  /* ================================================================== *
   * 02b · TWO IDENTICAL SENSORS: dry cloth vs wet cloth, same wind
   * ================================================================== */
  function sensorFillPct(tempC) {
    return clamp((tempC - 20) / 16 * 100, 4, 100);
  }

  function sensorThermo(cx, tempC, wet) {
    var pct = sensorFillPct(tempC);
    var top = 310 - (168 * pct / 100);
    var cloth = wet
      ? '<path class="sensor-cloth" d="M' + (cx - 37) + ' 327 Q' + (cx - 45) + ' 351 ' + (cx - 27) + ' 368 Q' + cx + ' 382 ' + (cx + 28) + ' 368 Q' + (cx + 45) + ' 350 ' + (cx + 36) + ' 327 Z"/>' +
        '<path class="sensor-cloth-line" d="M' + (cx - 28) + ' 338 Q' + cx + ' 350 ' + (cx + 29) + ' 338 M' + (cx - 22) + ' 357 Q' + cx + ' 369 ' + (cx + 22) + ' 357"/>' +
        '<g class="sensor-droplets" aria-hidden="true"><path class="sensor-droplet" d="M' + (cx - 51) + ' 283 q-9 12 0 19 q9 -7 0 -19Z"/><path class="sensor-droplet" d="M' + (cx + 48) + ' 267 q-8 11 0 17 q8 -6 0 -17Z"/><path class="sensor-droplet" d="M' + (cx + 60) + ' 324 q-7 9 0 15 q7 -6 0 -15Z"/></g>'
      : '';
    return '<g class="sensor-unit" data-sensor="' + (wet ? 'wet' : 'dry') + '">' +
      '<rect x="' + (cx - 13) + '" y="130" width="26" height="192" rx="13" fill="rgba(212,247,235,.06)" stroke="#d6ecdf" stroke-opacity=".5" stroke-width="2"/>' +
      '<rect class="sensor-fill" data-sensor-fill="' + (wet ? 'wet' : 'dry') + '" x="' + (cx - 4.5) + '" y="' + top.toFixed(1) + '" width="9" height="' + Math.max(6, 310 - top).toFixed(1) + '" rx="4.5"/>' +
      '<circle class="sensor-bulb-fill" data-sensor-bulb="' + (wet ? 'wet' : 'dry') + '" cx="' + cx + '" cy="333" r="23"/>' +
      '<circle cx="' + cx + '" cy="333" r="28" fill="rgba(235,252,243,.05)" stroke="#d6ecdf" stroke-opacity=".72" stroke-width="2.5"/>' +
      '<path d="M' + (cx - 8) + ' 143 V296" stroke="#fff7e9" stroke-width="2" opacity=".25" stroke-linecap="round"/>' +
      '<g stroke="#d6ecdf" stroke-width="1.5" opacity=".38"><path d="M' + (cx - 25) + ' 172 H' + (cx - 17) + '"/><path d="M' + (cx - 25) + ' 200 H' + (cx - 17) + '"/><path d="M' + (cx - 25) + ' 228 H' + (cx - 17) + '"/><path d="M' + (cx - 25) + ' 256 H' + (cx - 17) + '"/><path d="M' + (cx - 25) + ' 284 H' + (cx - 17) + '"/></g>' +
      cloth +
      '</g>';
  }

  function sensorHTML(data) {
    var windOn = !!data.windOn;
    var dry = data.dryC, wet = data.wetC;
    var drop = dry - wet;
    var fanPaths = '';
    for (var i = 0; i < 3; i++) {
      fanPaths += '<path d="M380 103 C358 78 362 57 380 48 C399 61 401 83 388 104Z" transform="rotate(' + (i * 120) + ' 380 103)"/>';
    }
    var vapor = '<g class="sensor-vapor" aria-hidden="true">' +
      '<path d="M547 312 C536 282 562 264 552 238"/><path d="M574 316 C562 287 588 267 577 240"/><path d="M599 323 C588 299 609 282 601 255"/>' +
      '</g>';
    return '<div class="sensor-scene' + (windOn ? ' is-wind' : '') + '" data-scene="sensors" role="group" aria-label="两块一样的布，一块干、一块湿，同样吹风。这是湿布示意，不是人体实测。">' +
      '<svg class="sensor-svg" viewBox="0 0 760 500" preserveAspectRatio="xMidYMid slice" aria-hidden="true">' +
      '<defs>' +
      '<radialGradient id="sensor-bg" cx="50%" cy="35%" r="75%"><stop offset="0" stop-color="#22595a"/><stop offset="0.5" stop-color="#113337"/><stop offset="1" stop-color="#06171c"/></radialGradient>' +
      '<linearGradient id="sensor-glass" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#ffffff" stop-opacity=".16"/><stop offset="0.5" stop-color="#ffffff" stop-opacity="0"/><stop offset="1" stop-color="#ffffff" stop-opacity=".08"/></linearGradient>' +
      '</defs>' +
      '<rect x="0" y="0" width="760" height="500" fill="url(#sensor-bg)"/>' +
      '<circle cx="379" cy="104" r="96" fill="#9ff0da" opacity=".06"/>' +
      // same fan blowing to both sides
      '<g class="sensor-fan"><circle cx="380" cy="103" r="53" fill="#06171d" fill-opacity=".72" stroke="#e1f3e8" stroke-width="3"/><circle cx="380" cy="103" r="43" fill="none" stroke="#a4d8cf" stroke-width="1.3" opacity=".5" stroke-dasharray="2 6"/>' +
      '<g class="sensor-fan-rotor">' + fanPaths + '</g>' +
      '<circle cx="380" cy="103" r="10" fill="#e1d6bd" stroke="#5f5c50" stroke-width="2.3"/><circle cx="380" cy="103" r="3.5" fill="#6e6758"/>' +
      '<g fill="none" stroke="#e4efe4" stroke-width="1.2" opacity=".45"><circle cx="380" cy="103" r="50" stroke-dasharray="2 8"/><path d="M380 52 V154 M329 103 H431 M344 67 L416 139 M416 67 L344 139"/></g></g>' +
      '<g class="sensor-wind" aria-hidden="true"><path d="M330 108 C293 96 274 139 234 164"/><path d="M327 125 C278 134 255 180 214 220"/><path d="M430 108 C467 96 486 139 526 164"/><path d="M433 125 C482 134 505 180 546 220"/></g>' +
      '<ellipse cx="200" cy="428" rx="91" ry="15" fill="#031014" opacity=".45"/><ellipse cx="560" cy="428" rx="91" ry="15" fill="#031014" opacity=".45"/>' +
      sensorThermo(200, dry, false) + sensorThermo(560, wet, true) + vapor +
      '</svg>' +
      '<div class="sensor-badge">' + I('info') + '湿布示意 · 非人体实测</div>' +
      '<div class="sensor-read sensor-read-dry"><span class="sensor-name">干布</span><strong><span data-dry-temp>' + dry.toFixed(1) + '</span><small>°C</small></strong></div>' +
      '<div class="sensor-read sensor-read-wet"><span class="sensor-name">湿布</span><strong><span data-wet-temp>' + wet.toFixed(1) + '</span><small>°C</small></strong><em class="sensor-drop" data-wet-drop>' + (windOn ? '↓ ' + drop.toFixed(1) + '°C' : '') + '</em></div>' +
      '</div>';
  }

  function setSensorTemps(el, dryC, wetC) {
    if (!el) return;
    var dry = { value: el.querySelector('[data-dry-temp]'), fill: el.querySelector('[data-sensor-fill="dry"]'), bulb: el.querySelector('[data-sensor-bulb="dry"]') };
    var wet = { value: el.querySelector('[data-wet-temp]'), fill: el.querySelector('[data-sensor-fill="wet"]'), bulb: el.querySelector('[data-sensor-bulb="wet"]') };
    [dry, wet].forEach(function (item, index) {
      var temp = index === 0 ? dryC : wetC;
      if (item.value) item.value.textContent = temp.toFixed(1);
      var pct = sensorFillPct(temp), top = 310 - (168 * pct / 100);
      if (item.fill) {
        item.fill.setAttribute('y', top.toFixed(1));
        item.fill.setAttribute('height', Math.max(6, 310 - top).toFixed(1));
      }
    });
  }

  /* ================================================================== *
   * 03 · MOON VIEWFINDER (canvas, exact pinhole projection)
   * ================================================================== */
  function formatDistance(m) {
    return m >= 1000 ? (m / 1000).toFixed(m % 1000 === 0 ? 0 : 1) + ' km' : Math.round(m) + ' m';
  }

  /* ================================================================== *
   * 03a · MOMENTS-STYLE COMPARISON (V0.3.2 moon hook / guess)
   * ================================================================== */
  function momentsHTML() {
    var dist = M.MOON.farDistanceM, smallF = M.MOON.focalBaseMm, bigF = M.MOON.focalTeleMm;
    return '<div class="moments-scene" data-scene="moments" role="group" aria-label="两条模拟的朋友圈分享：同一座楼、同一轮月亮，一张里的月亮很小，另一张里的月亮很大。两张都标着“模拟画面”，不是真实照片。">' +
      '<div class="moments-top">' + I('image') + '<span>同一座楼 · 同一轮月亮 · 模拟分享</span></div>' +
      '<div class="moments-grid">' +
      '<article class="moment-card">' +
      '<header class="moment-head"><span class="moment-avatar">A</span><div><strong>同学 A</strong><span>刚刚</span></div></header>' +
      '<div class="moment-pic"><canvas class="moment-canvas" data-moment-canvas="a" data-distance="' + dist + '" data-focal="' + smallF + '"></canvas><span class="moment-badge">模拟画面</span></div>' +
      '<p class="moment-caption">今晚的月亮，小小一颗。</p>' +
      '</article>' +
      '<article class="moment-card">' +
      '<header class="moment-head"><span class="moment-avatar">B</span><div><strong>同学 B</strong><span>刚刚</span></div></header>' +
      '<div class="moment-pic"><canvas class="moment-canvas" data-moment-canvas="b" data-distance="' + dist + '" data-focal="' + bigF + '"></canvas><span class="moment-badge">模拟画面</span></div>' +
      '<p class="moment-caption">同一个地方，怎么这么大？</p>' +
      '</article>' +
      '</div></div>';
  }

  function mountMoments(el) {
    var canvases = Array.prototype.slice.call(el.querySelectorAll('[data-moment-canvas]'));
    function drawAll() {
      canvases.forEach(function (c) {
        drawMoonScene(c, parseFloat(c.dataset.distance), parseFloat(c.dataset.focal));
      });
    }
    drawAll();
    var ro = null;
    if (root.ResizeObserver) {
      ro = new ResizeObserver(drawAll);
      ro.observe(el);
    }
    return { destroy: function () { if (ro) ro.disconnect(); } };
  }

  /* ================================================================== *
   * 03b · DISTANCE ANALOGY: near sign / far building (V0.3.2)
   * ================================================================== */
  function analogyHTML(backed) {
    var dots = '';
    var rnd = mulberry32(4419);
    for (var i = 0; i < 48; i++) {
      var x = Math.round(rnd() * 1200), y = Math.round(rnd() * 420);
      dots += '<circle cx="' + x + '" cy="' + y + '" r="' + (0.7 + rnd() * 1.3).toFixed(1) +
        '" fill="#fff3d9" opacity="' + (0.2 + rnd() * 0.5).toFixed(2) + '"/>';
    }
    var farWindows = '';
    for (var r = 0; r < 4; r++) for (var c = 0; c < 4; c++) {
      farWindows += '<rect x="' + (818 + c * 40) + '" y="' + (415 + r * 37) + '" width="19" height="20" rx="2" fill="#ffd89b" opacity="' + (0.42 + ((r * 3 + c) % 3) * 0.12) + '"/>';
    }
    return '<div class="analogy-scene' + (backed ? ' is-backed' : '') + '" data-scene="analogy" data-backed="' + (backed ? '1' : '0') + '" role="group" aria-label="生活类比示意：近处路牌、远处楼房。点“退后两步”，看近处路牌明显变小，而远处楼房几乎不变。">' +
      '<svg class="analogy-svg" viewBox="0 0 1200 800" preserveAspectRatio="xMidYMid slice" aria-hidden="true">' +
      '<defs>' +
      '<linearGradient id="an-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#071322"/><stop offset=".52" stop-color="#1b2a47"/><stop offset=".82" stop-color="#5d4863"/><stop offset="1" stop-color="#c08064"/></linearGradient>' +
      '<linearGradient id="an-ground" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2c2e44"/><stop offset="1" stop-color="#080e18"/></linearGradient>' +
      '<linearGradient id="an-sign" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f6e4bd"/><stop offset="1" stop-color="#ab8f69"/></linearGradient>' +
      '</defs>' +
      '<rect width="1200" height="800" fill="url(#an-sky)"/>' + dots +
      '<path d="M0 610 L1200 610 L1200 800 L0 800Z" fill="url(#an-ground)"/>' +
      '<path d="M0 611 H1200" stroke="#e7bd8c" stroke-width="2" opacity=".27"/>' +
      // the far building
      '<g class="analogy-layer analogy-far">' +
      '<text class="analogy-label" x="895" y="283" text-anchor="middle">远处楼房</text>' +
      '<rect x="762" y="366" width="266" height="246" rx="5" fill="#1a2b43" stroke="#c4a37b" stroke-width="2.5"/>' +
      '<path d="M746 366 L895 304 L1044 366Z" fill="#2a3e59" stroke="#e1be8c" stroke-width="2.5"/>' +
      farWindows +
      '<rect x="869" y="518" width="49" height="94" rx="4" fill="#102036" stroke="#b7946c" stroke-width="2"/>' +
      '<path d="M894 518 V612" stroke="#9c7e5c" stroke-width="2"/>' +
      '<path d="M710 612 H1090" stroke="#111b2c" stroke-width="8"/>' +
      '</g>' +
      // the near sign
      '<g class="analogy-layer analogy-near">' +
      '<text class="analogy-label" x="302" y="156" text-anchor="middle">近处路牌</text>' +
      '<rect x="256" y="298" width="18" height="465" rx="7" fill="#463b4a"/>' +
      '<path d="M217 750 Q265 785 322 742 L338 758 Q265 813 200 762Z" fill="#c6ae89" opacity=".7"/>' +
      '<rect x="96" y="190" width="412" height="183" rx="19" fill="url(#an-sign)" stroke="#ffeccb" stroke-width="3"/>' +
      '<rect x="117" y="212" width="370" height="139" rx="11" fill="none" stroke="#4c5961" stroke-width="3" opacity=".5"/>' +
      '<path d="M148 276 H411 M148 303 H354" stroke="#354653" stroke-width="16" stroke-linecap="round" opacity=".8"/>' +
      '<path d="M420 250 L468 285 L420 320" fill="none" stroke="#a65d3e" stroke-width="12" stroke-linecap="round" stroke-linejoin="round"/>' +
      '</g>' +
      '</svg>' +
      '<div class="analogy-tag">' + I('map-pin') + '近一点，还是远一点？</div>' +
      '<div class="analogy-state">' + I('move-horizontal') + '<span>' + (backed ? '退后两步之后' : '还没退后') + '</span></div>' +
      '<div class="analogy-after-note">近处的路牌小了一大截，远处的楼房几乎没变。</div>' +
      '</div>';
  }

  function moonHTML(data) {
    var d = data.distanceM, f = data.focalMm;
    var meta = M.moonSceneMetrics(d, f);
    var clean = !!data.clean;
    var portrait = !!data.portrait;
    var nearView = d <= M.MOON.nearDistanceM + 1;
    var normalLens = Math.abs(f - M.MOON.focalBaseMm) < 1;
    var viewLabel = nearView ? '站得近' : '站得远';
    var lensLabel = normalLens ? '普通镜头' : '放大镜头';
    var label = '模拟取景画面：' + viewLabel + '，' + lensLabel + '。';
    return '<div class="moon-scene' + (clean ? ' is-clean' : '') + (portrait ? ' is-portrait' : '') + '" data-scene="moon" data-distance="' + d + '" data-focal="' + f + '" data-portrait="' + (portrait ? '1' : '0') + '" role="group" aria-label="模拟取景画面。' + label + '">' +
      '<canvas class="moon-canvas" aria-hidden="true"></canvas>' +
      '<div class="moon-vignette" aria-hidden="true"></div>' +
      '<div class="finder-corners" aria-hidden="true"><i></i><i></i><i></i><i></i></div>' +
      (clean ? '' : '<div class="moon-hud moon-hud-tl">' +
        '<span class="hud-chip">' + I('map-pin') + '<span data-hud-distance>' + viewLabel + '</span></span>' +
        '<span class="hud-chip">' + I('scan-eye') + '<span data-hud-focal>' + lensLabel + '</span></span>' +
        '</div>') +
      '<div class="moon-sim-tag">' + I('camera') + '模拟取景画面</div>' +
      '</div>';
  }

  function moonSideHTML() {
    var dots = '';
    var rnd = mulberry32(1807);
    for (var i = 0; i < 58; i++) {
      var x = Math.round(rnd() * 1200), y = Math.round(rnd() * 430);
      dots += '<circle cx="' + x + '" cy="' + y + '" r="' + (0.7 + rnd() * 1.3).toFixed(1) +
        '" fill="#fff1d7" opacity="' + (0.18 + rnd() * 0.55).toFixed(2) + '"/>';
    }
    return '<div class="moonside-scene" data-scene="moonside" role="group" aria-label="不按真实比例的侧面示意：相机在左边，近处楼房在中间，月球在极远处。">' +
      '<svg class="moonside-svg" viewBox="0 0 1200 800" preserveAspectRatio="xMidYMid slice" aria-hidden="true">' +
      '<defs>' +
      '<linearGradient id="ms-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#071323"/><stop offset="0.56" stop-color="#1a2b49"/><stop offset="0.84" stop-color="#61506e"/><stop offset="1" stop-color="#b87967"/></linearGradient>' +
      '<linearGradient id="ms-ground" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#252f46"/><stop offset="1" stop-color="#090f1b"/></linearGradient>' +
      '<radialGradient id="ms-moon-glow" cx="50%" cy="50%" r="50%"><stop offset="0" stop-color="#ffe3a6" stop-opacity=".42"/><stop offset="0.46" stop-color="#ffd99e" stop-opacity=".14"/><stop offset="1" stop-color="#ffd99e" stop-opacity="0"/></radialGradient>' +
      '<radialGradient id="ms-lamp" cx="50%" cy="50%" r="50%"><stop offset="0" stop-color="#ffd99b" stop-opacity=".7"/><stop offset="1" stop-color="#ffd99b" stop-opacity="0"/></radialGradient>' +
      '</defs>' +
      '<rect width="1200" height="800" fill="url(#ms-sky)"/>' + dots +
      '<path d="M0 590 L1200 560 L1200 800 L0 800Z" fill="url(#ms-ground)"/>' +
      '<path d="M0 593 L1200 563" stroke="#e6b17d" stroke-width="2" opacity=".25"/>' +
      // distance line with a break to show how far the Moon is
      '<g class="ms-path" fill="none" stroke="#f1d5a1" stroke-linecap="round">' +
      '<path d="M255 590 C360 570 420 540 482 525" stroke-width="2" stroke-dasharray="5 12" opacity=".66"/>' +
      '<path d="M612 508 C735 427 845 320 930 277" stroke-width="2" stroke-dasharray="5 12" opacity=".55"/>' +
      '<path d="M700 512 L722 480 L746 492 L764 456" stroke-width="3" opacity=".72"/>' +
      '</g>' +
      // camera + tripod
      '<g class="ms-camera" transform="translate(68 470)">' +
      '<ellipse cx="155" cy="256" rx="134" ry="18" fill="#02080e" opacity=".52"/>' +
      '<path d="M155 158 L88 252 M155 158 L221 252 M155 158 L155 252" stroke="#927f68" stroke-width="8" stroke-linecap="round"/>' +
      '<rect x="72" y="94" width="170" height="84" rx="18" fill="#293342" stroke="#e7d4b5" stroke-width="3"/>' +
      '<rect x="45" y="110" width="42" height="38" rx="9" fill="#1a232f" stroke="#aa9d86" stroke-width="2"/>' +
      '<rect x="120" y="74" width="60" height="24" rx="8" fill="#1a232f" stroke="#aa9d86" stroke-width="2"/>' +
      '<circle cx="190" cy="136" r="17" fill="#102237" stroke="#e4c78f" stroke-width="3"/><circle cx="190" cy="136" r="7" fill="#95b9b1" opacity=".8"/>' +
      '<rect x="236" y="104" width="74" height="62" rx="17" fill="#111d2b" stroke="#e1c896" stroke-width="3"/>' +
      '<path d="M252 114 L300 114 L300 158 L252 158Z" fill="#34546f" opacity=".7"/>' +
      '<circle cx="312" cy="136" r="24" fill="url(#ms-lamp)" opacity=".7"/>' +
      '<path d="M260 178 L244 246 M287 179 L289 245" stroke="#a9967e" stroke-width="7" stroke-linecap="round"/>' +
      '</g>' +
      // near house
      '<g class="ms-house" transform="translate(448 422)">' +
      '<ellipse cx="92" cy="243" rx="105" ry="16" fill="#02070d" opacity=".55"/>' +
      '<path d="M22 104 L92 26 L164 104Z" fill="#6c4f57" stroke="#f3d2a0" stroke-width="3"/>' +
      '<rect x="36" y="102" width="112" height="140" rx="5" fill="#c7966d" stroke="#f2d5aa" stroke-width="2"/>' +
      '<rect x="53" y="123" width="28" height="34" rx="3" fill="#ffe0a0" opacity=".95"/><rect x="103" y="123" width="28" height="34" rx="3" fill="#ffe0a0" opacity=".95"/>' +
      '<path d="M67 123 V157 M53 140 H81 M117 123 V157 M103 140 H131" stroke="#735947" stroke-width="2"/>' +
      '<rect x="81" y="182" width="26" height="60" rx="3" fill="#563e39"/><circle cx="101" cy="212" r="2.6" fill="#f9d591"/>' +
      '<rect x="28" y="238" width="128" height="10" rx="4" fill="#3c303a"/>' +
      '</g>' +
      // the moon, explicitly a symbol
      '<circle cx="1004" cy="252" r="174" fill="url(#ms-moon-glow)"/>' +
      '<g class="ms-moon"><circle cx="1004" cy="252" r="83" fill="#f3d99b"/><circle cx="978" cy="226" r="25" fill="#c3a66d" opacity=".38"/><circle cx="1032" cy="261" r="19" fill="#c3a66d" opacity=".32"/><circle cx="991" cy="287" r="13" fill="#c3a66d" opacity=".3"/><path d="M944 260 A61 61 0 1 1 1063 273 A68 68 0 0 0 944 260Z" fill="#fff3ca" opacity=".2"/></g>' +
      // tiny stars/beacon for interest
      '<circle cx="483" cy="410" r="3.5" fill="#ffd591"/><circle cx="535" cy="402" r="2" fill="#ffd591" opacity=".7"/>' +
      '</svg>' +
      '<div class="ms-label ms-label-camera">' + I('camera') + '相机</div>' +
      '<div class="ms-label ms-label-house">' + I('house') + '近处楼房</div>' +
      '<div class="ms-label ms-label-moon">' + I('moon') + '极远的月亮</div>' +
      '<div class="ms-break-label">很远很远……（示意，不按比例）</div>' +
      '</div>';
  }

  function moonGuideSVG(item, crop) {
    var m = M.moonSceneMetrics(item.distanceM, item.focalMm);
    var v = item.focalMm / 24;
    var cx = 600 - crop.x;
    var moonCy = 800 * (0.5 - v * Math.tan((M.MOON.moonElevationDeg - M.MOON.aimElevationDeg) * DEG)) - crop.y;
    var moonR = v * Math.tan((m.moonAngularDeg / 2) * DEG) * 800;
    var topY = 800 * (0.5 - v * Math.tan((m.buildingAngularDeg - M.MOON.aimElevationDeg) * DEG)) - crop.y;
    var baseY = 800 * (0.5 - v * Math.tan((0 - M.MOON.aimElevationDeg) * DEG)) - crop.y;
    var bx = crop.w - 26;
    return '<svg class="mc-guides" viewBox="0 0 ' + crop.w + ' ' + crop.h + '" preserveAspectRatio="xMidYMid meet" aria-hidden="true">' +
      '<circle class="mc-guide-moon" cx="' + cx.toFixed(1) + '" cy="' + moonCy.toFixed(1) + '" r="' + (moonR + 5).toFixed(1) + '"/>' +
      '<path class="mc-guide-roof" d="M10 ' + topY.toFixed(1) + ' H' + (crop.w - 10) + '"/>' +
      '<path class="mc-guide-ground" d="M10 ' + baseY.toFixed(1) + ' H' + (crop.w - 10) + '"/>' +
      '<path class="mc-guide-bracket" d="M' + bx + ' ' + topY.toFixed(1) + ' V' + baseY.toFixed(1) + ' M' + (bx - 8) + ' ' + topY.toFixed(1) + ' H' + (bx + 8) + ' M' + (bx - 8) + ' ' + baseY.toFixed(1) + ' H' + (bx + 8) + '"/>' +
      '</svg>';
  }

  function moonCompareHTML(data) {
    var a = data.a, b = data.b;
    var crop = data.crop || { x: 345, y: 0, w: 510, h: 790 };
    var tall = data.kind === 'zoom' || data.kind === 'transfer';
    var guideA = data.kind === 'move' ? moonGuideSVG(a, crop) : '';
    var guideB = data.kind === 'move' ? moonGuideSVG(b, crop) : '';
    var aria = (data.aria || (data.kind === 'move'
      ? '同一取景中的两张画面，按相同显示比例并排。两边月亮虚线圈一样大；上下虚线与右侧竖线标出楼高，楼明显缩小。'
      : '同一取景中的两张画面，按相同显示比例并排。'));
    return '<div class="moon-compare' + (tall ? ' moon-compare--tall' : '') + (data.reveal ? ' is-reveal' : '') + '" data-scene="moonCompare" data-kind="' + (data.kind || '') + '" role="group" aria-label="' + aria + '"' +
      ' data-a-distance="' + a.distanceM + '" data-a-focal="' + a.focalMm + '" data-b-distance="' + b.distanceM + '" data-b-focal="' + b.focalMm + '"' +
      ' data-crop-x="' + crop.x + '" data-crop-y="' + crop.y + '" data-crop-w="' + crop.w + '" data-crop-h="' + crop.h + '">' +
      '<div class="mc-pane mc-a"><div class="mc-label">' + a.label + '</div><div class="mc-canvas"><canvas class="moon-cmp-canvas" data-moon-cmp="a" aria-hidden="true"></canvas>' + guideA + '</div></div>' +
      '<div class="mc-mid"><span>' + (data.mid || '同尺度') + '</span>' + I('arrow-right') + '<em>模拟取景</em></div>' +
      '<div class="mc-pane mc-b"><div class="mc-label">' + b.label + '</div><div class="mc-canvas"><canvas class="moon-cmp-canvas" data-moon-cmp="b" aria-hidden="true"></canvas>' + guideB + '</div></div>' +
      (data.banner ? '<div class="mc-banner">' + I('check') + '<span>' + data.banner + '</span></div>' : '') +
      '</div>';
  }

  function moonProject(f, sensor, e, aim, width) {
    return width * (0.5 - (f / sensor) * Math.tan((e - aim) * DEG));
  }
  function moonProjectX(f, az, width, sensorW) {
    return width * (0.5 + (f / (sensorW || 36)) * Math.tan(az * DEG));
  }

  function moonBuildingList() {
    return [
      { x: -19.5, w: 4.8, h: 7.4, cols: 2, rows: 3, seed: 2 },
      { x: -13.7, w: 6.4, h: 10.8, cols: 3, rows: 4, seed: 7 },
      { x: -7.2, w: 5.7, h: 8.2, cols: 2, rows: 3, seed: 11 },
      { x: 0, w: 6.8, h: 18.0, cols: 3, rows: 7, seed: 19, clock: true },
      { x: 7.1, w: 6.0, h: 11.2, cols: 3, rows: 4, seed: 23 },
      { x: 13.3, w: 5.8, h: 8.0, cols: 2, rows: 3, seed: 29 },
      { x: 19.2, w: 4.6, h: 6.4, cols: 2, rows: 2, seed: 31 }
    ];
  }

  function drawMoonScene(canvas, distanceM, focalMm, crop, opts) {
    opts = opts || {};
    // 月亮首屏/最终取景用竖拍（24×36 mm 全画幅传感器旋转 90°），
    // 仍是同一支 600 mm 全画幅等效焦距、同一小孔投影，只为构图把
    // 月球和屋顶放得更近。对比画面仍用 36×24 mm 横拍。
    var portrait = !!opts.portrait;
    var baseW = 1200, baseH = portrait ? 1800 : 800;
    var sensorW = portrait ? 24 : 36, sensorH = portrait ? 36 : 24;
    var rect = canvas.getBoundingClientRect();
    var cssW = rect.width || 900, cssH = rect.height || 600;
    var dpr = Math.min(root.devicePixelRatio || 1, 2);
    var bw = Math.max(2, Math.round(cssW * dpr)), bh = Math.max(2, Math.round(cssH * dpr));
    if (canvas.width !== bw || canvas.height !== bh) { canvas.width = bw; canvas.height = bh; }
    var ctx = canvas.getContext('2d');
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, cssW, cssH);

    // Draw in a fixed 3:2 viewfinder. crop 可选：同尺度并排对比时裁出同一块取景。
    var view = crop || { x: 0, y: 0, w: baseW, h: baseH };
    var s = Math.min(cssW / view.w, cssH / view.h);
    var ox = (cssW - view.w * s) / 2 - view.x * s, oy = (cssH - view.h * s) / 2 - view.y * s;
    ctx.save();
    ctx.fillStyle = '#050b15';
    ctx.fillRect(0, 0, cssW, cssH);
    ctx.translate(ox, oy); ctx.scale(s, s);
    var W = baseW, H = baseH;
    var F = focalMm, d = distanceM, aim = M.MOON.aimElevationDeg;
    var vScale = F / sensorH, hScale = F / sensorW;
    var horizonY = H * (0.5 + vScale * Math.tan(aim * DEG));
    var yByElev = function (e) { return H * (0.5 - vScale * Math.tan((e - aim) * DEG)); };
    var moonMeta = M.moonSceneMetrics(d, F);
    var moonAng = moonMeta.moonAngularDeg;
    var moonCx = W / 2; // world az = 0
    var moonCy = yByElev(M.MOON.moonElevationDeg);
    var moonR = vScale * Math.tan((moonAng / 2) * DEG) * H;
    var buildingAng = moonMeta.buildingAngularDeg;

    // Sky
    var sky = ctx.createLinearGradient(0, 0, 0, Math.max(horizonY, 1));
    sky.addColorStop(0, '#050d1b');
    sky.addColorStop(0.35, '#0c203c');
    sky.addColorStop(0.66, '#273758');
    sky.addColorStop(0.87, '#5b4968');
    sky.addColorStop(1, '#bf7a5e');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, W, horizonY);

    // Stars from a fixed celestial field; zooming reveals fewer, larger points.
    var rnd = mulberry32(83411);
    for (var i = 0; i < 310; i++) {
      var az = -17 + rnd() * 34, el = 0.25 + rnd() * 18.5, sz = 0.55 + rnd() * 1.5, al = 0.25 + rnd() * 0.65;
      var sx = moonProjectX(F, az, W, sensorW), sy = yByElev(el);
      if (sx < -10 || sx > W + 10 || sy < -10 || sy > horizonY - 4) continue;
      var mag = Math.pow(F / 70, 0.33);
      ctx.globalAlpha = al * clamp(mag, 0.75, 1.6);
      ctx.fillStyle = i % 5 === 0 ? '#ffe7ba' : '#e9edff';
      ctx.beginPath(); ctx.arc(sx, sy, sz * clamp(mag, 0.8, 1.75) * 0.8, 0, Math.PI * 2); ctx.fill();
    }
    ctx.globalAlpha = 1;

    // A faint Milky-Way-like diagonal glow, placed in angular coordinates so it zooms naturally.
    ctx.save();
    ctx.translate(moonProjectX(F, 4.5, W, sensorW), yByElev(9.5));
    ctx.rotate(-0.55);
    var neb = ctx.createRadialGradient(0, 0, 0, 0, 0, 520 * Math.max(0.4, F / 70));
    neb.addColorStop(0, 'rgba(139,164,205,0.10)');
    neb.addColorStop(0.45, 'rgba(112,135,183,0.045)');
    neb.addColorStop(1, 'rgba(112,135,183,0)');
    ctx.fillStyle = neb;
    ctx.scale(1, 0.28);
    ctx.beginPath(); ctx.arc(0, 0, 520 * Math.max(0.4, F / 70), 0, Math.PI * 2); ctx.fill();
    ctx.restore();

    // Low, soft clouds near the skyline (all same angular field).
    ctx.save();
    ctx.beginPath(); ctx.rect(0, 0, W, horizonY); ctx.clip();
    var cloudBands = [
      { az: -7, el: 0.68, len: 11, h: 0.14, a: 0.14 },
      { az: 8, el: 0.42, len: 14, h: 0.11, a: 0.12 },
      { az: -1.5, el: 1.02, len: 6, h: 0.08, a: 0.09 }
    ];
    cloudBands.forEach(function (c) {
      var cx = moonProjectX(F, c.az, W, sensorW), cy = yByElev(c.el), l = (F / 24) * Math.tan(c.len * DEG) * 600;
      var gr = ctx.createLinearGradient(cx - l, 0, cx + l, 0);
      gr.addColorStop(0, 'rgba(210,167,153,0)'); gr.addColorStop(0.5, 'rgba(224,174,153,' + c.a + ')'); gr.addColorStop(1, 'rgba(210,167,153,0)');
      ctx.fillStyle = gr;
      ctx.beginPath(); ctx.ellipse(cx, cy, l, Math.max(1, (F / 24) * Math.tan(c.h * DEG) * 440), 0, 0, Math.PI * 2); ctx.fill();
    });
    ctx.restore();

    // Ground
    var ground = ctx.createLinearGradient(0, horizonY, 0, H);
    ground.addColorStop(0, '#1c1b2a');
    ground.addColorStop(0.35, '#111526');
    ground.addColorStop(1, '#060b14');
    ctx.fillStyle = ground;
    ctx.fillRect(0, horizonY, W, H - horizonY);

    // Far ridge silhouette (angular; it barely changes on camera move).
    var ridgeY = [];
    for (var rxp = 0; rxp <= W; rxp += 24) {
      var azp = Math.atan((rxp / W - 0.5) * sensorW / F) / DEG;
      var ep = 0.26 + 0.22 * Math.sin(azp * 0.62 + 0.8) + 0.11 * Math.sin(azp * 1.53 + 2.1) + 0.06 * Math.sin(azp * 2.8 + 0.4);
      ridgeY.push([rxp, yByElev(ep)]);
    }
    ctx.beginPath(); ctx.moveTo(0, H); ridgeY.forEach(function (p) { ctx.lineTo(p[0], p[1]); }); ctx.lineTo(W, H); ctx.closePath();
    var ridgeGrad = ctx.createLinearGradient(0, horizonY - 60, 0, horizonY + 110);
    ridgeGrad.addColorStop(0, '#1c2d49'); ridgeGrad.addColorStop(1, '#101a2d');
    ctx.fillStyle = ridgeGrad; ctx.fill();

    // Warm haze behind town
    var haze = ctx.createLinearGradient(0, horizonY - 90, 0, horizonY + 40);
    haze.addColorStop(0, 'rgba(232,154,124,0)'); haze.addColorStop(0.65, 'rgba(232,154,124,0.18)'); haze.addColorStop(1, 'rgba(232,154,124,0.02)');
    ctx.fillStyle = haze; ctx.fillRect(0, horizonY - 90, W, 130);

    // Town block ahead: all same depth d so moving back scales every building consistently.
    var town = moonBuildingList();
    var baseY = yByElev(0);
    town.forEach(function (b, bi) {
      var left = W / 2 + hScale * ((b.x - b.w / 2) / d) * W;
      var right = W / 2 + hScale * ((b.x + b.w / 2) / d) * W;
      var topY = yByElev(Math.atan(b.h / d) / DEG);
      if (right < -20 || left > W + 20) return;
      var bw = right - left, bh = baseY - topY;
      var brnd = mulberry32(300 + b.seed);
      var bg = ctx.createLinearGradient(left, topY, right, baseY);
      bg.addColorStop(0, bi === 3 ? '#19243a' : '#172032'); bg.addColorStop(1, '#090f1b');
      ctx.fillStyle = bg;
      ctx.fillRect(left, topY, bw, bh);
      // roof / clock tower details
      ctx.fillStyle = '#090f1b';
      ctx.fillRect(left - Math.max(1, bw * 0.035), topY - Math.max(1, bh * 0.025), bw * 1.07, Math.max(1, bh * 0.028));
      if (b.clock) {
        var cx = (left + right) / 2, cy = topY + bh * 0.16, cr = Math.max(2.2, Math.min(bw * 0.22, bh * 0.055));
        ctx.beginPath(); ctx.arc(cx, cy, cr, 0, Math.PI * 2); ctx.fillStyle = '#d8c38f'; ctx.fill();
        ctx.strokeStyle = '#3e342c'; ctx.lineWidth = Math.max(0.6, cr * 0.09); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx, cy - cr * 0.68); ctx.moveTo(cx, cy); ctx.lineTo(cx + cr * 0.5, cy + cr * 0.2); ctx.stroke();
        // roof triangle
        ctx.beginPath(); ctx.moveTo(left, topY); ctx.lineTo((left + right) / 2, topY - Math.max(2, bh * 0.04)); ctx.lineTo(right, topY); ctx.closePath(); ctx.fillStyle = '#111b2e'; ctx.fill();
        // antenna
        ctx.fillStyle = '#0a111d'; ctx.fillRect((left + right) / 2 - Math.max(0.5, bw * 0.008), topY - Math.max(3, bh * 0.09), Math.max(1, bw * 0.016), Math.max(3, bh * 0.09));
      }
      // moonlit edge
      ctx.strokeStyle = 'rgba(255,229,178,0.22)'; ctx.lineWidth = Math.max(0.6, s * 0.9 / Math.max(s, 0.001));
      ctx.beginPath(); ctx.moveTo(left, topY); ctx.lineTo(left, baseY); ctx.stroke();

      // windows
      var cols = b.cols, rows = b.rows;
      var marginX = bw * 0.13, marginTop = bh * 0.09, gapX = bw * 0.76 / cols, gapY = bh * 0.68 / rows;
      for (var row = 0; row < rows; row++) {
        for (var col = 0; col < cols; col++) {
          var ww = Math.max(0.7, gapX * 0.45), wh = Math.max(0.8, gapY * 0.5);
          var wx = left + marginX + (col + 0.28) * gapX, wy = topY + marginTop + (row + 0.25) * gapY;
          var lit = brnd() < 0.38;
          ctx.fillStyle = lit ? 'rgba(255,206,130,' + (0.45 + brnd() * 0.45).toFixed(2) + ')' : 'rgba(6,13,23,0.65)';
          ctx.fillRect(wx, wy, ww, wh);
          if (lit && ww > 2.5) {
            ctx.fillStyle = 'rgba(255,225,170,0.22)';
            ctx.fillRect(wx - ww * 0.35, wy - wh * 0.3, ww * 1.7, wh * 1.6);
          }
        }
      }
      // ground-level base
      ctx.fillStyle = 'rgba(4,9,16,0.55)';
      ctx.fillRect(left - bw * 0.02, baseY - Math.max(1, bh * 0.025), bw * 1.04, Math.max(1, bh * 0.025));
    });

    // Soft foreground darkening at the base
    var fg = ctx.createLinearGradient(0, H - 190, 0, H);
    fg.addColorStop(0, 'rgba(4,10,18,0)'); fg.addColorStop(1, 'rgba(4,10,18,0.82)');
    ctx.fillStyle = fg; ctx.fillRect(0, Math.max(0, horizonY), W, H - horizonY);

    // Moon glow + disk + craters
    if (moonR > 0.3) {
      var glow = ctx.createRadialGradient(moonCx, moonCy, moonR * 0.8, moonCx, moonCy, moonR * 4.4);
      glow.addColorStop(0, 'rgba(255,228,164,0.36)');
      glow.addColorStop(0.3, 'rgba(255,218,150,0.15)');
      glow.addColorStop(1, 'rgba(255,218,150,0)');
      ctx.fillStyle = glow;
      ctx.beginPath(); ctx.arc(moonCx, moonCy, moonR * 4.4, 0, Math.PI * 2); ctx.fill();

      ctx.save();
      ctx.beginPath(); ctx.arc(moonCx, moonCy, moonR, 0, Math.PI * 2); ctx.clip();
      var mg = ctx.createRadialGradient(moonCx - moonR * 0.34, moonCy - moonR * 0.38, moonR * 0.12, moonCx, moonCy, moonR * 1.15);
      mg.addColorStop(0, '#fff9e5'); mg.addColorStop(0.45, '#f4dfa9'); mg.addColorStop(0.82, '#d2b879'); mg.addColorStop(1, '#9d8555');
      ctx.fillStyle = mg; ctx.fillRect(moonCx - moonR, moonCy - moonR, moonR * 2, moonR * 2);
      // maria
      var blobs = [
        [-0.34, -0.26, 0.26, 0.19, 0.18], [0.12, -0.32, 0.30, 0.18, 0.16], [-0.08, 0.12, 0.24, 0.22, 0.15],
        [0.38, 0.03, 0.20, 0.26, 0.16], [-0.42, 0.26, 0.16, 0.22, 0.13], [0.2, 0.4, 0.25, 0.14, 0.12],
        [0.03, -0.03, 0.1, 0.08, 0.09], [0.5, -0.3, 0.12, 0.16, 0.1], [-0.56, -0.05, 0.1, 0.13, 0.1]
      ];
      blobs.forEach(function (bl) {
        var x = moonCx + bl[0] * moonR, y = moonCy + bl[1] * moonR;
        var bg2 = ctx.createRadialGradient(x, y, 0, x, y, bl[2] * moonR);
        bg2.addColorStop(0, 'rgba(113,91,54,' + bl[4] + ')'); bg2.addColorStop(0.75, 'rgba(113,91,54,' + bl[4] * 0.55 + ')'); bg2.addColorStop(1, 'rgba(113,91,54,0)');
        ctx.save(); ctx.translate(x, y); ctx.scale(1, bl[3] / bl[2]); ctx.fillStyle = bg2; ctx.beginPath(); ctx.arc(0, 0, bl[2] * moonR, 0, Math.PI * 2); ctx.fill(); ctx.restore();
      });
      // craters (small at wide angle, crisp at telephoto)
      var cr = mulberry32(1337);
      for (var ci = 0; ci < 18; ci++) {
        var ca = cr() * Math.PI * 2, cd = Math.sqrt(cr()) * 0.79, cxx = moonCx + Math.cos(ca) * cd * moonR, cyy = moonCy + Math.sin(ca) * cd * moonR;
        var rr = (0.02 + cr() * 0.05) * moonR;
        ctx.fillStyle = 'rgba(120,96,57,' + (0.15 + cr() * 0.2).toFixed(2) + ')';
        ctx.beginPath(); ctx.arc(cxx, cyy, rr, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = 'rgba(255,247,217,0.20)'; ctx.lineWidth = Math.max(0.3, rr * 0.16); ctx.beginPath(); ctx.arc(cxx - rr * 0.18, cyy - rr * 0.2, rr * 0.8, 3.2, 5.8); ctx.stroke();
      }
      // edge limb darkening
      var limb = ctx.createRadialGradient(moonCx - moonR * 0.25, moonCy - moonR * 0.25, moonR * 0.5, moonCx, moonCy, moonR);
      limb.addColorStop(0, 'rgba(48,35,20,0)'); limb.addColorStop(0.82, 'rgba(48,35,20,0.10)'); limb.addColorStop(1, 'rgba(37,27,15,0.46)');
      ctx.fillStyle = limb; ctx.fillRect(moonCx - moonR, moonCy - moonR, moonR * 2, moonR * 2);
      ctx.restore();
      ctx.strokeStyle = 'rgba(255,243,203,0.55)'; ctx.lineWidth = Math.max(0.4, moonR * 0.012); ctx.beginPath(); ctx.arc(moonCx, moonCy, moonR - 0.4, 0, Math.PI * 2); ctx.stroke();
    }

    // viewfinder vignette
    var vg = ctx.createRadialGradient(600, 390, 260, 600, 400, 760);
    vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(0.75, 'rgba(0,0,0,0.12)'); vg.addColorStop(1, 'rgba(0,0,0,0.56)');
    ctx.fillStyle = vg; ctx.fillRect(0, 0, W, H);

    ctx.restore();
  }

  function updateMoonHud(el, distanceM, focalMm) {
    var meta = M.moonSceneMetrics(distanceM, focalMm);
    var q = function (sel) { return el.querySelector(sel); };
    var nearView = distanceM <= M.MOON.nearDistanceM + 1;
    var normalLens = Math.abs(focalMm - M.MOON.focalBaseMm) < 1;
    var dEl = q('[data-hud-distance]'); if (dEl) dEl.textContent = nearView ? '站得近' : '站得远';
    var fEl = q('[data-hud-focal]'); if (fEl) fEl.textContent = normalLens ? '普通镜头' : '放大镜头';
    el.setAttribute('aria-label', '模拟取景画面：' + (nearView ? '站得近' : '站得远') + '，' + (normalLens ? '普通镜头' : '放大镜头') + '。');
  }

  function mountMoon(el, tween) {
    var canvas = el.querySelector('.moon-canvas');
    var finalD = parseFloat(el.dataset.distance), finalF = parseFloat(el.dataset.focal);
    var portrait = el.dataset.portrait === '1';
    var raf = 0;
    var ro = null;
    var destroyed = false;
    var fromD = finalD, fromF = finalF, toD = finalD, toF = finalF, start = 0, dur = 0;

    function drawAt(curD, curF) {
      drawMoonScene(canvas, curD, curF, null, { portrait: portrait });
      updateMoonHud(el, curD, curF);
    }
    function finish() {
      drawAt(finalD, finalF);
    }
    if (tween && !prefersReduced()) {
      fromD = tween.fromDistance == null ? finalD : tween.fromDistance;
      fromF = tween.fromFocal == null ? finalF : tween.fromFocal;
      dur = tween.duration || 1100;
      start = performance.now();
      function tick(now) {
        if (destroyed) return;
        var p = clamp((now - start) / dur, 0, 1);
        var e = p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2;
        var curD = fromD + (finalD - fromD) * e;
        var curF = fromF + (finalF - fromF) * e;
        drawAt(curD, curF);
        if (p < 1) raf = requestAnimationFrame(tick);
        else { raf = 0; finish(); }
      }
      raf = requestAnimationFrame(tick);
    } else {
      drawAt(finalD, finalF);
    }
    if (root.ResizeObserver) {
      ro = new ResizeObserver(function () {
        if (destroyed) return;
        if (!raf) drawAt(finalD, finalF);
      });
      ro.observe(canvas);
    }
    return {
      destroy: function () { destroyed = true; if (raf) cancelAnimationFrame(raf); if (ro) ro.disconnect(); }
    };
  }

  function mountMoonCompare(el, tween) {
    var aCanvas = el.querySelector('[data-moon-cmp="a"]');
    var bCanvas = el.querySelector('[data-moon-cmp="b"]');
    var aD = parseFloat(el.dataset.aDistance), aF = parseFloat(el.dataset.aFocal);
    var bD = parseFloat(el.dataset.bDistance), bF = parseFloat(el.dataset.bFocal);
    var crop = {
      x: parseFloat(el.dataset.cropX), y: parseFloat(el.dataset.cropY),
      w: parseFloat(el.dataset.cropW), h: parseFloat(el.dataset.cropH)
    };
    var raf = 0, destroyed = false, ro = null;
    function drawA() { drawMoonScene(aCanvas, aD, aF, crop); }
    function drawB(curD, curF) { drawMoonScene(bCanvas, curD, curF, crop); }
    function finish() { drawA(); drawB(bD, bF); el.classList.remove('is-tweening'); }

    if (tween && !prefersReduced()) {
      el.classList.add('is-tweening');
      var fromD = tween.fromDistance == null ? aD : tween.fromDistance;
      var fromF = tween.fromFocal == null ? aF : tween.fromFocal;
      var start = performance.now(), dur = tween.duration || 1200;
      drawA(); drawB(fromD, fromF);
      function tick(now) {
        if (destroyed) return;
        var p = clamp((now - start) / dur, 0, 1);
        var e = p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2;
        drawA();
        drawB(fromD + (bD - fromD) * e, fromF + (bF - fromF) * e);
        if (p < 1) raf = requestAnimationFrame(tick);
        else { raf = 0; finish(); }
      }
      raf = requestAnimationFrame(tick);
    } else {
      finish();
    }
    if (root.ResizeObserver) {
      ro = new ResizeObserver(function () { if (!destroyed && !raf) finish(); });
      ro.observe(el);
    }
    return { destroy: function () { destroyed = true; if (raf) cancelAnimationFrame(raf); if (ro) ro.disconnect(); } };
  }

  /* ================================================================== *
   * RECAP · three visual takeaways for the fan level
   * ================================================================== */
  function fanRecapHTML() {
    var off = M.idealBoxTemperature({ fanOn: false });
    var on = M.idealBoxTemperature({ fanOn: true });
    var s = M.sensorTemperatures();
    return '<div class="fan-recap fan-recap--two" data-scene="fanrecap" role="group" aria-label="两件亲眼看到的事：湿布吹风会降温；隔热密封箱里开风扇会让空气变热。">' +
      '<div class="recap-tile"><span class="recap-ico">' + I('droplets') + '</span><p class="recap-tag">湿布吹风</p>' +
      '<p class="recap-num">' + s.dryC.toFixed(0) + '→' + s.wetC.toFixed(0) + '°C</p><p class="recap-note">水蒸发，带走热</p></div>' +
      '<div class="recap-tile"><span class="recap-ico">' + I('fan') + '</span><p class="recap-tag">隔热密封箱</p>' +
      '<p class="recap-num">' + off.toFixed(0) + '→' + on.toFixed(0) + '°C</p><p class="recap-note">电变成热，留在箱里</p></div>' +
      '</div>';
  }

  /* ================================================================== *
   * FAN · V0.3.2 dorm opening (a hot summer night; no numeric parameters)
   * ================================================================== */
  function dormHTML() {
    var sweat = '';
    for (var i = 0; i < 4; i++) {
      sweat += '<path class="heat-drop dorm-drop" style="--d:' + (i * 140) + 'ms" d="M' + (465 + i * 27) + ' ' + (272 + (i % 2) * 16) +
        ' q-11 15 0 24 q11 -9 0 -24Z"/>';
    }
    return '<div class="dorm-scene" data-scene="dorm" role="group" aria-label="夏夜宿舍，一个人坐在风扇前，还在出汗。这是日常生活场景，不是实测。">' +
      '<svg class="dorm-bg" viewBox="0 0 1200 800" preserveAspectRatio="xMidYMid slice" aria-hidden="true">' +
      '<defs>' +
      '<linearGradient id="dm-wall" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0a1a2c"/><stop offset=".58" stop-color="#172a42"/><stop offset="1" stop-color="#252b3e"/></linearGradient>' +
      '<linearGradient id="dm-window" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#071529"/><stop offset=".62" stop-color="#1b3056"/><stop offset="1" stop-color="#7c5d68"/></linearGradient>' +
      '<radialGradient id="dm-lamp" cx="50%" cy="50%" r="50%"><stop offset="0" stop-color="#ffe1a2" stop-opacity=".56"/><stop offset="1" stop-color="#ffd18d" stop-opacity="0"/></radialGradient>' +
      '</defs>' +
      '<rect width="1200" height="800" fill="url(#dm-wall)"/>' +
      // a night window, curtains and dorm buildings outside
      '<rect x="694" y="94" width="360" height="309" rx="10" fill="#0a1525" stroke="#e4c695" stroke-width="9"/>' +
      '<rect x="707" y="107" width="334" height="282" rx="4" fill="url(#dm-window)"/>' +
      '<g fill="#fff4d7" opacity=".8"><circle cx="764" cy="152" r="2.1"/><circle cx="823" cy="194" r="1.4"/><circle cx="916" cy="142" r="1.6"/><circle cx="977" cy="197" r="2.4"/><circle cx="860" cy="231" r="1.2"/><circle cx="1003" cy="251" r="1.7"/></g>' +
      '<circle cx="961" cy="172" r="27" fill="#ffe1ac" opacity=".92"/>' +
      '<path d="M707 318 L747 300 L788 307 L822 283 L860 298 L895 279 L940 290 L982 268 L1039 277 L1039 389 L707 389Z" fill="#101d32"/>' +
      '<g fill="#ffda95" opacity=".72"><rect x="746" y="313" width="13" height="10"/><rect x="771" y="321" width="13" height="10"/><rect x="836" y="302" width="14" height="11"/><rect x="871" y="311" width="13" height="10"/><rect x="916" y="288" width="12" height="11"/><rect x="956" y="302" width="14" height="11"/><rect x="994" y="320" width="13" height="10"/></g>' +
      '<path d="M874 106 V389 M708 245 H1041" stroke="#e7cda4" stroke-width="5" opacity=".7"/>' +
      '<path d="M690 96 Q652 176 676 284 L711 278 Q686 183 713 109Z" fill="#b88a6b" opacity=".85"/>' +
      '<path d="M1047 96 Q1084 174 1059 291 L1027 281 Q1052 178 1028 109Z" fill="#b88a6b" opacity=".85"/>' +
      // bed frame and a warm desk-side lamp (simple dorm furniture, not a model object)
      '<g opacity=".9"><rect x="26" y="488" width="450" height="27" rx="8" fill="#284254"/><rect x="48" y="512" width="18" height="165" fill="#1b2d3e"/><rect x="415" y="512" width="18" height="165" fill="#1b2d3e"/>' +
      '<rect x="72" y="451" width="315" height="48" rx="18" fill="#cfd3cc" opacity=".28"/><rect x="78" y="444" width="160" height="37" rx="15" fill="#e8dfcc" opacity=".34"/>' +
      '<rect x="30" y="474" width="446" height="19" rx="5" fill="#3c5968"/></g>' +
      '<circle cx="94" cy="395" r="150" fill="url(#dm-lamp)"/><path d="M94 548V403" stroke="#c8b18d" stroke-width="8"/><path d="M61 367 Q94 323 127 367 L113 397 H75Z" fill="#ffdda0" stroke="#fff0c9" stroke-width="2"/>' +
      '<rect x="0" y="697" width="1200" height="103" fill="#0c1422"/><path d="M0 697H1200" stroke="#d6aa78" stroke-width="2" opacity=".3"/>' +
      // same three-blade fan drawing used in the scene; it turns slowly in CSS
      '<g class="heat-fan dorm-fan" transform="translate(240 330)">' +
      '<ellipse cx="0" cy="216" rx="75" ry="19" fill="#0a1118" opacity=".4"/>' +
      '<ellipse cx="0" cy="208" rx="55" ry="14" fill="#d3b99c"/><path d="M-7 39 V207 H7 V39Z" fill="#dac2a6"/>' +
      '<circle r="100" fill="none" stroke="#f5e1c4" stroke-width="5"/><circle r="83" fill="rgba(44,25,27,.35)" stroke="#c7b198" stroke-width="2" stroke-dasharray="2 9"/>' +
      '<g class="heat-fan-rotor">' +
      '<path d="M0 0 C-44 -42 -38 -80 0 -91 C40 -80 46 -44 0 0Z" fill="#f5e1c4"/>' +
      '<path d="M0 0 C-44 -42 -38 -80 0 -91 C40 -80 46 -44 0 0Z" fill="#f5e1c4" transform="rotate(120)"/>' +
      '<path d="M0 0 C-44 -42 -38 -80 0 -91 C40 -80 46 -44 0 0Z" fill="#f5e1c4" transform="rotate(240)"/>' +
      '</g><circle r="18" fill="#8b7562"/><circle r="7" fill="#2d2520"/>' +
      '</g>' +
      // the student sitting by the fan; droplets are animation only, not test data
      '<g class="dorm-person">' +
      '<path d="M648 720 C658 586 701 530 774 520 C852 528 902 582 916 720Z" fill="#1b2330" stroke="#fff1d9" stroke-width="2" opacity=".94"/>' +
      '<circle cx="780" cy="436" r="91" fill="#d78f6e" stroke="#2a1c27" stroke-width="6"/>' +
      '<path d="M691 425 Q710 340 788 342 Q859 343 873 430 Q837 391 787 395 Q739 398 691 425Z" fill="#1b1721"/>' +
      '<path d="M728 458 Q749 469 770 458 M806 458 Q827 469 848 458" stroke="#3e2228" stroke-width="7" stroke-linecap="round" fill="none"/>' +
      '<path d="M784 485 Q803 496 822 485" stroke="#532d2e" stroke-width="6" stroke-linecap="round" fill="none"/>' +
      sweat + '</g>' +
      '<g class="heat-wind"><path d="M350 285 C444 244 492 300 583 357"/><path d="M345 363 C424 333 464 402 548 414"/><path d="M359 430 C420 410 458 480 528 485"/></g>' +
      '</svg>' +
      '<div class="dorm-tag">' + I('moon') + '夏夜宿舍</div>' +
      '<div class="heat-fan-label dorm-fan-label">' + I('fan') + '风扇吹着</div>' +
      '</div>';
  }

  /* ================================================================== *
   * TRANSFER · two-blade drone rotors
   * ================================================================== */
  function droneBackdrop() {
    var dots = '';
    var rnd = mulberry32(9081);
    for (var i = 0; i < 64; i++) {
      var x = Math.round(rnd() * 1200), y = Math.round(rnd() * 480);
      dots += '<circle cx="' + x + '" cy="' + y + '" r="' + (0.7 + rnd() * 1.3).toFixed(1) +
        '" fill="#fff3d9" opacity="' + (0.2 + rnd() * 0.55).toFixed(2) + '"/>';
    }
    return '<svg class="drone-backdrop" viewBox="0 0 1200 800" preserveAspectRatio="xMidYMid slice" aria-hidden="true">' +
      '<defs><linearGradient id="dr-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#071221"/><stop offset=".5" stop-color="#17263e"/><stop offset=".8" stop-color="#574766"/><stop offset="1" stop-color="#b16e5c"/></linearGradient></defs>' +
      '<rect width="1200" height="800" fill="url(#dr-sky)"/>' + dots +
      '<circle cx="920" cy="550" r="260" fill="#ffbd7e" opacity=".12"/>' +
      '<path d="M0 558 L140 500 L280 548 L420 522 L560 552 L700 520 L850 551 L1010 512 L1200 548 L1200 800 L0 800Z" fill="#111a2d"/>' +
      '<path d="M0 630 L180 605 L350 625 L550 601 L720 626 L910 602 L1200 631 L1200 800 L0 800Z" fill="#090f1c"/>' +
      '</svg>';
  }

  function droneSilhouette() {
    return '<svg class="drone-far" viewBox="0 0 220 120" aria-hidden="true">' +
      '<g fill="none" stroke="#fff1d7" stroke-width="3" opacity=".76" stroke-linecap="round">' +
      '<path d="M52 58 L168 58 M74 58 L60 30 M146 58 L160 30"/>' +
      '<ellipse cx="52" cy="28" rx="42" ry="8"/><ellipse cx="168" cy="28" rx="42" ry="8"/>' +
      '<rect x="82" y="50" width="58" height="22" rx="10" fill="#0a1727" stroke="none"/>' +
      '<circle cx="110" cy="74" r="12"/><path d="M104 85 L98 105 M116 85 L122 105"/>' +
      '</g></svg>';
  }

  function rotorTwoSvg(variant) {
    var uid = 'dr-' + variant + '-' + (++instanceSeq);
    var blades = '';
    if (variant === 'blur') {
      for (var a = 0; a < 360; a += 24) {
        blades += '<g transform="rotate(' + a + ' 150 150)" opacity=".12">' +
          '<path d="M150 150 C116 105 126 49 150 30 C174 49 184 105 150 150Z" fill="#f7e3b7"/>' +
          '<path d="M150 150 C116 105 126 49 150 30 C174 49 184 105 150 150Z" fill="#f7e3b7" transform="rotate(180 150 150)"/>' +
          '</g>';
      }
      blades += '<circle cx="150" cy="150" r="112" fill="rgba(255,227,180,.09)"/>';
    } else {
      blades += '<path d="M150 150 C116 105 126 49 150 30 C174 49 184 105 150 150Z" fill="#f1ddb5"/>' +
        '<path d="M150 150 C116 105 126 49 150 30 C174 49 184 105 150 150Z" fill="#f1ddb5" transform="rotate(180 150 150)"/>';
    }
    return '<svg class="drone-rotor-svg ' + variant + '" viewBox="0 0 300 300" aria-hidden="true">' +
      '<defs><radialGradient id="' + uid + '" cx="40%" cy="30%" r="75%"><stop offset="0" stop-color="#fff4db"/><stop offset="1" stop-color="#b49e7b"/></radialGradient></defs>' +
      blades +
      '<circle cx="150" cy="150" r="19" fill="url(#' + uid + ')" stroke="#fff6df" stroke-width="2"/>' +
      '<circle cx="150" cy="150" r="6" fill="#6e6250"/>' +
      '<circle cx="150" cy="150" r="130" fill="none" stroke="rgba(255,242,213,.22)" stroke-width="2" stroke-dasharray="2 9"/>' +
      '</svg>';
  }

  function droneHTML(data) {
    var reveal = !!data.reveal;
    var label = reveal
      ? '对比画面：真实桨叶飞快转动；手机录像里看起来像停住。这是模拟演示。'
      : '手机录像里的无人机，两片桨叶像停住了。';
    if (!reveal) {
      return '<div class="drone-scene is-phone-only" data-scene="drone" data-reveal="false" role="group" aria-label="' + label + '">' +
        droneBackdrop() + droneSilhouette() +
        '<div class="drone-phone"><div class="drone-phone-head"><span class="drone-rec-dot"></span>手机录像</div>' +
        '<div class="drone-phone-screen">' + rotorTwoSvg('still') + '</div>' +
        '<div class="drone-phone-foot">手机里看到的</div></div>' +
        '</div>';
    }
    return '<div class="drone-scene is-reveal" data-scene="drone" data-reveal="true" role="group" aria-label="' + label + '">' +
      droneBackdrop() +
      '<div class="drone-panels">' +
      '<div class="drone-panel"><p class="drone-panel-title">真实无人机</p><div class="drone-rotor-big">' + rotorTwoSvg('blur') + '</div>' +
      '<p class="drone-panel-foot">其实在飞快地转（示意）</p></div>' +
      '<div class="drone-panel-mid">' + I('arrow-right') + '</div>' +
      '<div class="drone-panel"><p class="drone-panel-title">手机录像</p><div class="drone-rotor-big">' + rotorTwoSvg('still') + '</div>' +
      '<p class="drone-panel-foot">每张刚好转半圈 → 看着像停住</p></div>' +
      '</div>' +
      '<div class="drone-banner">' + I('camera') + '两片桨叶一模一样，半圈后看起来没动。</div>' +
      '</div>';
  }

  /* ================================================================== *
   * TRANSFER · hot, humid day (rendered before and after the judgement)
   * ================================================================== */
  function heatSceneHTML(data) {
    var answered = !!data.answered;
    var hot = M.sensorTemperatures({ airC: M.FAN.heatRiskAirC, rhPercent: M.FAN.heatRiskRh });
    var sweat = '';
    for (var i = 0; i < 4; i++) {
      sweat += '<path class="heat-drop" style="--d:' + (i * 130) + 'ms" d="M' + (465 + i * 27) + ' ' + (272 + (i % 2) * 16) +
        ' q-11 15 0 24 q11 -9 0 -24Z"/>';
    }
    return '<div class="heat-scene' + (answered ? ' is-answered' : '') + '" data-scene="heat" role="group" aria-label="很热、很闷的午后，一个人坐在风扇前。">' +
      '<svg class="heat-bg" viewBox="0 0 1200 800" preserveAspectRatio="xMidYMid slice" aria-hidden="true">' +
      '<defs>' +
      '<linearGradient id="ht-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f4c675"/><stop offset=".58" stop-color="#df8b64"/><stop offset="1" stop-color="#58313d"/></linearGradient>' +
      '<radialGradient id="ht-sun" cx="50%" cy="50%" r="50%"><stop offset="0" stop-color="#fff2bf"/><stop offset=".3" stop-color="#ffd389"/><stop offset="1" stop-color="#ffb261" stop-opacity="0"/></radialGradient>' +
      '</defs>' +
      '<rect width="1200" height="800" fill="url(#ht-sky)"/>' +
      '<circle cx="955" cy="148" r="220" fill="url(#ht-sun)"/><circle cx="955" cy="148" r="92" fill="#fff0bc" opacity=".92"/>' +
      '<path d="M0 655 L180 610 L300 632 L460 600 L620 638 L790 612 L1000 642 L1200 600 L1200 800 L0 800Z" fill="#3a2531"/>' +
      '<path d="M0 700 H1200 V800 H0Z" fill="#161721"/>' +
      // fan
      '<g class="heat-fan" transform="translate(240 330)">' +
      '<ellipse cx="0" cy="216" rx="75" ry="19" fill="#0a1118" opacity=".4"/>' +
      '<ellipse cx="0" cy="208" rx="55" ry="14" fill="#d3b99c"/><path d="M-7 39 V207 H7 V39Z" fill="#dac2a6"/>' +
      '<circle r="100" fill="none" stroke="#f5e1c4" stroke-width="5"/><circle r="83" fill="rgba(44,25,27,.35)" stroke="#c7b198" stroke-width="2" stroke-dasharray="2 9"/>' +
      '<g class="heat-fan-rotor">' +
      '<path d="M0 0 C-44 -42 -38 -80 0 -91 C40 -80 46 -44 0 0Z" fill="#f5e1c4" transform="rotate(0)"/>' +
      '<path d="M0 0 C-44 -42 -38 -80 0 -91 C40 -80 46 -44 0 0Z" fill="#f5e1c4" transform="rotate(120)"/>' +
      '<path d="M0 0 C-44 -42 -38 -80 0 -91 C40 -80 46 -44 0 0Z" fill="#f5e1c4" transform="rotate(240)"/>' +
      '</g><circle r="18" fill="#8b7562"/><circle r="7" fill="#2d2520"/>' +
      '</g>' +
      // person (a simple silhouette, not a patient)
      '<g class="heat-person">' +
      '<path d="M648 720 C658 586 701 530 774 520 C852 528 902 582 916 720Z" fill="#1b2330" stroke="#fff1d9" stroke-width="2" opacity=".94"/>' +
      '<circle cx="780" cy="436" r="91" fill="#d78f6e" stroke="#2a1c27" stroke-width="6"/>' +
      '<path d="M691 425 Q710 340 788 342 Q859 343 873 430 Q837 391 787 395 Q739 398 691 425Z" fill="#1b1721"/>' +
      '<path d="M728 458 Q749 469 770 458 M806 458 Q827 469 848 458" stroke="#3e2228" stroke-width="7" stroke-linecap="round" fill="none"/>' +
      '<path d="M784 485 Q803 496 822 485" stroke="#532d2e" stroke-width="6" stroke-linecap="round" fill="none"/>' +
      '<path d="M687 516 Q768 566 835 530" stroke="#fff0d9" stroke-width="2.5" opacity=".25" fill="none"/>' +
      sweat +
      '</g>' +
      // wind lines from fan toward the person
      '<g class="heat-wind"><path d="M350 285 C444 244 492 300 583 357"/><path d="M345 363 C424 333 464 402 548 414"/><path d="M359 430 C420 410 458 480 528 485"/></g>' +
      '</svg>' +
      '<div class="heat-temp">' + I('thermometer-sun') + '<strong>很热</strong><span>· 很闷</span></div>' +
      '<div class="heat-fan-label">' + I('fan') + '风扇一直吹</div>' +
      (answered
        ? '<div class="heat-explain">' +
          '<span class="heat-explain-ico">' + I('droplet') + '</span>' +
          '<div><p>汗水难蒸发，散热变慢</p><strong>光吹风扇，不够安全</strong></div>' +
          '</div>'
        : '') +
      '</div>';
  }

  /* ================================================================== *
   * COVER · a night lake scene
   * ================================================================== */
  function drawCover(canvas, time) {
    var rect = canvas.getBoundingClientRect();
    var W = rect.width || 1, H = rect.height || 1;
    var dpr = Math.min(root.devicePixelRatio || 1, 2);
    var bw = Math.round(W * dpr), bh = Math.round(H * dpr);
    if (canvas.width !== bw || canvas.height !== bh) { canvas.width = bw; canvas.height = bh; }
    var ctx = canvas.getContext('2d');
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, W, H);
    var t = time || 0;

    var horizon = H * (W < 640 ? 0.77 : 0.72);
    var moonR = Math.min(W * 0.235, H * 0.215);
    var moonX = W * (W < 640 ? 0.72 : 0.76);
    var moonY = H * (W < 640 ? 0.205 : 0.275);

    // sky
    var sky = ctx.createLinearGradient(0, 0, 0, horizon);
    sky.addColorStop(0, '#050c19');
    sky.addColorStop(0.35, '#0b1b34');
    sky.addColorStop(0.62, '#1b3351');
    sky.addColorStop(0.82, '#3e4466');
    sky.addColorStop(0.94, '#8d5e6d');
    sky.addColorStop(1, '#d18b67');
    ctx.fillStyle = sky; ctx.fillRect(0, 0, W, horizon);

    var srnd = mulberry32(6161);
    for (var i = 0; i < 150; i++) {
      var sx = srnd() * W, sy = srnd() * horizon * 0.88;
      var big = srnd();
      var tw = 0.62 + 0.38 * Math.sin(t * (0.55 + srnd() * 1.2) + srnd() * 6.28);
      var fade = 1 - clamp((sy / horizon - 0.65) / 0.35, 0, 1) * 0.8;
      ctx.globalAlpha = (0.2 + srnd() * 0.65) * tw * fade;
      ctx.fillStyle = i % 7 === 0 ? '#ffe8b7' : '#eef3ff';
      ctx.beginPath(); ctx.arc(sx, sy, big < 0.92 ? 0.65 + srnd() * 1.1 : 1.6 + srnd() * 1.4, 0, Math.PI * 2); ctx.fill();
    }
    ctx.globalAlpha = 1;
    // faint milky band
    ctx.save(); ctx.translate(W * 0.5, H * 0.22); ctx.rotate(-0.49);
    var band = ctx.createRadialGradient(0, 0, 0, 0, 0, Math.max(W, H) * 0.46);
    band.addColorStop(0, 'rgba(126,154,202,0.11)'); band.addColorStop(0.5, 'rgba(105,130,175,0.05)'); band.addColorStop(1, 'rgba(105,130,175,0)');
    ctx.fillStyle = band; ctx.scale(1.35, 0.22); ctx.beginPath(); ctx.arc(0, 0, Math.max(W, H) * 0.46, 0, Math.PI * 2); ctx.fill(); ctx.restore();

    // moon glow
    var glowR = moonR * 3.8;
    var glow = ctx.createRadialGradient(moonX, moonY, moonR * 0.7, moonX, moonY, glowR);
    glow.addColorStop(0, 'rgba(255,226,162,0.26)'); glow.addColorStop(0.28, 'rgba(255,218,157,0.14)'); glow.addColorStop(0.62, 'rgba(219,182,152,0.065)'); glow.addColorStop(1, 'rgba(219,182,152,0)');
    ctx.fillStyle = glow; ctx.beginPath(); ctx.arc(moonX, moonY, glowR, 0, Math.PI * 2); ctx.fill();

    // moon disk
    ctx.save();
    ctx.beginPath(); ctx.arc(moonX, moonY, moonR, 0, Math.PI * 2); ctx.clip();
    var mg = ctx.createRadialGradient(moonX - moonR * 0.36, moonY - moonR * 0.4, moonR * 0.1, moonX, moonY, moonR * 1.18);
    mg.addColorStop(0, '#fff9e6'); mg.addColorStop(0.4, '#f4e0ae'); mg.addColorStop(0.8, '#d5ba79'); mg.addColorStop(1, '#a78c5c');
    ctx.fillStyle = mg; ctx.fillRect(moonX - moonR, moonY - moonR, moonR * 2, moonR * 2);
    var blobs = [
      [-0.34, -0.28, 0.28, 0.2, 0.2], [0.13, -0.36, 0.28, 0.17, 0.16], [-0.06, 0.13, 0.25, 0.22, 0.14],
      [0.4, 0.06, 0.22, 0.27, 0.17], [-0.43, 0.28, 0.16, 0.21, 0.13], [0.22, 0.43, 0.25, 0.14, 0.11],
      [0.04, -0.05, 0.09, 0.07, 0.09], [0.52, -0.29, 0.11, 0.16, 0.1]
    ];
    blobs.forEach(function (b) {
      var x = moonX + b[0] * moonR, y = moonY + b[1] * moonR;
      var g = ctx.createRadialGradient(x, y, 0, x, y, b[2] * moonR);
      g.addColorStop(0, 'rgba(116,90,52,' + b[4] + ')'); g.addColorStop(0.75, 'rgba(116,90,52,' + b[4] * 0.55 + ')'); g.addColorStop(1, 'rgba(116,90,52,0)');
      ctx.save(); ctx.translate(x, y); ctx.scale(1, b[3] / b[2]); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, b[2] * moonR, 0, Math.PI * 2); ctx.fill(); ctx.restore();
    });
    var cr = mulberry32(2901);
    for (var c = 0; c < 22; c++) {
      var ca = cr() * 6.283, cd = Math.sqrt(cr()) * 0.82, cx = moonX + Math.cos(ca) * cd * moonR, cy = moonY + Math.sin(ca) * cd * moonR, rr = (0.018 + cr() * 0.045) * moonR;
      ctx.fillStyle = 'rgba(114,89,52,' + (0.14 + cr() * 0.18).toFixed(2) + ')'; ctx.beginPath(); ctx.arc(cx, cy, rr, 0, 6.283); ctx.fill();
      ctx.strokeStyle = 'rgba(255,247,214,0.19)'; ctx.lineWidth = Math.max(0.4, rr * 0.18); ctx.beginPath(); ctx.arc(cx - rr * 0.18, cy - rr * 0.2, rr * 0.8, 3.2, 5.8); ctx.stroke();
    }
    var limb = ctx.createRadialGradient(moonX - moonR * 0.22, moonY - moonR * 0.2, moonR * 0.52, moonX, moonY, moonR);
    limb.addColorStop(0, 'rgba(40,28,14,0)'); limb.addColorStop(0.82, 'rgba(40,28,14,0.08)'); limb.addColorStop(1, 'rgba(34,24,13,0.4)');
    ctx.fillStyle = limb; ctx.fillRect(moonX - moonR, moonY - moonR, moonR * 2, moonR * 2);
    ctx.restore();

    // drifting thin clouds
    var crnd = mulberry32(551);
    for (var cl = 0; cl < 6; cl++) {
      var cw = W * (0.15 + crnd() * 0.25), ch = H * (0.018 + crnd() * 0.025);
      var cx = ((crnd() * (W + cw * 2) + t * (3 + crnd() * 4)) % (W + cw * 2)) - cw;
      var cy = horizon * (0.52 + crnd() * 0.33);
      var cg = ctx.createRadialGradient(cx, cy, 0, cx, cy, cw);
      cg.addColorStop(0, 'rgba(178,168,206,' + (0.07 + crnd() * 0.09).toFixed(3) + ')'); cg.addColorStop(1, 'rgba(178,168,206,0)');
      ctx.save(); ctx.translate(cx, cy); ctx.scale(1, ch / cw); ctx.fillStyle = cg; ctx.beginPath(); ctx.arc(0, 0, cw, 0, 6.283); ctx.fill(); ctx.restore();
    }

    // distant mountains, two layers
    function ridge(baseY, height, color, seed) {
      var rr = mulberry32(seed), pts = [[0, baseY]], n = 16, prev = 0.5;
      for (var j = 1; j < n; j++) {
        prev = clamp(prev + (rr() - 0.5) * 0.55, 0.12, 0.95);
        pts.push([W * j / (n - 1), baseY - prev * height * (0.65 + rr() * 0.35)]);
      }
      pts.push([W, baseY], [W, horizon + 1], [0, horizon + 1]);
      ctx.beginPath(); pts.forEach(function (p, k) { k ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]); }); ctx.closePath(); ctx.fillStyle = color; ctx.fill();
    }
    ridge(horizon, H * 0.15, '#172842', 43);
    ridge(horizon + 1, H * 0.085, '#0e192b', 77);

    // distant town across the water, mostly to the right half
    var brnd = mulberry32(1206);
    var townLeft = W * 0.26, townRight = W + 10;
    var guard = 0;
    var bx = townLeft;
    while (bx < townRight && guard++ < 45) {
      var bw = Math.max(9, W * (0.018 + brnd() * 0.038));
      var bh = H * (0.025 + brnd() * 0.095) * (1 - clamp((bx - W * 0.6) / (W * 0.5), 0, 1) * 0.3);
      ctx.fillStyle = brnd() < 0.25 ? '#0a1321' : '#0d1728';
      ctx.fillRect(bx, horizon - bh, bw, bh);
      if (brnd() < 0.22) ctx.fillRect(bx + bw * 0.45, horizon - bh - H * 0.018, Math.max(1, bw * 0.06), H * 0.018);
      // windows
      var cols2 = Math.max(1, Math.floor(bw / 9)), rows2 = Math.max(1, Math.floor(bh / 11));
      for (var wr = 0; wr < rows2; wr++) for (var wc = 0; wc < cols2; wc++) {
        if (brnd() < 0.32) {
          ctx.fillStyle = 'rgba(255,207,135,' + (0.35 + brnd() * 0.55).toFixed(2) + ')';
          ctx.fillRect(bx + 3 + wc * 9, horizon - bh + 5 + wr * 11, 3.2, 4);
        }
      }
      bx += bw + (brnd() < 0.4 ? W * 0.003 : 0) + 2;
    }
    // horizon haze
    var hz = ctx.createLinearGradient(0, horizon - H * 0.09, 0, horizon + H * 0.04);
    hz.addColorStop(0, 'rgba(231,164,137,0)'); hz.addColorStop(0.75, 'rgba(231,164,137,0.17)'); hz.addColorStop(1, 'rgba(231,164,137,0.02)');
    ctx.fillStyle = hz; ctx.fillRect(0, horizon - H * 0.09, W, H * 0.13);

    // water
    var water = ctx.createLinearGradient(0, horizon, 0, H);
    water.addColorStop(0, '#26334d'); water.addColorStop(0.25, '#13223a'); water.addColorStop(1, '#050b15');
    ctx.fillStyle = water; ctx.fillRect(0, horizon, W, H - horizon);

    // faint town reflections
    ctx.save(); ctx.beginPath(); ctx.rect(0, horizon, W, H - horizon); ctx.clip();
    ctx.globalAlpha = 0.16; ctx.fillStyle = '#0a1321';
    var refRnd = mulberry32(922);
    for (var k = 0; k < 25; k++) {
      var rx = W * (0.26 + refRnd() * 0.76), rh = H * (0.02 + refRnd() * 0.08) * 0.8, rw = 5 + refRnd() * 18;
      ctx.fillRect(rx, horizon + 3, rw, rh);
    }
    ctx.restore();

    // moon path on water
    for (var j = 0; j < 34; j++) {
      var p = j / 33;
      var wy = horizon + 4 + p * (H - horizon) * 0.92;
      var spread = moonR * (0.28 + p * 1.55);
      var wx = moonX + Math.sin(j * 1.8 + t * 0.45) * spread * 0.2;
      var ww = (moonR * 0.14 + p * moonR * 0.7) * (0.5 + 0.5 * Math.sin(j * 2.63 + t * 0.8));
      ctx.globalAlpha = (0.42 - p * 0.3) * (0.65 + 0.35 * Math.sin(j * 1.4 + t * 0.6));
      ctx.fillStyle = j % 4 === 0 ? '#ffd999' : '#fff0c7';
      ctx.beginPath(); ctx.ellipse(wx, wy, Math.max(2, ww), Math.max(0.6, p * 2.2), 0, 0, 6.283); ctx.fill();
    }
    ctx.globalAlpha = 1;

    // foreground reeds on the lower right for depth
    ctx.strokeStyle = '#040a12'; ctx.lineCap = 'round';
    for (var rd = 0; rd < 18; rd++) {
      var rxx = W * (0.87 + rd * 0.009), baseY = H + 8, rh2 = H * (0.035 + (rd % 5) * 0.014);
      var sway = Math.sin(t * 0.4 + rd) * 4;
      ctx.lineWidth = 1.8 + (rd % 3) * 0.5;
      ctx.beginPath(); ctx.moveTo(rxx, baseY); ctx.quadraticCurveTo(rxx - 6 + sway, baseY - rh2 * 0.5, rxx + sway * 1.5, baseY - rh2); ctx.stroke();
    }

    // deep bottom vignette
    var bot = ctx.createLinearGradient(0, H * 0.72, 0, H);
    bot.addColorStop(0, 'rgba(3,8,15,0)'); bot.addColorStop(1, 'rgba(3,8,15,0.72)');
    ctx.fillStyle = bot; ctx.fillRect(0, H * 0.72, W, H * 0.28);
  }

  function mountCover(canvas) {
    var reduce = prefersReduced();
    var raf = 0, ro = null, destroyed = false, start = performance.now(), last = 0;
    function draw(now) { drawCover(canvas, (now - start) / 1000); }
    if (reduce) draw(performance.now());
    else {
      draw(performance.now()); // 首帧同步画好，避免字体或截图在 rAF 前抓到空画布
      function tick(now) {
        if (destroyed) return;
        raf = requestAnimationFrame(tick);
        if (now - last < 33) return;
        last = now; draw(now);
      }
      raf = requestAnimationFrame(tick);
    }
    if (root.ResizeObserver) {
      ro = new ResizeObserver(function () { if (!destroyed) draw(performance.now()); });
      ro.observe(canvas);
    }
    return { destroy: function () { destroyed = true; if (raf) cancelAnimationFrame(raf); if (ro) ro.disconnect(); } };
  }

  function mount(el, options) {
    if (!el) return { destroy: function () {} };
    var type = el.dataset.scene;
    if (type === 'wheel' || type === 'wheelcar' || type === 'bike') return mountWheel(el);
    if (type === 'moments') return mountMoments(el);
    if (type === 'moon') return mountMoon(el, options && options.tween);
    if (type === 'moonCompare') return mountMoonCompare(el, options && options.tween);
    return { destroy: function () {} };
  }

  root.ScienceScenes = {
    wheelHTML: wheelHTML,
    carHTML: carHTML,
    bikeHTML: bikeHTML,
    bikeBackdrop: bikeBackdrop,
    photoLabHTML: photoLabHTML,
    dormHTML: dormHTML,
    momentsHTML: momentsHTML,
    analogyHTML: analogyHTML,
    frameHTML: frameHTML,
    roomsHTML: roomsHTML,
    skinHTML: skinHTML,
    sensorHTML: sensorHTML,
    moonHTML: moonHTML,
    moonSideHTML: moonSideHTML,
    moonCompareHTML: moonCompareHTML,
    fanRecapHTML: fanRecapHTML,
    droneHTML: droneHTML,
    heatSceneHTML: heatSceneHTML,
    mount: mount,
    mountCover: mountCover,
    setRoomTemp: setRoomTemp,
    setSkinTemp: setSkinTemp,
    setSensorTemps: setSensorTemps,
    roomSvg: roomSvg,
    updateMoonHud: updateMoonHud,
    formatDistance: formatDistance
  };
})(typeof window !== 'undefined' ? window : this);
