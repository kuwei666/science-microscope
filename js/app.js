/*!
 * 科学显微镜：看见真相 V0.3.2 · 大众科普版应用入口
 * 无框架、无网络请求；直接双击 index.html 即可运行。
 * 每一步只改一个变量；判断发生在实验之后、真实生活情境里。
 */
(function () {
  'use strict';

  var M = window.ScienceModel;
  var C = window.ScienceContent;
  var S = window.ScienceScenes;
  var R = window.ScienceReport;
  var P = window.SciencePoster;
  var I = window.ScienceIcons.icon;
  var KEY = 'science-microscope-see-the-truth-v0.3.2';

  var state = freshState();
  var activeScene = null;
  var activeRun = null;
  var dialogReturnFocus = null;
  var toastTimer = 0;
  var lastAnnounced = '';
  var speechActive = false;
  var speechEpoch = 0;

  function $(sel, root) { return (root || document).querySelector(sel); }
  function $$(sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); }
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c];
    });
  }
  function nowISO() { return new Date().toISOString(); }
  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }

  function freshState() {
    return {
      version: 32,
      started: false,
      route: 'cover',
      level: 0,
      step: 0,
      completed: [false, false, false],
      completedAt: [null, null, null],
      guesses: [null, null, null],
      transfers: [null, null, null],
      transferPicks: [null, null, null],
      labs: {
        wheel: {
          fps: 8, rps: 1, frame: 0,
          found: { forward: false, backward: false, still: false },
          triedFps: false, triedRps: false
        },
        fan: { boxDone: false, wetDone: false, windowDone: false },
        moon: { analogyDone: false, farDone: false, zoomDone: false }
      }
    };
  }

  function validGuess(levelIndex, value) {
    var opts = C.GUESSES[C.LEVELS[levelIndex].id].options;
    return opts.some(function (o) { return o.id === value; });
  }

  function validTransfer(levelIndex, value) {
    var opts = C.TRANSFERS[C.LEVELS[levelIndex].id].options;
    return opts.some(function (o) { return o.id === value; });
  }

  function loadState() {
    var base = freshState();
    try {
      var raw = window.localStorage.getItem(KEY);
      if (!raw) return base;
      var obj = JSON.parse(raw);
      if (!obj || obj.version !== 32) return base;
      base.started = !!obj.started;
      base.route = ['cover', 'play', 'report'].indexOf(obj.route) >= 0 ? obj.route : 'cover';
      base.level = Math.max(0, Math.min(2, Number(obj.level) || 0));
      if (!Array.isArray(obj.completed)) obj.completed = [];
      if (!Array.isArray(obj.completedAt)) obj.completedAt = [];
      for (var i = 0; i < 3; i++) {
        base.completed[i] = !!obj.completed[i];
        base.completedAt[i] = typeof obj.completedAt[i] === 'string' ? obj.completedAt[i] : null;
        base.guesses[i] = validGuess(i, obj.guesses && obj.guesses[i]) ? obj.guesses[i] : null;
        base.transfers[i] = validTransfer(i, obj.transfers && obj.transfers[i]) ? obj.transfers[i] : null;
        base.transferPicks[i] = validTransfer(i, obj.transferPicks && obj.transferPicks[i]) ? obj.transferPicks[i] : null;
      }
      var labs = obj.labs || {};
      var w = labs.wheel || {};
      if (M.WHEEL.fpsOptions.indexOf(w.fps) >= 0) base.labs.wheel.fps = w.fps;
      if (M.WHEEL.rpsOptions.indexOf(w.rps) >= 0) base.labs.wheel.rps = w.rps;
      base.labs.wheel.frame = Math.max(0, Math.min(2, Math.floor(Number(w.frame) || 0)));
      var wf = w.found || {};
      ['forward', 'backward', 'still'].forEach(function (k) { base.labs.wheel.found[k] = !!wf[k]; });
      base.labs.wheel.triedFps = !!w.triedFps;
      base.labs.wheel.triedRps = !!w.triedRps;
      var f = labs.fan || {};
      base.labs.fan.boxDone = !!f.boxDone;
      base.labs.fan.wetDone = !!f.wetDone;
      base.labs.fan.windowDone = !!f.windowDone;
      var mn = labs.moon || {};
      base.labs.moon.analogyDone = !!mn.analogyDone;
      base.labs.moon.farDone = !!mn.farDone;
      base.labs.moon.zoomDone = !!mn.zoomDone;
      if (base.route === 'play') {
        while (base.level > 0 && !base.completed[base.level - 1]) base.level -= 1;
        var steps = C.LEVELS[base.level].steps.length;
        base.step = Math.max(0, Math.min(steps - 1, Number(obj.step) || 0));
      } else {
        base.step = Math.max(0, Math.min(C.LEVELS[base.level].steps.length - 1, Number(obj.step) || 0));
      }
      return base;
    } catch (err) {
      return base;
    }
  }

  function saveState() {
    try { window.localStorage.setItem(KEY, JSON.stringify(state)); } catch (err) { /* file:// 隐私模式仍可继续玩 */ }
  }

  function allDoneBoolean() { return state.completed.every(Boolean); }
  function currentLevel() { return C.LEVELS[state.level]; }
  function currentStep() { return currentLevel().steps[state.step]; }
  function prefersReduced() {
    return !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  }

  /* -------------------------------------------------------------- *
   * Icon and visual helpers
   * -------------------------------------------------------------- */
  function btn(o) {
    o = o || {};
    var cls = 'btn btn-' + (o.variant || 'primary') + (o.className ? ' ' + o.className : '');
    return '<button type="button" class="' + cls + '" data-action="' + o.action + '"' +
      (o.id ? ' id="' + o.id + '"' : '') +
      (o.value != null ? ' data-value="' + esc(o.value) + '"' : '') +
      (o.disabled ? ' disabled' : '') +
      (o.attrs ? ' ' + o.attrs : '') + '>' +
      (o.label || '') + (o.icon ? I(o.icon, 'btn-icon') : '') + '</button>';
  }

  function variableStrip(name, change, icon) {
    return '<div class="variable-strip"><span class="var-tag">只改这一件事</span>' +
      '<span class="var-name">' + (icon ? I(icon) : '') + esc(name) + '</span>' +
      '<span class="var-change">' + esc(change) + '</span></div>';
  }

  function dirBadge(alias) {
    var icon = alias.direction === 'backward' ? 'rotate-ccw' : alias.direction === 'forward' ? 'rotate-cw' : 'circle-pause';
    return '<span class="dir-badge is-' + alias.direction + '">' + I(icon) +
      '<span>' + esc(M.wheelDirectionText(alias)) + '</span></span>';
  }

  function verdictBlock(text, label) {
    return '<div class="verdict-block"><div class="verdict-label">' + I('lightbulb') +
      '<span>' + (label || '最重要的一句结论') + '</span></div><p class="verdict-text">' + text + '</p></div>';
  }

  function takeaway(text, icon) {
    return '<p class="takeaway">' + I(icon || 'check') + '<span>' + text + '</span></p>';
  }

  function statRows(rows) {
    return '<div class="result-list">' + rows.map(function (r) {
      return '<div class="stat-row"><span class="stat-key">' + r.key + '</span>' +
        '<span class="stat-value">' + r.value + '</span>' +
        (r.side ? '<span class="stat-side">' + r.side + '</span>' : '') + '</div>';
    }).join('') + '</div>';
  }

  function resultCallout(icon, small, big) {
    return '<div class="result-callout"><span class="callout-icon">' + I(icon) + '</span>' +
      '<div><p class="callout-small">' + small + '</p><p class="callout-big">' + big + '</p></div></div>';
  }

  function guessBody(levelIndex) {
    var levelId = C.LEVELS[levelIndex].id;
    var g = C.GUESSES[levelId];
    var selected = state.guesses[levelIndex];
    var opts = g.options.map(function (o) {
      var on = selected === o.id;
      return '<button type="button" class="guess-option' + (on ? ' is-selected' : '') + '" data-action="choose-guess" data-value="' + o.id + '" aria-pressed="' + on + '">' +
        '<span class="guess-icon">' + I(o.icon) + '</span>' +
        '<span class="guess-copy"><strong>' + esc(o.label) + '</strong>' + (o.hint ? '<small>' + esc(o.hint) + '</small>' : '') + '</span>' +
        '<span class="guess-check">' + (on ? I('check') : '') + '</span>' +
        '</button>';
    }).join('');
    return '<div class="guess-block"><p class="guess-question">' + g.question + '</p>' +
      '<div class="guess-options" role="group" aria-label="两个猜想选项">' + opts + '</div></div>' +
      (selected ? '' : '<p class="selection-hint">选一个更接近你直觉的。之后可以回去改。</p>');
  }

  function guessFooter(primaryLabel) {
    var selected = !!state.guesses[state.level];
    return btn({
      action: 'guess-continue', id: 'guessContinue', label: primaryLabel,
      icon: 'arrow-right', variant: 'primary', disabled: !selected
    });
  }

  function toolsHTML() {
    return '<div class="scene-tools" role="group" aria-label="本幕工具">' +
      '<button type="button" class="tool-btn" data-action="prev-step"' + (state.step === 0 ? ' disabled' : '') + '>' + I('arrow-left') + '<span>上一幕</span></button>' +
      '<button type="button" class="tool-btn" data-action="replay-step">' + I('refresh-cw') + '<span>重播</span></button>' +
      '<button type="button" class="tool-btn" data-action="read-aloud" aria-pressed="false">' + I('volume-2') + '<span class="tool-read-label">朗读</span></button>' +
      '</div>';
  }

  function transferBody(levelIndex) {
    var levelId = C.LEVELS[levelIndex].id;
    var t = C.TRANSFERS[levelId];
    var ans = state.transfers[levelIndex];
    if (!ans) {
      var pick = state.transferPicks[levelIndex];
      var opts = t.options.map(function (o) {
        var on = pick === o.id;
        return '<button type="button" class="guess-option' + (on ? ' is-selected' : '') + '" data-action="choose-transfer" data-value="' + o.id + '" aria-pressed="' + on + '">' +
          '<span class="guess-icon">' + I(o.icon) + '</span>' +
          '<span class="guess-copy"><strong>' + esc(o.label) + '</strong>' + (o.hint ? '<small>' + esc(o.hint) + '</small>' : '') + '</span>' +
          '<span class="guess-check">' + (on ? I('check') : '') + '</span></button>';
      }).join('');
      return '<div class="guess-block"><p class="guess-question">' + esc(t.question) + '</p>' +
        '<div class="guess-options transfer-options" role="group" aria-label="独立判断选项">' + opts + '</div></div>' +
        '<p class="selection-hint">' + (pick ? '选好了。点「提交判断」看解释。' : '先自己判断：选一个，再点「提交判断」。') + '</p>';
    }
    var chosen = null;
    t.options.forEach(function (o) { if (o.id === ans) chosen = o; });
    var correct = ans === t.correct;
    var html = '<div class="transfer-feedback ' + (correct ? 'is-correct' : 'is-reflect') + '">' +
      '<span class="tf-tag">' + I(correct ? 'circle-check-big' : 'eye') + (correct ? '判断对了' : '原来如此') + '</span>' +
      '<p>你选的是：<b>' + esc(chosen ? chosen.label : '') + '</b></p></div>';
    if (levelId === 'fan') {
      html += '<div class="safety-chips" aria-label="防暑提醒">' +
        '<span class="safety-chip">' + I('droplets') + '补水</span>' +
        '<span class="safety-chip">' + I('wind') + '到阴凉、通风处</span>' +
        '<span class="safety-chip">' + I('snowflake') + '必要时开空调</span></div>';
    }
    if (t.caveat) {
      html += '<p class="micro-copy actuality-caveat">' + esc(t.caveat) + '</p>';
    }
    return html;
  }

  /* -------------------------------------------------------------- *
   * Story pages
   * -------------------------------------------------------------- */
  function getStory() {
    var lvl = currentLevel();
    var stepId = lvl.steps[state.step].id;
    if (lvl.id === 'wheel') return wheelStory(stepId);
    if (lvl.id === 'fan') return fanStory(stepId);
    return moonStory(stepId);
  }

  /* ---------------------------- wheel --------------------------- */
  function markWheelDiscovery() {
    var lab = state.labs.wheel;
    var a = M.wheelAlias(lab.rps, lab.fps, M.WHEEL.spokes);
    if (!lab.found[a.direction]) {
      lab.found[a.direction] = true;
      saveState();
    }
  }

  function discoveryRow() {
    var f = state.labs.wheel.found;
    var items = [
      { key: 'forward', label: '正着转', icon: 'rotate-cw' },
      { key: 'backward', label: '像是倒转', icon: 'rotate-ccw' },
      { key: 'still', label: '像是停住', icon: 'circle-pause' }
    ];
    return '<div class="discovery-row" role="group" aria-label="已经找到的三种看法">' + items.map(function (it) {
      return '<span class="discovery-item' + (f[it.key] ? ' is-found' : '') + '" data-found="' + it.key + '">' +
        I(f[it.key] ? 'check' : it.icon) + '<span>' + it.label + '</span></span>';
    }).join('') + '</div>';
  }

  function transferStory(levelIndex) {
    var lvl = C.LEVELS[levelIndex];
    var t = C.TRANSFERS[lvl.id];
    var ans = state.transfers[levelIndex];
    var pick = state.transferPicks[levelIndex];
    var answered = !!ans;
    var scene;
    if (lvl.id === 'wheel') {
      scene = S.droneHTML({ reveal: answered });
    } else if (lvl.id === 'fan') {
      scene = S.heatSceneHTML({ answered: answered });
    } else {
      var crop = { x: 345, y: 0, w: 510, h: 790 };
      scene = S.moonCompareHTML({
        a: { distanceM: M.MOON.farDistanceM, focalMm: M.MOON.focalBaseMm, label: '手机拍的' },
        b: { distanceM: M.MOON.farDistanceM, focalMm: M.MOON.focalTeleMm, label: '相机拍的' },
        crop: crop, kind: 'transfer', mid: answered ? '同一位置' : '同一轮月亮',
        reveal: answered,
        banner: answered ? '两张照片都可能真实。' : '大小差这么多，是假的吗？'
      });
    }
    return {
      scene: scene,
      frameClass: lvl.id === 'moon' ? 'scene-frame--tall' : '',
      title: answered ? t.title : '换一种，你来看。',
      lead: answered ? t.explanation : '先看这一处情境，再自己判断。提交后才会显示解释。',
      body: transferBody(levelIndex),
      actions: answered
        ? btn({ action: 'go-next', label: '收进证据卡', icon: 'arrow-right' }) +
          btn({ action: 'retry-transfer', label: '再选一次', icon: 'undo-2', variant: 'secondary' })
        : btn({ action: 'submit-transfer', id: 'submitTransferBtn', label: '提交判断', icon: 'check', disabled: !pick })
    };
  }

  function wheelStory(stepId) {
    var lab = state.labs.wheel;

    if (stepId === 'hook') {
      return {
        scene: S.bikeHTML({ rps: 1, fps: 8 }),
        title: '车真的倒着走了吗？',
        lead: '同学骑着车往前。手机录像里的车轮，看起来却在往后转。',
        body: '',
        actions: btn({ action: 'go-next', label: '我看到了，猜一猜', icon: 'arrow-right' })
      };
    }
    if (stepId === 'guess') {
      return {
        scene: S.bikeHTML({ rps: 1, fps: 8 }),
        title: '你猜，是怎么回事？',
        lead: '先凭直觉选，不用懂物理。',
        body: guessBody(0),
        actions: guessFooter('记下猜想，去验证')
      };
    }
    if (stepId === 'frames') {
      var n = lab.frame;
      if (n === 0) {
        return {
          scene: S.photoLabHTML(0),
          title: '把录像停下来看看。',
          lead: '手机里的车轮，为什么看着在倒转？先看这段录像。',
          body: '',
          actions: btn({ action: 'frame-next', id: 'framePauseBtn', label: '把视频暂停，拆成照片', icon: 'circle-pause' })
        };
      }
      if (n === 1) {
        return {
          scene: S.photoLabHTML(1),
          title: '原来是一张张照片。',
          lead: '手机不是一直拍，而是一张一张地拍。先看这一排。',
          body: '',
          actions: btn({ action: 'frame-next', id: 'frameSplitBtn', label: '放大相邻两张', icon: 'zoom-in' })
        };
      }
      return {
        scene: S.photoLabHTML(2),
        title: '只差一点点，就看错方向。',
        lead: '红标记真的向前转了一点；旁边的辐条却看起来往后退。',
        body: '',
        actions: btn({ action: 'go-next', id: 'framesDoneBtn', label: '拿掉红标记，回到录像', icon: 'arrow-right' })
      };
    }
    if (stepId === 'lab') {
      markWheelDiscovery();
      var f = lab.found;
      var all = f.forward && f.backward && f.still;
      var ready = all && lab.triedFps && lab.triedRps;
      var fpsText = { 5: ['拍得慢', '5 张/秒'], 8: ['有点慢', '8 张/秒'], 30: ['拍得快', '30 张/秒'] };
      var fpsButtons = M.WHEEL.fpsOptions.map(function (v) {
        var active = lab.fps === v;
        var pair = fpsText[v] || ['拍一拍', v + ' 张/秒'];
        return '<button type="button" class="dial-btn' + (active ? ' is-active' : '') + '" data-action="wheel-fps" data-value="' + v + '" aria-pressed="' + active + '" aria-label="' + pair[0] + '，每秒拍 ' + v + ' 张"><strong>' + pair[0] + '</strong><small>' + pair[1] + '</small></button>';
      }).join('');
      var rpsButtons = M.WHEEL.rpsOptions.map(function (v) {
        var active = lab.rps === v;
        return '<button type="button" class="dial-btn' + (active ? ' is-active' : '') + '" data-action="wheel-rps" data-value="' + v + '" aria-pressed="' + active + '" aria-label="' + (v < 1 ? '骑得慢，半速' : '骑得快，原速') + '"><strong>' + (v < 1 ? '骑得慢' : '骑得快') + '</strong><small>' + (v < 1 ? '半速' : '原速') + '</small></button>';
      }).join('');
      var missing = [];
      if (!f.forward) missing.push('正着转');
      if (!f.backward) missing.push('像是倒转');
      if (!f.still) missing.push('像是停住');
      if (!lab.triedFps) missing.push('试试“拍得慢 / 拍得快”');
      if (!lab.triedRps) missing.push('试试“骑得慢 / 骑得快”');
      var guide = ready
        ? takeaway('三种看法都找到了，两排按钮也都试过了。', 'check')
        : '<p class="guide-note">' + I('hand') + '<span>还差：' + missing.join('、') + '。换另一排按钮试试。</span></p>';
      var body = discoveryRow() +
        '<div class="dial-block"><p class="dial-label">' + I('camera') + '拍照快慢</p><div class="dial-row dial-row--three">' + fpsButtons + '</div></div>' +
        '<div class="dial-block"><p class="dial-label">' + I('gauge') + '车轮转得快慢</p><div class="dial-row">' + rpsButtons + '</div></div>' +
        guide + '<p class="micro-copy">先玩拍照快慢，再玩车轮快慢。每次只改一个，看“手机录像”。</p>';
      return {
        scene: S.wheelHTML({ rps: lab.rps, fps: lab.fps }),
        title: '找齐三种看法。',
        lead: '先改“拍得慢 / 拍得快”，再改“骑得慢 / 骑得快”。',
        body: body,
        actions: ready ? btn({ action: 'go-next', label: '三种都找到了，为什么？', icon: 'arrow-right' }) : ''
      };
    }
    if (stepId === 'explain') {
      return {
        scene: S.wheelHTML({ rps: 1, fps: 8 }),
        title: '为什么会看错方向？',
        lead: '视频不是连续的，是一张张照片连起来的。照片拍得不够密，就容易看错方向。',
        body: verdictBlock(C.CONCLUSIONS.wheel),
        actions: btn({ action: 'go-next', label: '轮到你判断', icon: 'arrow-right' })
      };
    }
    if (stepId === 'transfer') return transferStory(0);
    return {};
  }

  /* ----------------------------- fan ---------------------------- */
  function roomSpec(side, name, note, temp, fanOn, windowOpen, target, isBox) {
    return { side: side, name: name, note: note, tempC: temp, fanOn: fanOn, windowOpen: windowOpen, target: !!target, box: !!isBox };
  }

  function energyFlowHTML() {
    return '<div class="energy-flow" role="img" aria-label="电能变成空气流动，最后变成热，留在箱里">' +
      '<span class="ef-node">' + I('zap') + '电能</span><span class="ef-arrow">→</span>' +
      '<span class="ef-node">' + I('wind') + '空气流动</span><span class="ef-arrow">→</span>' +
      '<span class="ef-node">' + I('thermometer-sun') + '热量</span>' +
      '<span class="ef-stay">留在箱里</span></div>';
  }

  function fanStory(stepId) {
    var t0 = M.idealBoxTemperature({ fanOn: false });
    var on = M.idealBoxTemperature({ fanOn: true });
    var lab = state.labs.fan;

    if (stepId === 'hook') {
      return {
        scene: S.dormHTML(),
        title: '人凉快了，房间也凉快了吗？',
        lead: '夏夜宿舍，风扇对着人吹。人还在出汗。',
        body: '',
        actions: btn({ action: 'go-next', label: '我猜猜', icon: 'arrow-right' })
      };
    }
    if (stepId === 'guess') {
      return {
        scene: S.dormHTML(),
        title: '你猜，房间会变凉吗？',
        lead: '先凭直觉选，不用算。',
        body: guessBody(1),
        actions: guessFooter('记下猜想，去验证')
      };
    }
    if (stepId === 'labWet') {
      var wd = !!lab.wetDone;
      var sensorNow = M.sensorTemperatures();
      var air = sensorNow.airC;
      var body = '';
      if (wd) {
        body = statRows([
          { key: '干布', value: sensorNow.dryC.toFixed(1) + '°C' },
          { key: '湿布', value: sensorNow.wetC.toFixed(1) + '°C', side: '↓ ' + (sensorNow.dryC - sensorNow.wetC).toFixed(1) + '°C' }
        ]) + resultCallout('droplets', '一样的风，一样的空气', '湿布降了 ' + (sensorNow.dryC - sensorNow.wetC).toFixed(1) + '°C') +
          '<p class="micro-copy">水慢慢变少，热也跟着水走了。</p>';
      }
      return {
        scene: S.sensorHTML({ airC: air, dryC: sensorNow.dryC, wetC: wd ? sensorNow.wetC : air, rhPercent: sensorNow.rhPercent, windOn: wd }),
        title: wd ? '湿布凉了，空气没凉。' : '干布、湿布，一起吹风。',
        lead: wd ? '水蒸发时带走了热。人出汗时，也会这样散热。' : '两块一样的布，一块干、一块湿。点一下，看看温度怎么变。',
        body: body,
        actions: wd
          ? btn({ action: 'go-next', label: '看看密封箱', icon: 'arrow-right' })
          : btn({ action: 'run-wet', id: 'wetRunBtn', label: '一起吹风', icon: 'wind' })
      };
    }
    if (stepId === 'labBox') {
      var bd = !!lab.boxDone;
      var rightT = bd ? on : t0;
      var body = '';
      if (bd) {
        body = statRows([
          { key: '不开风扇', value: t0.toFixed(1) + '°C' },
          { key: '开着风扇', value: on.toFixed(1) + '°C' }
        ]) +
          resultCallout('thermometer-sun', '密封箱 · 只开风扇', '反而升温 ' + (on - t0).toFixed(1) + '°C') +
          energyFlowHTML() +
          '<p class="micro-copy">箱里没有窗，热留在里面。</p>';
      } else {
        body = variableStrip('右边的风扇', '关 → 开', 'fan');
      }
      return {
        scene: S.roomsHTML({
          left: roomSpec('left', '左边', '隔热密封箱 · 风扇关着', t0, false, false, false, true),
          right: roomSpec('right', '右边', bd ? '隔热密封箱 · 风扇开着' : '隔热密封箱 · 风扇关着', rightT, bd, false, !bd, true),
          bridge: bd ? '只差风扇' : '只开右边'
        }),
        title: bd ? '开了风扇，箱里更热了。' : '密封箱里，只开风扇。',
        lead: bd ? '隔热密封箱（模拟）里，电变成风，最后都变成热，留在箱里。' : '这是隔热密封箱（模拟）：箱壁隔热，没有窗。点一下，等 20 分钟。',
        body: body,
        actions: bd
          ? btn({ action: 'go-next', label: '所以，人为什么凉快？', icon: 'arrow-right' })
          : btn({ action: 'run-box', id: 'boxRunBtn', label: '打开右边风扇', icon: 'fan' })
      };
    }
    if (stepId === 'explain') {
      return {
        scene: S.fanRecapHTML(),
        title: '凉快，不等于房间降温。',
        lead: '水蒸发让人凉快，电却让密封箱更热。',
        body: verdictBlock(C.CONCLUSIONS.fan),
        actions: btn({ action: 'go-transfer', id: 'fanExplainNext', label: '轮到你判断', icon: 'arrow-right' }) +
          btn({ action: 'open-window-deep', id: 'windowDeepBtn', label: '把窗户打开会怎样？', icon: 'wind', variant: 'secondary' })
      };
    }
    if (stepId === 'labWindow') {
      var windDone = !!lab.windowDone;
      var outdoor = M.FAN.openOutdoorC;
      var ach = M.FAN.windowAchPerHour;
      var closed = M.roomTemperature({ initialC: on, achPerHour: 0 });
      var open = M.roomTemperature({ initialC: on, achPerHour: ach });
      var after = windDone;
      var body = '';
      if (after) {
        body = statRows([
          { key: '继续关窗', value: closed.toFixed(1) + '°C' },
          { key: '打开窗', value: open.toFixed(1) + '°C', side: '↓ ' + (closed - open).toFixed(1) + '°C' }
        ]) +
          resultCallout('wind', '同样再等 20 分钟，只差一扇窗', '低 ' + (closed - open).toFixed(1) + '°C') +
          '<p class="micro-copy">外面更凉、空气能进出，两个条件一起满足才会降温。外面更热时，开窗反而会升温。</p>';
      } else {
        body = variableStrip('右边的窗', '关 → 开', 'wind');
      }
      return {
        scene: S.roomsHTML({
          left: roomSpec('left', '左边', '风扇开着 · ' + (after ? '继续关窗' : '关着窗'), after ? closed : on, true, false, false),
          right: roomSpec('right', after ? '打开窗' : '右边', after ? '窗开着 · 空气流动' : '风扇开着 · 关着窗', after ? open : on, true, after, !after),
          bridge: after ? '只差一扇窗' : '同条件开始'
        }),
        title: after ? '外面更凉，开窗才降温。' : '把窗户打开会怎样？',
        lead: after
          ? '一直关窗 ' + closed.toFixed(1) + '°C；打开窗 ' + open.toFixed(1) + '°C。'
          : '两间房都开着风扇，外面比屋里凉。只打开右边的窗。',
        body: body,
        actions: after
          ? btn({ action: 'go-next', label: '继续：轮到你判断', icon: 'arrow-right' })
          : btn({ action: 'run-window', id: 'windowRunBtn', label: '打开右边窗户', icon: 'wind' })
      };
    }
    if (stepId === 'transfer') return transferStory(1);
    return {};
  }

  /* ----------------------------- moon --------------------------- */
  function moonStory(stepId) {
    var lab = state.labs.moon;
    var d0 = M.MOON.farDistanceM;
    var baseF = M.MOON.focalBaseMm;
    var teleF = M.MOON.focalTeleMm;
    var near = M.MOON.nearDistanceM;

    if (stepId === 'hook') {
      return {
        scene: S.momentsHTML(),
        title: '同一座楼，月亮一大一小？',
        lead: '两张都是模拟的朋友圈照片。先看，再猜是不是 P 的。',
        body: '',
        actions: btn({ action: 'go-next', label: '我猜猜', icon: 'arrow-right' })
      };
    }
    if (stepId === 'guess') {
      return {
        scene: S.momentsHTML(),
        title: '你猜，差别在哪？',
        lead: '先凭直觉选，不用急着下结论。',
        body: guessBody(2),
        actions: guessFooter('记下猜想，去验证')
      };
    }
    if (stepId === 'analogy') {
      var ad = !!lab.analogyDone;
      return {
        scene: S.analogyHTML(ad),
        title: ad ? '退后两步，谁变小了？' : '先看近处的路牌。',
        lead: ad ? '近处路牌小了一大截，远处楼房几乎没变。' : '同一双眼，往后退两步，看到的大小会怎么变？',
        body: '',
        actions: ad
          ? btn({ action: 'go-next', label: '换成相机看月亮', icon: 'arrow-right' })
          : btn({ action: 'run-analogy', id: 'analogyBtn', label: '退后两步', icon: 'move-horizontal' })
      };
    }
    if (stepId === 'side') {
      return {
        scene: S.moonSideHTML(),
        title: '换成相机，再看一次。',
        lead: '楼离相机近，月亮离相机极远。这是示意，不按比例。',
        body: '',
        actions: btn({ action: 'go-next', label: '让相机后退', icon: 'arrow-right' })
      };
    }
    if (stepId === 'labMove') {
      if (!lab.farDone) {
        return {
          scene: S.moonHTML({ distanceM: near, focalMm: baseF }),
          title: '人不动，往后退。',
          lead: '只让相机往后退一段。楼和月亮，谁会变小？',
          body: variableStrip('相机的位置', '近 → 远', 'move-horizontal'),
          actions: btn({ action: 'run-moon-move', id: 'moveBtn', label: '人往后退', icon: 'move-horizontal' })
        };
      }
      return {
        scene: S.moonCompareHTML({
          a: { distanceM: near, focalMm: baseF, label: '退后前' },
          b: { distanceM: d0, focalMm: baseF, label: '退后后' },
          crop: { x: 360, y: 230, w: 480, h: 370 },
          kind: 'move', mid: '一样大看', banner: '楼小了，月亮几乎没变。'
        }),
        title: '楼小了，月亮几乎没变。',
        lead: '看虚线圈：月亮一样大；看楼高线：楼明显变矮了。',
        body: takeaway('只改变远近，楼和月亮的相对大小就变了。', 'check'),
        actions: btn({ action: 'go-next', label: '接着：放大镜头', icon: 'arrow-right' })
      };
    }
    if (stepId === 'labZoom') {
      if (!lab.zoomDone) {
        return {
          scene: S.moonHTML({ distanceM: d0, focalMm: baseF }),
          title: '人不动，只把镜头放大。',
          lead: '点一下，看看月亮和楼会怎么变。',
          body: variableStrip('镜头', '普通 → 放大', 'zoom-in'),
          actions: btn({ action: 'run-moon-zoom', id: 'zoomBtn', label: '放大镜头', icon: 'zoom-in' })
        };
      }
      return {
        scene: S.moonCompareHTML({
          a: { distanceM: d0, focalMm: baseF, label: '放大前' },
          b: { distanceM: d0, focalMm: teleF, label: '放大后' },
          crop: { x: 345, y: 0, w: 510, h: 790 },
          kind: 'zoom', mid: '位置不动', banner: '月亮和楼一起变大，比例没变。'
        }),
        frameClass: 'scene-frame--tall',
        title: '一起变大，比例没变。',
        lead: '两张图还是同样的大小比例：月亮和楼一起变大，谁也没有单独变大。',
        body: takeaway('只把镜头放大，不会只放大月亮。', 'check'),
        actions: btn({ action: 'go-next', label: '我看到了，为什么？', icon: 'arrow-right' })
      };
    }
    if (stepId === 'explain') {
      return {
        scene: S.moonHTML({ distanceM: d0, focalMm: teleF, clean: true, portrait: true }),
        frameClass: 'scene-frame--portrait',
        title: '大月亮，是怎么来的？',
        lead: '人往后退，楼显得小；再放大镜头，画面里的东西一起变大。月亮大，不能单独证明照片真假。',
        body: verdictBlock(C.CONCLUSIONS.moon),
        actions: btn({ action: 'go-next', label: '轮到你判断', icon: 'arrow-right' })
      };
    }
    if (stepId === 'transfer') return transferStory(2);
    return {};
  }

  function storyPageHTML(story) {
    var lvl = currentLevel();
    var total = lvl.steps.length;
    var percent = Math.round((state.step + 1) / total * 100);
    var frameClass = story.frameClass ? ' ' + story.frameClass : '';
    return '<div class="play-page">' +
      '<div class="play-layout">' +
      '<div class="visual-column"><div class="scene-frame scene-frame--' + lvl.id + frameClass + '" id="sceneRoot">' + story.scene + '</div></div>' +
      '<section class="paper-panel story-panel" aria-labelledby="screenTitle">' +
      '<div class="story-head"><p class="station-tag">' + I(lvl.icon) + '<span>第 ' + lvl.order + ' 站 · ' + esc(lvl.name) + '</span></p>' +
      '<div class="story-progress" role="progressbar" aria-label="本关进度" aria-valuemin="1" aria-valuemax="' + total + '" aria-valuenow="' + (state.step + 1) + '"><i style="width:' + percent + '%"></i></div></div>' +
      '<div class="story-main"><h1 class="screen-title" id="screenTitle" tabindex="-1">' + story.title + '</h1>' +
      '<p class="lead">' + story.lead + '</p>' + story.body + '</div>' +
      (story.actions ? '<div class="story-actions">' + story.actions + '</div>' : '') +
      toolsHTML() +
      '<p class="sim-footnote">模型模拟 · 非实测</p>' +
      '</section></div></div>';
  }

  /* -------------------------------------------------------------- *
   * Evidence card page
   * -------------------------------------------------------------- */
  function markEvidenceCompleted() {
    var idx = state.level;
    if (currentStep().kind !== 'evidence') return;
    if (!state.completed[idx]) state.completed[idx] = true;
    if (!state.completedAt[idx]) state.completedAt[idx] = nowISO();
    saveState();
  }

  function evidenceConclusionHTML(id) {
    return esc(C.CONCLUSIONS[id]);
  }

  function evidencePageHTML() {
    var e = R.evidenceFor(state, state.level);
    var isLast = state.level === C.LEVELS.length - 1;
    var nextText = isLast ? '查看完整真相档案' : '下一站：' + C.LEVELS[state.level + 1].name;
    return '<div class="evidence-page theme-' + e.id + '">' +
      '<div class="evidence-wrap">' +
      '<header class="evidence-intro"><p class="eyebrow">' + I('bookmark') + '<span>证据卡 · 第 ' + e.order + ' 站</span></p>' +
      '<h1 class="screen-title" id="screenTitle" tabindex="-1">把发现，留下来。</h1>' +
      '<p class="lead">你的猜想，加上亲手看到的结果，就是一份证据。</p></header>' +
      '<article class="evidence-card evidence-' + e.id + '" aria-labelledby="evTitle">' +
      '<div class="evidence-band"><div class="ev-mark">' + I(e.icon) + '</div>' +
      '<div class="ev-title-block"><p>第 ' + e.order + ' 站</p><h2 id="evTitle">' + esc(e.name) + '</h2></div>' +
      '<span class="ev-stamp">' + I('circle-check-big') + '已验证</span></div>' +
      '<div class="ev-row"><span class="ev-label">' + I('circle-help') + '<span>我原来的猜想</span></span>' +
      '<p class="ev-guess">' + esc(e.guessLabel || '还没有记录') + '</p></div>' +
      '<div class="ev-row"><span class="ev-label">' + I('eye') + '<span>我亲手观察到的现象</span></span>' +
      '<div class="ev-observed">' + e.observed.map(function (line) { return '<p>' + line + '</p>'; }).join('') + '</div></div>' +
      '<div class="ev-conclusion"><span class="ev-label">' + I('lightbulb') + '<span>最终科学结论</span></span>' +
      '<p>' + evidenceConclusionHTML(e.id) + '</p></div>' +
      '<footer class="ev-foot"><span>证据编号 SM-0' + e.order + '</span><span>采集于 ' + (e.completedDate || R.formatDate(nowISO())) + '</span><span>科学显微镜 · V0.3.2</span></footer>' +
      '</article>' +
      '<div class="evidence-actions">' +
      btn({ action: 'open-science', label: '想知道为什么？', icon: 'flask-conical', variant: 'secondary' }) +
      btn({ action: 'next-level', id: 'nextLevelBtn', label: nextText, icon: 'arrow-right' }) +
      '</div>' + toolsHTML() +
      '<p class="evidence-footnote">模型模拟 · 非实测</p>' +
      '</div></div>';
  }

  /* -------------------------------------------------------------- *
   * Report page
   * -------------------------------------------------------------- */
  function reportCardHTML(e) {
    return '<article class="report-card report-' + e.id + (e.completed ? '' : ' is-missing') + '">' +
      '<div class="rc-head"><span class="rc-icon">' + I(e.icon) + '</span><div><p>第 ' + e.order + ' 站</p><h2>' + esc(e.name) + '</h2></div>' +
      (e.completed ? '<span class="rc-done">' + I('circle-check-big') + '已验证</span>' : '<span class="rc-done">未完成</span>') + '</div>' +
      (e.completed ?
        '<dl class="rc-rows"><div><dt>原来的猜想</dt><dd>' + esc(e.guessLabel || '') + '</dd></div>' +
        '<div><dt>亲手观察</dt><dd>' + e.observed.join(' ') + '</dd></div>' +
        '<div class="rc-conclusion"><dt>科学结论</dt><dd>' + esc(e.conclusion) + '</dd></div></dl>' :
        '<p class="rc-missing">完成这一站后，证据会出现在这里。</p>') +
      (e.completed && e.completedDate ? '<p class="rc-date">采集于 ' + e.completedDate + '</p>' : '') +
      '</article>';
  }

  function takeawaysHTML() {
    return '<section class="takeaways" aria-labelledby="takeawayTitle">' +
      '<p class="eyebrow">' + I('lightbulb') + '<span>带走三句话</span></p>' +
      '<h2 id="takeawayTitle">一次被看见的错觉，<br>三句以后也用得上的话。</h2>' +
      '<ol class="takeaway-list">' + C.TAKEAWAYS.map(function (line, i) {
        return '<li><span class="tk-num">0' + (i + 1) + '</span><p>' + esc(line) + '</p></li>';
      }).join('') + '</ol></section>';
  }

  function posterCTAHTML() {
    return '<section class="poster-cta" aria-labelledby="posterCtaTitle">' +
      '<div class="poster-cta-copy"><p class="eyebrow">' + I('image') + '<span>我的真相手记</span></p>' +
      '<h2 id="posterCtaTitle">把我的真相带走。</h2>' +
      '<p>一张 1080 px 宽的竖版海报：三关图形、你的原猜想与新情境判断、科学结论，还有三句科学思维提示。姓名可不填，全程在本机生成。</p></div>' +
      '<div class="poster-cta-actions">' + btn({ action: 'open-poster', id: 'posterBtn', label: '保存我的真相海报', icon: 'image', className: 'poster-main-btn' }) +
      '<span class="poster-cta-note">' + I('lock') + '离线生成 · 不上传个人数据</span></div></section>';
  }

  function reportPageHTML() {
    var evs = R.allEvidence(state);
    var count = evs.filter(function (e) { return e.completed; }).length;
    var today = R.formatDate(nowISO());
    var cards = evs.map(reportCardHTML).join('');
    return '<div class="report-page">' +
      '<div class="report-wrap">' +
      '<header class="report-hero"><p class="eyebrow">' + I('aperture') + '<span>我的真相档案</span></p>' +
      '<h1 class="screen-title" id="screenTitle" tabindex="-1">三份证据，<br>三种看见真相的方法。</h1>' +
      '<p class="lead">这份报告没有替你记住标准答案。它记得你亲手改过的变量、看到的对比，和模型算出的结果。</p>' +
      '<div class="report-meta"><span>' + I('circle-check-big') + '完成 ' + count + ' / 3 站</span><span>' + I('bookmark') + '生成于 ' + today + '</span><span>' + I('download') + '可离线打开</span></div>' +
      '</header>' +
      '<section class="report-cards" aria-label="三关证据汇总">' + cards + '</section>' +
      (count < 3 ? '<div class="report-cta-row"><p>还有 ' + (3 - count) + ' 站等待验证。</p>' + btn({ action: 'resume-explore', label: '继续探索', icon: 'arrow-right' }) + '</div>' : '') +
      takeawaysHTML() +
      (count === 3 ? posterCTAHTML() : '') +
      '<section class="report-export"><div class="export-copy"><p class="eyebrow">' + I('download') + '<span>带走你的证据</span></p>' +
      '<h2>把证据装进口袋。</h2><p>导出的报告可以离线打开，也可以直接打印或存成 PDF。它只使用本文件，不会上传任何数据。</p></div>' +
      '<div class="export-actions">' +
      btn({ action: 'export-html', id: 'exportReportBtn', label: '导出证据报告', icon: 'download' }) +
      btn({ action: 'print-report', label: '打印 / 存为 PDF', icon: 'printer', variant: 'secondary' }) +
      btn({ action: 'export-json', label: '下载数据 JSON', icon: '', variant: 'quiet' }) +
      '</div></section>' +
      '<footer class="report-foot"><p>《科学显微镜：看见真相》V0.3.2 大众科普版 · 互动科普作品</p>' +
      '<p class="report-authors">共同作者：魏少恒、张涵</p>' +
      '<p>这是用于理解机制的理想化模型，不是工程仿真或实测。各关的“想知道为什么？”里有详细假设与参数、来源和授权说明。</p>' +
      '<div class="report-foot-actions">' + btn({ action: 'go-cover', label: '回到封面', icon: 'arrow-left', variant: 'quiet' }) +
      btn({ action: 'open-about', label: '资料与制作说明', icon: 'info', variant: 'quiet' }) +
      btn({ action: 'open-restart', label: '重新开始', icon: 'refresh-cw', variant: 'quiet' }) + '</div></footer>' +
      '</div></div>';
  }

  /* -------------------------------------------------------------- *
   * Cover
   * -------------------------------------------------------------- */
  function coverHTML() {
    var hasProgress = state.started;
    var label = !hasProgress ? '开始探索' : allDoneBoolean() ? '查看真相档案' : '继续探索';
    var note = !hasProgress ? '3 个互动实验 · 约 6 分钟 · 自动保存进度' : '你的进度还在 · 自动保存';
    return '<div class="cover" id="cover">' +
      '<canvas class="cover-canvas" id="coverCanvas" aria-hidden="true"></canvas>' +
      '<div class="cover-grain" aria-hidden="true"></div>' +
      '<div class="cover-scrim" aria-hidden="true"></div>' +
      '<div class="cover-top"><div class="cover-brand"><span class="brand-mark">' + brandMark() + '</span><span>科学显微镜</span></div>' +
      '<span class="cover-tag">互动科普 · 3 个实验</span></div>' +
      '<div class="cover-copy">' +
      '<p class="cover-kicker">看见真相</p>' +
      '<h1 tabindex="-1"><span>眼见，</span><em>未必为实。</em></h1>' +
      '<p class="cover-lead">三个小实验，拆穿三场日常错觉。</p>' +
      '<div class="cover-cta">' + btn({ action: 'start', id: 'startBtn', label: label, icon: 'arrow-right', className: 'btn-hero' }) + '</div>' +
      '<p class="cover-note">' + note + '</p>' +
      (hasProgress ? '<button type="button" class="text-btn cover-restart" data-action="open-restart">重新开始</button>' : '') +
      '<p class="cover-authors">共同作者：魏少恒、张涵</p>' +
      '</div>' +
      '<div class="cover-foot"><span>往下看，不如动手试一试。</span><span>无需登录 · 可离线游玩</span></div>' +
      '</div>';
  }

  function brandMark() {
    return '<svg class="brand-svg" viewBox="0 0 32 32" aria-hidden="true"><circle cx="16" cy="16" r="12" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="16" cy="16" r="5" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="18.6" cy="13.4" r="1.6" fill="currentColor"/><path d="M26 26l4 4" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/></svg>';
  }

  /* -------------------------------------------------------------- *
   * Header rendering
   * -------------------------------------------------------------- */
  function railHTML() {
    var parts = [];
    C.LEVELS.forEach(function (lvl, i) {
      var done = state.completed[i];
      var active = state.route !== 'cover' && state.route !== 'report' && state.level === i;
      var label = '第 ' + lvl.order + ' 站 ' + lvl.name + (done ? '，已完成' : active ? '，正在探索' : '');
      parts.push('<button type="button" class="rail-step' + (done ? ' is-done' : '') + (active ? ' is-active' : '') + '" data-action="open-map" aria-label="' + label + '">' +
        '<span class="rail-dot">' + (done ? I('check') : I(lvl.icon)) + '</span><span class="rail-label">' + esc(lvl.name) + '</span></button>');
      if (i < 2) parts.push('<span class="rail-line' + (done ? ' is-done' : '') + '" aria-hidden="true"></span>');
    });
    return parts.join('');
  }

  function renderHeader() {
    var header = $('#siteHeader');
    if (!header) return;
    header.innerHTML =
      '<button type="button" class="brand-btn" data-action="open-map" aria-label="打开探索地图"><span class="brand-mark">' + brandMark() + '</span><span class="brand-name">科学显微镜</span></button>' +
      '<div class="station-rail" id="stationRail" aria-label="探索进度">' + railHTML() + '</div>' +
      '<nav class="top-actions" aria-label="工具">' +
      '<button type="button" class="top-btn" id="scienceBtn" data-action="open-science" aria-label="想知道为什么？查看当前关卡的原理和来源">' + I('flask-conical') + '<span>想知道为什么？</span></button>' +
      '<button type="button" class="top-btn" id="reportBtn" data-action="open-report" aria-label="打开证据册">' + I('book-open') + '<span>证据册</span></button>' +
      '<button type="button" class="top-btn" id="mapBtn" data-action="open-map" aria-label="打开探索地图">' + I('map') + '<span>旅程</span></button>' +
      '</nav>';
  }

  /* -------------------------------------------------------------- *
   * Read aloud (browser speech; no network dependency)
   * -------------------------------------------------------------- */
  function speechSupported() {
    return !!(window.speechSynthesis && typeof window.SpeechSynthesisUtterance === 'function');
  }

  // 每个屏幕按视觉顺序读一遍；同一句完整文本即使同时出现在标题、
  // 正文或交互提示中，也只进入这次朗读队列一次。保留小数点和数字。
  function narrationOnce(parts) {
    var seen = Object.create(null);
    var out = [];
    parts.filter(Boolean).forEach(function (part) {
      var lines = String(part).split(/\r?\n+/);
      lines.forEach(function (line) {
        var sentences = line.match(/[^。！？!?；;]+[。！？!?；;]*/g) || [];
        sentences.forEach(function (sentence) {
          var text = sentence.replace(/\s+/g, ' ').trim();
          var key = text.replace(/[\s。！？!?；;，,、：:“”"'‘’]/g, '');
          if (!key || seen[key]) return;
          seen[key] = true;
          out.push(/[。！？!?；;]$/.test(text) ? text : text + '。');
        });
      });
    });
    return out.join(' ');
  }

  function currentNarration() {
    if (state.route === 'report') {
      var rp = [];
      var rt = document.querySelector('#screenTitle');
      if (rt) rp.push(rt.innerText || rt.textContent);
      var rl = document.querySelector('.report-hero .lead');
      if (rl) rp.push(rl.textContent);
      return narrationOnce(rp.concat(C.TAKEAWAYS));
    }
    if (state.route !== 'play') return '科学显微镜，看见真相。点击开始探索。';
    if (currentStep().kind === 'evidence') {
      var card = document.querySelector('.evidence-card');
      var evt = document.querySelector('#screenTitle');
      var evLead = document.querySelector('.evidence-intro .lead');
      return narrationOnce([evt && evt.textContent, evLead && evLead.textContent, card && card.innerText]);
    }
    // .story-main 已经包含 h1#screenTitle，不能额外拼接一次标题。
    var main = document.querySelector('.story-main');
    var title = document.querySelector('#screenTitle');
    return narrationOnce([main ? main.innerText : title && title.textContent]);
  }

  function updateReadButtons() {
    $$('[data-action="read-aloud"]').forEach(function (b) {
      var label = speechActive ? '停止' : '朗读';
      b.setAttribute('aria-pressed', speechActive ? 'true' : 'false');
      b.setAttribute('aria-label', speechActive ? '停止中文朗读' : '用中文朗读本幕');
      b.innerHTML = I(speechActive ? 'volume-x' : 'volume-2') + '<span class="tool-read-label">' + label + '</span>';
    });
  }

  function stopSpeech() {
    if (!speechActive) return;
    speechEpoch++;
    speechActive = false;
    try { window.speechSynthesis.cancel(); } catch (err) {}
    updateReadButtons();
  }

  function readAloud() {
    if (!speechSupported()) {
      toast('这个浏览器没有中文朗读；图文仍然可以阅读。');
      return;
    }
    if (speechActive) { stopSpeech(); return; }
    var text = currentNarration();
    if (!text) { toast('这一屏还没有可读的文字。'); return; }
    var epoch = ++speechEpoch;
    try {
      window.speechSynthesis.cancel();
      var u = new window.SpeechSynthesisUtterance(text);
      u.lang = 'zh-CN';
      u.rate = 0.95;
      u.pitch = 1;
      var voices = window.speechSynthesis.getVoices ? window.speechSynthesis.getVoices() : [];
      for (var i = 0; i < voices.length; i++) {
        if (/^zh/i.test(voices[i].lang || '')) { u.voice = voices[i]; break; }
      }
      var finish = function () {
        // 已停止或来自上一幕的旧回调，不允许影响新一轮朗读。
        if (epoch !== speechEpoch) return;
        speechActive = false;
        updateReadButtons();
      };
      u.onend = finish;
      u.onerror = finish;
      speechActive = true;
      updateReadButtons();
      window.speechSynthesis.speak(u);
    } catch (err) {
      speechActive = false;
      updateReadButtons();
      toast('这个环境的朗读不可用；图文仍然可以阅读。');
    }
  }

  /* -------------------------------------------------------------- *
   * Render
   * -------------------------------------------------------------- */
  function destroyScene() {
    if (activeScene && typeof activeScene.destroy === 'function') activeScene.destroy();
    activeScene = null;
  }

  function cancelActiveRun() {
    if (activeRun && typeof activeRun.cancel === 'function') activeRun.cancel();
    activeRun = null;
  }

  function render(opts) {
    opts = opts || {};
    cancelActiveRun();
    stopSpeech();
    destroyScene();
    if (state.route === 'play') markEvidenceCompleted();
    document.body.dataset.view = state.route;
    document.body.dataset.level = state.route === 'play' ? currentLevel().id : state.route === 'report' ? 'report' : 'cover';
    document.body.dataset.step = state.route === 'play' ? currentLevel().id + ':' + currentStep().id : state.route;
    renderHeader();
    var app = $('#app');
    if (state.route === 'cover') {
      app.innerHTML = coverHTML();
      activeScene = S.mountCover($('#coverCanvas'));
      document.title = '科学显微镜：看见真相 · 互动科普';
    } else if (state.route === 'report') {
      app.innerHTML = reportPageHTML();
      document.title = '我的真相档案 · 科学显微镜';
    } else if (currentStep().kind === 'evidence') {
      app.innerHTML = evidencePageHTML();
      document.title = '证据卡 · ' + currentLevel().name + ' · 科学显微镜';
    } else {
      var story = getStory();
      app.innerHTML = storyPageHTML(story);
      var sceneEl = $('#sceneRoot [data-scene]');
      activeScene = S.mount(sceneEl, { tween: opts.tween || null });
      if (opts.tween && !prefersReduced()) {
        var tweenBtn = document.querySelector('.story-actions [data-action="go-next"]');
        if (tweenBtn) {
          tweenBtn.disabled = true;
          window.setTimeout(function () { if (tweenBtn.isConnected) tweenBtn.disabled = false; }, (opts.tween.duration || 1200) + 60);
        }
      }
      document.title = currentLevel().name + ' · 科学显微镜';
    }
    if (opts.animate) {
      var pageEl = app.firstElementChild;
      if (pageEl) pageEl.classList.add('is-entering');
    }
    if (opts.scroll) window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
    window.requestAnimationFrame(function () {
      var f = opts.focus ? document.querySelector(opts.focus) : null;
      if (!f && opts.animate) f = document.querySelector('#screenTitle') || document.querySelector('.cover h1');
      if (f) { try { f.focus({ preventScroll: true }); } catch (err) { try { f.focus(); } catch (err2) {} } }
    });
    if (state.route !== 'cover') announce((document.getElementById('screenTitle') || {}).textContent || document.title);
  }

  function announce(text) {
    var el = $('#srStatus');
    if (el && text && text !== lastAnnounced) {
      lastAnnounced = text;
      el.textContent = text;
    }
  }

  /* -------------------------------------------------------------- *
   * Step transitions and lab helpers
   * -------------------------------------------------------------- */
  function goStep(index, opts) {
    var lvl = currentLevel();
    if (!lvl || index < 0 || index >= lvl.steps.length) return;
    state.step = index;
    state.started = true;
    if (lvl.steps[index].kind === 'evidence') markEvidenceCompleted();
    saveState();
    render(Object.assign({ scroll: true, animate: true }, opts || {}));
  }

  function nextStep() { goStep(state.step + 1); }

  function prevStep() {
    if (state.step <= 0) return;
    if (currentLevel().id === 'fan' && currentStep().id === 'transfer' && !state.labs.fan.windowDone) {
      var ei = currentLevel().steps.map(function (s) { return s.id; }).indexOf('explain');
      if (ei >= 0) { goStep(ei); return; }
    }
    goStep(state.step - 1);
  }

  function startJourney() {
    if (!state.started) {
      state.started = true;
      state.route = 'play';
      state.level = 0;
      state.step = 0;
    } else if (allDoneBoolean()) {
      state.route = 'report';
    } else {
      state.route = 'play';
    }
    saveState();
    render({ scroll: true, animate: true });
  }

  function chooseGuess(value) {
    if (!validGuess(state.level, value)) return;
    state.guesses[state.level] = value;
    saveState();
    render({ focus: '#guessContinue' });
  }

  function chooseTransfer(value) {
    if (!validTransfer(state.level, value)) return;
    state.transferPicks[state.level] = value;
    saveState();
    render({ focus: '[data-action="choose-transfer"][data-value="' + value + '"]' });
  }

  function submitTransfer() {
    var pick = state.transferPicks[state.level];
    if (!validTransfer(state.level, pick)) return;
    state.transfers[state.level] = pick;
    saveState();
    render({ animate: true, focus: '[data-action="go-next"]' });
  }

  function retryTransfer() {
    state.transfers[state.level] = null;
    state.transferPicks[state.level] = null;
    saveState();
    render({ animate: true });
  }

  function setWheelFps(value) {
    if (M.WHEEL.fpsOptions.indexOf(value) < 0) return;
    state.labs.wheel.fps = value;
    state.labs.wheel.triedFps = true;
    markWheelDiscovery();
    saveState();
    render({ focus: '[data-action="wheel-fps"][data-value="' + value + '"]' });
  }

  function setWheelRps(value) {
    if (M.WHEEL.rpsOptions.indexOf(value) < 0) return;
    state.labs.wheel.rps = value;
    state.labs.wheel.triedRps = true;
    markWheelDiscovery();
    saveState();
    render({ focus: '[data-action="wheel-rps"][data-value="' + value + '"]' });
  }

  function frameNext() {
    if (state.labs.wheel.frame >= 2) return;
    state.labs.wheel.frame = Math.min(2, state.labs.wheel.frame + 1);
    saveState();
    render({ animate: true, focus: state.labs.wheel.frame === 1 ? '#frameSplitBtn' : '#framesDoneBtn' });
  }

  function setButtonBusy(button, busy) {
    if (!button) return;
    button.disabled = busy;
    button.classList.toggle('is-busy', busy);
  }

  function runTimedSimulation(o) {
    cancelActiveRun();
    var reduce = prefersReduced();
    if (reduce && o.respectReduced !== false) {
      o.onFrame(1);
      o.onDone();
      return;
    }
    var cancelled = false;
    var raf = 0;
    var start = performance.now();
    function tick(now) {
      if (cancelled) return;
      var p = Math.max(0, Math.min(1, (now - start) / o.duration));
      o.onFrame(p);
      if (p < 1) raf = window.requestAnimationFrame(tick);
      else { activeRun = null; o.onDone(); }
    }
    activeRun = { cancel: function () { cancelled = true; if (raf) window.cancelAnimationFrame(raf); activeRun = null; } };
    raf = window.requestAnimationFrame(tick);
  }

  function runBox() {
    var btnEl = $('#boxRunBtn');
    if (!btnEl || state.labs.fan.boxDone || btnEl.disabled) return;
    var sceneEl = $('#sceneRoot [data-scene="rooms"]');
    var rooms = $$('.room-card', sceneEl);
    var right = rooms.filter(function (r) { return r.dataset.room === 'right'; })[0];
    setButtonBusy(btnEl, true);
    if (sceneEl) {
      sceneEl.classList.add('is-running');
      var oldJourney = sceneEl.querySelector('.box-journey');
      if (oldJourney) oldJourney.remove();
      var journey = document.createElement('div');
      journey.className = 'box-journey';
      journey.setAttribute('role', 'img');
      journey.setAttribute('aria-label', '电能，空气流动，热量留在箱里');
      journey.innerHTML = '<span class="bj-step" data-journey-step="power">' + I('zap') + '电能</span><i>→</i>' +
        '<span class="bj-step" data-journey-step="air">' + I('wind') + '空气流动</span><i>→</i>' +
        '<span class="bj-step" data-journey-step="heat">' + I('thermometer-sun') + '热量留在箱里</span>';
      sceneEl.insertBefore(journey, sceneEl.firstChild);
    }
    if (right) {
      right.classList.add('is-running');
      right.classList.add('is-fan-on');
      right.classList.remove('is-target');
      var rightArt = right.querySelector('.room-art');
      if (rightArt) rightArt.innerHTML = S.roomSvg('R', { fanOn: true, windowOpen: false, box: true, tempC: M.idealBoxTemperature({ minutes: 0, fanOn: true }) });
      var rightNote = right.querySelector('.room-note');
      if (rightNote) rightNote.innerHTML = I('fan') + '隔热密封箱 · 风扇开着';
    }
    runTimedSimulation({
      duration: 3600,
      onFrame: function (p) {
        var tMin = p * M.FAN.observationMinutes;
        var left = document.querySelector('.room-left');
        var r = document.querySelector('.room-right');
        S.setRoomTemp(left, M.idealBoxTemperature({ minutes: tMin, fanOn: false }));
        S.setRoomTemp(r, M.idealBoxTemperature({ minutes: tMin, fanOn: true }));
        if (sceneEl) {
          var stage = p < 0.2 ? 0 : p < 0.58 ? 1 : 2;
          $$('.bj-step', sceneEl).forEach(function (node, i) {
            node.classList.toggle('is-on', i === stage);
            node.classList.toggle('is-done', i < stage);
          });
        }
      },
      onDone: function () {
        state.labs.fan.boxDone = true;
        saveState();
        render({ animate: true, focus: '[data-action="go-next"]' });
      }
    });
  }

  function runWet() {
    var btnEl = $('#wetRunBtn');
    if (!btnEl || state.labs.fan.wetDone || btnEl.disabled) return;
    var sceneEl = $('#sceneRoot [data-scene="sensors"]');
    var temps = M.sensorTemperatures();
    setButtonBusy(btnEl, true);
    if (sceneEl) sceneEl.classList.add('is-wind');
    runTimedSimulation({
      duration: 2800,
      onFrame: function (p) {
        var eased = 1 - Math.pow(1 - p, 2);
        var wet = temps.dryC + (temps.wetC - temps.dryC) * eased;
        S.setSensorTemps(sceneEl, temps.dryC, wet);
        var dropEl = sceneEl && sceneEl.querySelector('[data-wet-drop]');
        if (dropEl) dropEl.textContent = '↓ ' + (temps.dryC - wet).toFixed(1) + '°C';
      },
      onDone: function () {
        state.labs.fan.wetDone = true;
        saveState();
        render({ animate: true, focus: '[data-action="go-next"]' });
      }
    });
  }

  function runWindow() {
    var btnEl = $('#windowRunBtn');
    if (!btnEl || state.labs.fan.windowDone || btnEl.disabled) return;
    var sceneEl = $('#sceneRoot [data-scene="rooms"]');
    var rooms = $$('.room-card', sceneEl);
    var right = rooms.filter(function (r) { return r.dataset.room === 'right'; })[0];
    var on = M.idealBoxTemperature({ fanOn: true });
    setButtonBusy(btnEl, true);
    if (right) {
      right.classList.add('is-window-open');
      right.classList.add('is-fan-on');
      right.classList.remove('is-target');
      var rightArt = right.querySelector('.room-art');
      if (rightArt) rightArt.innerHTML = S.roomSvg('R', { fanOn: true, windowOpen: true });
      var noteEl = right.querySelector('.room-note');
      if (noteEl) noteEl.innerHTML = I('wind') + '窗开着 · 空气流动';
    }
    runTimedSimulation({
      duration: 3600,
      onFrame: function (p) {
        var tMin = p * M.FAN.observationMinutes;
        var left = document.querySelector('.room-left');
        var r = document.querySelector('.room-right');
        S.setRoomTemp(left, M.roomTemperature({ minutes: tMin, fanOn: true, initialC: on, outdoorC: M.FAN.openOutdoorC, achPerHour: 0 }));
        S.setRoomTemp(r, M.roomTemperature({ minutes: tMin, fanOn: true, initialC: on, outdoorC: M.FAN.openOutdoorC, achPerHour: M.FAN.windowAchPerHour }));
      },
      onDone: function () {
        state.labs.fan.windowDone = true;
        saveState();
        render({ animate: true, focus: '[data-action="go-next"]' });
      }
    });
  }

  function moonMove() {
    if (state.labs.moon.farDone) return;
    state.labs.moon.farDone = true;
    saveState();
    render({ animate: true, tween: { fromDistance: 600, fromFocal: 210, duration: 1300 }, focus: '[data-action="go-next"]' });
  }

  function moonZoom() {
    if (state.labs.moon.zoomDone) return;
    state.labs.moon.zoomDone = true;
    saveState();
    render({ animate: true, tween: { fromDistance: 2400, fromFocal: 210, duration: 1300 }, focus: '[data-action="go-next"]' });
  }

  function runAnalogy() {
    if (state.labs.moon.analogyDone) return;
    var btnEl = $('#analogyBtn');
    if (btnEl && btnEl.disabled) return;
    var sceneEl = $('#sceneRoot [data-scene="analogy"]');
    setButtonBusy(btnEl, true);
    if (!sceneEl) return;
    window.requestAnimationFrame(function () { sceneEl.classList.add('is-backed'); });
    runTimedSimulation({
      duration: 1700,
      onFrame: function () {},
      onDone: function () {
        state.labs.moon.analogyDone = true;
        saveState();
        render({ animate: true, focus: '[data-action="go-next"]' });
      }
    });
  }

  function openWindowDeep() {
    var idx = currentLevel().steps.map(function (s) { return s.id; }).indexOf('labWindow');
    if (idx >= 0) goStep(idx);
  }

  function goTransferStep() {
    var idx = currentLevel().steps.map(function (s) { return s.id; }).indexOf('transfer');
    if (idx >= 0) goStep(idx);
  }

  function replayCurrentStep() {
    var lvl = currentLevel();
    var stepId = currentStep().id;
    cancelActiveRun();
    stopSpeech();
    if (lvl.id === 'wheel' && stepId === 'frames') {
      state.labs.wheel.frame = 0;
      saveState();
      render({ animate: true });
      toast('已回到暂停前，重新拆照片。');
      return;
    }
    if (lvl.id === 'moon' && stepId === 'analogy' && state.labs.moon.analogyDone) {
      state.labs.moon.analogyDone = false; saveState(); render({ animate: true });
      scheduleReplayClick('#analogyBtn');
      return;
    }
    if (lvl.id === 'fan' && stepId === 'labBox' && state.labs.fan.boxDone) {
      state.labs.fan.boxDone = false; saveState(); render({ animate: true });
      scheduleReplayClick('#boxRunBtn');
      return;
    }
    if (lvl.id === 'fan' && stepId === 'labWet' && state.labs.fan.wetDone) {
      state.labs.fan.wetDone = false; saveState(); render({ animate: true });
      scheduleReplayClick('#wetRunBtn');
      return;
    }
    if (lvl.id === 'fan' && stepId === 'labWindow' && state.labs.fan.windowDone) {
      state.labs.fan.windowDone = false; saveState(); render({ animate: true });
      scheduleReplayClick('#windowRunBtn');
      return;
    }
    if (lvl.id === 'moon' && stepId === 'labMove' && state.labs.moon.farDone) {
      state.labs.moon.farDone = false; saveState(); render({ animate: true });
      scheduleReplayClick('#moveBtn');
      return;
    }
    if (lvl.id === 'moon' && stepId === 'labZoom' && state.labs.moon.zoomDone) {
      state.labs.moon.zoomDone = false; saveState(); render({ animate: true });
      scheduleReplayClick('#zoomBtn');
      return;
    }
    render({ animate: true });
    toast('重播本幕。');
  }

  function scheduleReplayClick(selector) {
    window.setTimeout(function () {
      var b = $(selector);
      if (b && !b.disabled) b.click();
    }, 460);
  }

  function nextLevel() {
    if (state.level < C.LEVELS.length - 1) {
      state.level += 1;
      state.step = 0;
      state.started = true;
      saveState();
      render({ scroll: true, animate: true });
    } else {
      state.route = 'report';
      saveState();
      render({ scroll: true, animate: true });
    }
  }

  function openReport() {
    var d = $('#sheet');
    if (d && d.open) closeDialog();
    state.route = 'report';
    saveState();
    render({ scroll: true, animate: true });
  }

  function resumeExplore() {
    if (state.route === 'cover') { state.route = 'play'; saveState(); render({ scroll: true, animate: true }); return; }
    if (state.route === 'report') {
      state.route = 'play';
      saveState();
      render({ scroll: true, animate: true });
    }
  }

  function goCover() {
    var d = $('#sheet');
    if (d && d.open) closeDialog();
    state.route = 'cover';
    saveState();
    render({ scroll: true, animate: true });
  }

  /* -------------------------------------------------------------- *
   * Downloads and print
   * -------------------------------------------------------------- */
  function downloadFile(filename, content, mime) {
    var blob = new Blob([content], { type: mime });
    var url = URL.createObjectURL(blob);
    var a = document.createElement('a');
    a.href = url; a.download = filename; a.style.display = 'none';
    document.body.appendChild(a); a.click();
    window.setTimeout(function () { try { a.remove(); } catch (err) {} URL.revokeObjectURL(url); }, 1500);
  }

  function dateStamp() {
    var d = new Date();
    return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  }

  function exportReportHTML() {
    downloadFile('科学显微镜_真相证据报告_' + dateStamp() + '.html', R.buildReportHTML(state), 'text/html;charset=utf-8');
    toast('证据报告已导出，可离线打开。');
  }
  function exportReportJSON() {
    downloadFile('科学显微镜_真相证据_' + dateStamp() + '.json', JSON.stringify(R.buildReportJSON(state), null, 2), 'application/json;charset=utf-8');
    toast('证据数据已下载。');
  }

  /* -------------------------------------------------------------- *
   * Dialogs
   * -------------------------------------------------------------- */
  function openDialog(html, kind) {
    var d = $('#sheet');
    dialogReturnFocus = document.activeElement;
    d.className = 'sheet sheet-' + kind;
    d.innerHTML = html;
    document.documentElement.classList.add('modal-open');
    var sheetHeading = d.querySelector('h2');
    if (sheetHeading) sheetHeading.setAttribute('tabindex', '-1');
    if (!d.open) d.showModal();
    var focusTarget = sheetHeading || $('.sheet-close', d) || $('.sheet-primary', d);
    if (focusTarget) window.setTimeout(function () { try { focusTarget.focus(); } catch (err) {} }, 30);
  }

  function closeDialog() {
    var d = $('#sheet');
    if (d.open) d.close();
  }

  function closeDialogAndRestore() {
    document.documentElement.classList.remove('modal-open');
    if (dialogReturnFocus && typeof dialogReturnFocus.focus === 'function') {
      try { dialogReturnFocus.focus({ preventScroll: true }); } catch (err) {}
    }
    dialogReturnFocus = null;
  }

  function sheetHead(kicker, title) {
    return '<header class="sheet-head"><div><p class="sheet-kicker">' + kicker + '</p>' +
      '<h2 id="sheetTitle">' + title + '</h2></div>' +
      '<button type="button" class="sheet-close" data-action="close-dialog" aria-label="关闭">' + I('x') + '</button></header>';
  }

  function journeyHTML() {
    var items = C.LEVELS.map(function (lvl, i) {
      var done = state.completed[i];
      var unlocked = i === 0 || state.completed[i - 1];
      var active = state.route !== 'report' && state.level === i && !done;
      var status = done ? '已完成' : active ? '正在探索' : unlocked ? '可开启' : '尚未开启';
      var action = '';
      if (done) action = '<button type="button" class="journey-go" data-action="journey-evidence" data-value="' + i + '">看证据卡 ' + I('arrow-right') + '</button>';
      else if (unlocked && active) action = '<button type="button" class="journey-go" data-action="resume-journey">继续 ' + I('arrow-right') + '</button>';
      else if (unlocked) action = '<span class="journey-available">下一站可开启</span>';
      else action = '<span class="journey-locked">' + I('lock') + '完成上一站后开启</span>';
      return '<article class="journey-item' + (done ? ' is-done' : '') + (active ? ' is-active' : '') + (unlocked ? '' : ' is-locked') + '">' +
        '<span class="journey-num">' + (done ? I('check') : lvl.order) + '</span>' +
        '<span class="journey-ico">' + I(lvl.icon) + '</span>' +
        '<div class="journey-copy"><h3>' + esc(lvl.name) + '</h3><p>' + esc(lvl.mapNote) + '</p><span class="journey-status">' + status + '</span></div>' +
        '<div class="journey-side">' + action + '</div></article>';
    }).join('');
    var primaryLabel = allDoneBoolean() ? '查看证据册' : '继续探索';
    var primaryAction = allDoneBoolean() ? 'open-report' : 'resume-journey';
    return '<div class="sheet-inner journey-sheet">' + sheetHead('探索地图', '三站，一步一步来。') +
      '<div class="sheet-scroll"><p class="sheet-lead">每一站只改一个变量。完成一站，就会解锁下一张证据卡。</p>' +
      '<div class="journey-list">' + items + '</div>' +
      '<p class="journey-note">' + I('bookmark') + '进度自动保存在这台设备，无需登录。</p></div>' +
      '<footer class="sheet-footer journey-footer"><div class="sheet-footer-side">' +
      '<button type="button" class="text-btn" data-action="open-about">' + I('info') + '资料与说明</button>' +
      '<button type="button" class="text-btn" data-action="open-restart">' + I('refresh-cw') + '重新开始</button>' +
      '<button type="button" class="text-btn" data-action="go-cover">' + I('arrow-left') + '回到封面</button></div>' +
      '<button type="button" class="btn btn-primary sheet-primary" data-action="' + primaryAction + '">' + primaryLabel + I('arrow-right') + '</button></footer></div>';
  }

  function openMap() {
    openDialog(journeyHTML(), 'journey');
  }

  function openScience() {
    var lvl = currentLevel();
    var sci = C.SCIENCE[lvl.id];
    var html = '<div class="sheet-inner science-sheet">' +
      sheetHead(sci.kicker, sci.title) +
      '<div class="sheet-scroll"><p class="sci-lead">' + sci.lead + '</p><div class="sci-body">' + sci.html + '</div>' +
      '<p class="sci-return">' + I('circle-help') + '不理解公式也没关系。回到实验里，你一样能看懂结论。</p></div>' +
      '<footer class="sheet-footer"><span class="sheet-footer-note">想知道为什么？ · 可选深层阅读</span>' +
      '<button type="button" class="btn btn-primary sheet-primary" data-action="close-dialog">回到实验' + I('arrow-right') + '</button></footer></div>';
    openDialog(html, 'science');
  }

  function aboutHTML() {
    var list = Object.keys(C.SOURCES).map(function (id) {
      var s = C.SOURCES[id];
      return '<li><a href="' + s.url + '" target="_blank" rel="noopener noreferrer">' + s.title + '</a><span>' + s.cite + '。' + s.note + '</span></li>';
    }).join('');
    return '<div class="sheet-inner about-sheet">' + sheetHead('资料与制作说明', '怎样核实，又是怎样做出来的。') +
      '<div class="sheet-scroll">' +
      '<p class="sheet-lead">《科学显微镜：看见真相》V0.3.2 大众科普版是围绕日常错觉设计的互动科普作品。三个实验的所有模型数值都由本地公式实时计算；展示的是模拟，不是实测。</p>' +
      '<h3>作者署名</h3>' +
      '<p>共同作者：魏少恒、张涵。</p>' +
      '<h3>科学依据（访问并核对：2026-12-25）</h3>' +
      '<ol class="about-source-list">' + list + '</ol>' +
      '<h3>AI 辅助创作说明（展示摘要）</h3>' +
      '<p><b>创作者</b>完成主题选择、需求提出、逐轮反馈与最终取舍。<b>AI 工具</b>参与策划、科学审阅、独立设计评审及编程开发，包括代码、图形与动画、界面文案、测试、文档与打包。完整创作记录与正式声明另行保存，按申报要求如实提供。</p>' +
      '<p>科学文献与官方科普页面的内容和数值已逐项核对，并在“科学依据”中注明链接；若与原始论文或官方原文有出入，应以原始来源为准。作品没有使用真实的传播量、评论或用户统计数据，也没有把模拟画面或模拟结果说成实拍、实测，两位共同作者已自行试玩，尚未开展独立用户测试。提交前的事实、授权和措辞由创作者作最终确认。</p>' +
      '<h3>第三方素材与授权</h3>' +
      '<ul><li>图标：Lucide 图标库（ISC License）。详见 <code>docs/THIRD_PARTY.md</code> 与 <code>assets/icons-LICENSE-lucide.txt</code>。</li>' +
      '<li>字体：Noto Sans SC / Noto Serif SC 的子集，依 SIL Open Font License 1.1 使用；许可见 <code>assets/fonts/OFL.txt</code>，重建方法见 <code>tools/build_fonts.py</code>。</li>' +
      '<li>本作中的车轮、汽车、房间、传感器、月亮取景、城市、无人机等图形均为代码自绘，没有使用外部照片、视频或第三方插图。</li></ul>' +
      '<h3>数据与边界</h3>' +
      '<p>每关的“想知道为什么？”里列了假设、公式、参数和全部来源链接。所有数值是机制模型的结果，不代表任意真实房间、相机或人体；请把它当作理解原理的放大镜，而不是实测证书。两位共同作者已自行试玩，尚未开展独立用户测试或实体物理测量。交互自动化检查来自桌面浏览器与 Android 尺寸触屏仿真。</p>' +
      '</div><footer class="sheet-footer"><span class="sheet-footer-note">可离线游玩 · 无需登录</span>' +
      '<button type="button" class="btn btn-primary sheet-primary" data-action="close-dialog">知道了' + I('arrow-right') + '</button></footer></div>';
  }

  function openAbout() {
    openDialog(aboutHTML(), 'about');
  }

  /* ---- P1: local Canvas truth poster ---- */
  function posterName() {
    var el = $('#posterName');
    return el ? String(el.value || '').trim().slice(0, 16) : '';
  }

  function drawPosterPreview() {
    var canvas = $('#posterPreview');
    if (!canvas || !P) return;
    P.render(canvas, state, posterName());
    canvas.dataset.ready = '1';
  }

  function posterDialogHTML() {
    return '<div class="sheet-inner poster-sheet">' + sheetHead('我的真相手记', '把这一页带走。') +
      '<div class="sheet-scroll poster-sheet-scroll">' +
      '<p class="sheet-lead">三关图形、你原来的猜想、新情境里的判断、科学结论和三句科学思维提示，做成一张 1080 px 宽的竖版海报。</p>' +
      '<label class="poster-name-label" for="posterName">署名 <span>可不填 · 只画进这张图片</span></label>' +
      '<input class="poster-name-input" id="posterName" type="text" maxlength="16" autocomplete="off" placeholder="例如：小科（留空也可以）">' +
      '<p class="poster-help">' + I('lock') + '姓名只用于这一张本机图片，不保存、不上传；海报由浏览器本地 Canvas 生成。</p>' +
      '<div class="poster-preview-wrap"><canvas id="posterPreview" width="1080" height="2200" role="img" aria-label="我的真相海报预览：三关图形、原猜想、新情境判断、科学结论和三句话。"></canvas></div>' +
      '</div>' +
      '<footer class="sheet-footer poster-footer"><span class="sheet-footer-note">本地 Canvas · 1080 px 宽 PNG · 模拟结果</span>' +
      '<div class="poster-buttons">' +
      btn({ action: 'close-dialog', label: '先不保存', icon: '', variant: 'quiet' }) +
      btn({ action: 'poster-share', id: 'posterShareBtn', label: '分享图片', icon: 'share-2', variant: 'secondary' }) +
      btn({ action: 'poster-download', id: 'posterDownloadBtn', label: '保存 PNG', icon: 'download' }) +
      '</div></footer></div>';
  }

  function openPoster() {
    if (!allDoneBoolean()) { toast('三关都完成后，才能生成完整的真相海报。'); return; }
    openDialog(posterDialogHTML(), 'poster');
    drawPosterPreview();
    if (document.fonts && document.fonts.load) {
      Promise.all([
        document.fonts.load('700 96px "SM Serif"'),
        document.fonts.load('600 28px "SM Sans"'),
        document.fonts.load('700 43px "SM Serif"')
      ]).catch(function () {}).then(function () {
        if ($('#posterPreview')) drawPosterPreview();
      });
    }
  }

  function downloadPoster() {
    var name = posterName();
    P.toBlob(state, name).then(function (blob) {
      downloadFile(P.fileName(), blob, 'image/png');
      toast('真相海报已保存（1080 px 宽 PNG）。');
    }).catch(function () {
      toast('海报生成失败，请再试一次。');
    });
  }

  function sharePoster() {
    var name = posterName();
    P.toBlob(state, name).then(function (blob) {
      var file = new File([blob], P.fileName(), { type: 'image/png' });
      var canShareFiles = false;
      try {
        canShareFiles = !!(navigator.share && navigator.canShare && navigator.canShare({ files: [file] }));
      } catch (err) { canShareFiles = false; }
      if (!canShareFiles) {
        toast('这个设备/浏览器不支持图片系统分享，请使用“保存 PNG”。');
        return;
      }
      navigator.share({ files: [file], title: '我的真相海报', text: '科学显微镜：看见真相' }).then(function () {
        toast('已打开系统分享。');
      }).catch(function (err) {
        if (err && err.name === 'AbortError') return;
        toast('没有完成系统分享，可改用“保存 PNG”。');
      });
    }).catch(function () {
      toast('海报生成失败，请再试一次。');
    });
  }

  function openRestart() {
    var html = '<div class="sheet-inner confirm-sheet">' +
      '<div class="confirm-icon">' + I('refresh-cw') + '</div>' +
      '<h2 id="sheetTitle">清空进度，重新开始？</h2>' +
      '<p>三关的猜想、观察和证据卡都会清空，无法恢复。</p>' +
      '<div class="confirm-actions">' +
      '<button type="button" class="btn btn-secondary" data-action="close-dialog">保留进度</button>' +
      '<button type="button" class="btn btn-primary btn-danger" data-action="confirm-restart">清空并重来' + I('arrow-right') + '</button>' +
      '</div></div>';
    openDialog(html, 'confirm');
  }

  function restartEverything() {
    try { window.localStorage.removeItem(KEY); } catch (err) {}
    state = freshState();
    closeDialog();
    render({ scroll: true, animate: true });
    toast('已回到起点，重新出发。');
  }

  function openEvidenceOf(index) {
    var lvl = C.LEVELS[index];
    state.level = index;
    state.step = lvl.steps.length - 1;
    state.route = 'play';
    saveState();
    closeDialog();
    window.setTimeout(function () { render({ scroll: true, animate: true }); }, 0);
  }

  function toast(text) {
    var el = $('#toast');
    if (!el) return;
    el.textContent = text;
    el.classList.add('is-show');
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(function () { el.classList.remove('is-show'); }, 2800);
  }

  /* -------------------------------------------------------------- *
   * Event handlers
   * -------------------------------------------------------------- */
  function onAction(action, el) {
    switch (action) {
      case 'start': startJourney(); break;
      case 'go-next': nextStep(); break;
      case 'prev-step': prevStep(); break;
      case 'replay-step': replayCurrentStep(); break;
      case 'read-aloud': readAloud(); break;
      case 'guess-continue':
        if (!state.guesses[state.level]) return;
        goStep(state.step + 1); break;
      case 'choose-guess': chooseGuess(el.dataset.value); break;
      case 'choose-transfer': chooseTransfer(el.dataset.value); break;
      case 'submit-transfer': submitTransfer(); break;
      case 'retry-transfer': retryTransfer(); break;
      case 'wheel-fps': setWheelFps(Number(el.dataset.value)); break;
      case 'wheel-rps': setWheelRps(Number(el.dataset.value)); break;
      case 'frame-next': frameNext(); break;
      case 'run-box': runBox(); break;
      case 'run-wet': runWet(); break;
      case 'run-window': runWindow(); break;
      case 'run-moon-move': moonMove(); break;
      case 'run-moon-zoom': moonZoom(); break;
      case 'run-analogy': runAnalogy(); break;
      case 'open-window-deep': openWindowDeep(); break;
      case 'go-transfer': goTransferStep(); break;
      case 'next-level': nextLevel(); break;
      case 'open-map': openMap(); break;
      case 'open-science': openScience(); break;
      case 'open-about': openAbout(); break;
      case 'open-poster': openPoster(); break;
      case 'poster-download': downloadPoster(); break;
      case 'poster-share': sharePoster(); break;
      case 'open-report': openReport(); break;
      case 'close-dialog': closeDialog(); break;
      case 'open-restart': openRestart(); break;
      case 'confirm-restart': restartEverything(); break;
      case 'export-html': exportReportHTML(); break;
      case 'export-json': exportReportJSON(); break;
      case 'print-report': window.print(); break;
      case 'go-cover': goCover(); break;
      case 'resume-explore': resumeExplore(); break;
      case 'resume-journey':
        closeDialog();
        if (state.route === 'report') { state.route = 'play'; saveState(); render({ scroll: true, animate: true }); }
        break;
      case 'journey-evidence': openEvidenceOf(Number(el.dataset.value)); break;
      default: break;
    }
  }

  function init() {
    state = loadState();
    document.documentElement.classList.add('js');
    document.addEventListener('click', function (e) {
      var t = e.target.closest ? e.target.closest('[data-action]') : null;
      if (!t) return;
      if (t.disabled) return;
      onAction(t.dataset.action, t);
    });
    document.addEventListener('input', function (e) {
      if (e.target && e.target.id === 'posterName') drawPosterPreview();
    });
    var sheet = $('#sheet');
    if (sheet) {
      sheet.addEventListener('click', function (e) { if (e.target === sheet) closeDialog(); });
      sheet.addEventListener('close', closeDialogAndRestore);
    }
    window.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && sheet && sheet.open) { e.preventDefault(); closeDialog(); }
    });
    // 返回页面时，场景的 rAF 会自然继续。声音由浏览器管理，不自动朗读。
    render({ scroll: false });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();

})();
