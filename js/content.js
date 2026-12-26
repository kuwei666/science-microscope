/*!
 * 科学显微镜：看见真相 · V0.3.2 大众科普版文案与课程内容
 * 一切显示用的派生数字都必须经过 ScienceModel 实时计算，不在这里写死。
 */
(function (root) {
  'use strict';

  var M = root.ScienceModel;

  var LEVELS = [
    {
      id: 'wheel',
      order: 1,
      name: '车轮倒转',
      icon: 'wheel',
      mapNote: '一格格看，方向会变',
      steps: [
        { id: 'hook', kind: 'story' },
        { id: 'guess', kind: 'guess' },
        { id: 'frames', kind: 'lab' },
        { id: 'lab', kind: 'lab' },
        { id: 'explain', kind: 'insight' },
        { id: 'transfer', kind: 'transfer' },
        { id: 'evidence', kind: 'evidence' }
      ]
    },
    {
      id: 'fan',
      order: 2,
      name: '风扇降温',
      icon: 'fan',
      mapNote: '空气热，不等于人热',
      steps: [
        { id: 'hook', kind: 'story' },
        { id: 'guess', kind: 'guess' },
        { id: 'labWet', kind: 'lab' },
        { id: 'labBox', kind: 'lab' },
        { id: 'explain', kind: 'insight' },
        { id: 'labWindow', kind: 'lab' },
        { id: 'transfer', kind: 'transfer' },
        { id: 'evidence', kind: 'evidence' }
      ]
    },
    {
      id: 'moon',
      order: 3,
      name: '巨大月亮',
      icon: 'moon',
      mapNote: '退后看位置，拉近看取景',
      steps: [
        { id: 'hook', kind: 'story' },
        { id: 'guess', kind: 'guess' },
        { id: 'analogy', kind: 'story' },
        { id: 'side', kind: 'story' },
        { id: 'labMove', kind: 'lab' },
        { id: 'labZoom', kind: 'lab' },
        { id: 'explain', kind: 'insight' },
        { id: 'transfer', kind: 'transfer' },
        { id: 'evidence', kind: 'evidence' }
      ]
    }
  ];

  var GUESSES = {
    wheel: {
      question: '录像里的车轮像在往后转。你猜——',
      options: [
        {
          id: 'really',
          label: '车轮真的在往后转',
          icon: 'rotate-ccw'
        },
        {
          id: 'capture',
          label: '只是录像看起来像在往后转',
          icon: 'camera'
        }
      ]
    },
    fan: {
      question: '吹着风扇，人觉得凉快。房间也会变凉吗？',
      options: [
        {
          id: 'cool',
          label: '会，房间也变凉',
          icon: 'snowflake'
        },
        {
          id: 'notcool',
          label: '不会，房间不会变凉',
          icon: 'thermometer-sun'
        }
      ]
    },
    moon: {
      question: '同一座楼、同一轮月亮，两张照片里月亮差别这么大。你猜——',
      options: [
        {
          id: 'fake',
          label: '大的是 P 出来的',
          icon: 'square-pen'
        },
        {
          id: 'real',
          label: '真的能拍这么大',
          icon: 'telescope'
        }
      ]
    }
  };

  var TRANSFERS = {
    wheel: {
      kicker: '新情境 · 转动的桨叶',
      question: '无人机或电风扇的桨叶，在手机里像停住了。它真的停了吗？',
      options: [
        { id: 'stopped', label: '真的停了', icon: 'circle-pause' },
        { id: 'sampled', label: '没有停，只是看起来停住', icon: 'camera' }
      ],
      correct: 'sampled',
      title: '不是停了，是每张都差了半圈。',
      explanation: '两片桨叶长得一样。每一张照片里，它都刚好转了半圈，看起来就像没动。',
      caveat: '这是模拟演示。现实中还要看原始视频、快门等证据，才能确认它到底有没有停。'
    },
    fan: {
      kicker: '新情境 · 酷热午后',
      question: '很热、很闷的午后，只靠风扇就一定安全吗？',
      options: [
        { id: 'safe', label: '一定安全', icon: 'snowflake' },
        { id: 'unsafe', label: '不一定安全', icon: 'thermometer-sun' }
      ],
      correct: 'unsafe',
      title: '很热、很闷时，风扇不够。',
      explanation: '汗水难蒸发，身体的热更难散出去。要补水、到阴凉处；必要时开空调。',
      caveat: '这是模拟的高温高湿情境，不代替医生或当地防暑建议。'
    },
    moon: {
      kicker: '新情境 · 两台相机',
      question: '同一轮月亮，一台手机拍得小，一台相机拍得大。大的那张一定是假的吗？',
      options: [
        { id: 'fake', label: '一定是假的', icon: 'square-pen' },
        { id: 'notfake', label: '大的也可能真实', icon: 'telescope' }
      ],
      correct: 'notfake',
      title: '大小不同，不一定谁假。',
      explanation: '长焦把整个画面一起放大；同一位置换焦距，拍出的大小可以不同。两张照片都可能真实。',
      caveat: '模拟图不能证明现实照片的真实性；判断现实照片真假，还要看原始拍摄过程。'
    }
  };

  var CONCLUSIONS = {
    wheel: '视频不是连续看到的，而是一张张照片连起来的；照片拍得不够密，你就可能看错方向。',
    fan: '风扇主要帮人散热，不等于给整个房间降温。',
    moon: '改变位置会改变远近物体的相对大小；变焦只是放大画面。月亮大不能单独证明照片是假的，也不能证明它是真的。'
  };

  var TAKEAWAYS = [
    '别只凭看见的现象下结论。',
    '一次只改一件事。',
    '比较结果再判断。'
  ];

  /* ------------------------------------------------------------------ *
   * 已核实的资料。访问、核对日期：2026-12-25。
   * 应用不自动请求这些外部页面；它们只是可点击的参考来源。
   * ------------------------------------------------------------------ */
  var SOURCES = {
    purves: {
      title: 'The wagon wheel illusion in movies and reality',
      cite: 'Purves, Paydarfar & Andrews · PNAS 93(8), 3693–3697 · 1996',
      url: 'https://doi.org/10.1073/pnas.93.8.3693',
      note: '电影和频闪呈现中，车轮常看起来倒转；连续光下也能看到类似错觉。'
    },
    stull: {
      title: 'Wet-Bulb Temperature from Relative Humidity and Air Temperature',
      cite: 'Roland Stull · J. Appl. Meteorol. Climatol. 50(11), 2267–2269 · 2011',
      url: 'https://doi.org/10.1175/JAMC-D-11-0143.1',
      note: '湿球温度经验式；适用 5%–99% RH、−20–50°C，平均绝对误差小于 0.3°C。'
    },
    doe: {
      title: 'Energy-Saving Hacks To Beat the Summer Heat',
      cite: 'U.S. Department of Energy · Office of Indian Energy',
      url: 'https://www.energy.gov/indianenergy/articles/energy-saving-hacks-beat-summer-heat',
      note: '风扇不制造冷空气；它移动现有空气，靠皮肤水分蒸发让人感到更凉。'
    },
    cdc: {
      title: 'Heat and People without Air Conditioning',
      cite: 'U.S. Centers for Disease Control and Prevention · 2024 更新',
      url: 'https://www.cdc.gov/heat-health/risk-factors/heat-and-low-income.html',
      note: '天气很热时，电风扇可能带来一些舒适，但不能预防热相关疾病；不要只依赖风扇。'
    },
    who: {
      title: 'Heatwaves: How to stay cool',
      cite: 'World Health Organization · 问答',
      url: 'https://www.who.int/news-room/questions-and-answers/item/heatwaves-how-to-stay-cool',
      note: '气温高于 40°C 时电风扇会让身体受热；气温高于 35°C 时可能无法防止高温疾病。'
    },
    nasa: {
      title: 'Moon Fact Sheet',
      cite: 'NASA NSSDC · 平均半径 1737.4 km，平均距离 384400 km',
      url: 'https://nssdc.gsfc.nasa.gov/planetary/factsheet/moonfact.html',
      note: '本关月亮角直径按这两个平均值计算：约 0.518°。'
    },
    canon: {
      title: '拍摄技巧篇 03 · 远摄镜头与透视压缩',
      cite: '佳能（中国）· EOS 数码相机使用攻略',
      url: 'https://m.canon.com.cn/special/ds_abcbook/tips03.html',
      note: '远摄镜头会压缩透视，让前后景的距离感变弱，背景显得更近。'
    }
  };

  function sourcesHTML(ids) {
    return '<div class="sci-sources"><h3>资料与出处</h3><ul>' + ids.map(function (id) {
      var s = SOURCES[id];
      return '<li><a href="' + s.url + '" target="_blank" rel="noopener noreferrer">' +
        s.title + '</a><span>' + s.cite + '。' + s.note + '</span></li>';
    }).join('') + '</ul><p>以上链接仅在主动点击时联网访问；离线游玩不需要它们。</p></div>';
  }

  function signedDeg(v) {
    if (Math.abs(v) < 1e-9) return '0°';
    return (v > 0 ? '+' : '−') + Math.abs(v).toFixed(1) + '°';
  }

  function directionWord(alias) {
    if (alias.direction === 'forward') return '正转';
    if (alias.direction === 'backward') return '倒转';
    return '看似静止';
  }

  function wheelScience() {
    var fs = M.WHEEL.fpsOptions, rs = M.WHEEL.rpsOptions;
    var rows = [];
    rs.forEach(function (rps) {
      fs.forEach(function (fps) {
        var a = M.wheelAlias(rps, fps);
        rows.push('<tr><td>' + rps.toFixed(1) + ' 圈/秒</td><td>' + fps +
          ' 帧/秒</td><td>' + signedDeg(a.actualStepDeg) + '</td><td>' +
          signedDeg(a.aliasStepDeg) + '</td><td>' + directionWord(a) + '（' +
          (a.direction === 'still' ? '0' : signedDeg(a.apparentRps).replace('°', ' 圈/秒')) + '）</td></tr>');
      });
    });
    var mark = M.wheelAlias(1, M.WHEEL.frameFps, M.WHEEL.spokes);
    return [
      '<p>把五根相同的辐条看成一个圆盘：图案每 360° ÷ 5 = 72° 重复一次。相机每秒只拍 f 张，相邻两张之间，辐条可能“跳”到另一个看起来一样的位置。</p>',
      '<h3>1 · 红标记揭示的真实转角</h3>',
      '<div class="formula">每张之间的真实转角 = 360° × n ÷ f</div>',
      '<p>本关 n = 1.00 圈/秒，f = 8 帧/秒：每张之间真实转了 ' + mark.actualStepDeg.toFixed(0) +
        '°。同一圈里，另一根相邻辐条却落在上一张红标记的 ' + signedDeg(mark.aliasStepDeg) +
        ' 处——所以贴上红标记，眼睛才看清：红辐条实际向前走了 ' + mark.actualStepDeg.toFixed(0) +
        '°，而没标记时，它长的和旁边辐条一样。</p>',
      '<div class="formula">最小等价转角 = ((Δθ<sub>真</sub> + 36°) mod 72°) − 36°<br>看到的转速 = 最小等价转角 × f ÷ 360°</div>',
      '<h3>2 · 同一只轮子的六种取样</h3>',
      '<div class="table-wrap" role="region" aria-label="车轮模型参数表，可左右滚动" tabindex="0"><table class="sci-table"><thead><tr><th>真实转速</th><th>每秒拍</th><th>每张真实转角</th><th>等价最小转角</th><th>看到的</th></tr></thead><tbody>',
      rows.join(''),
      '</tbody></table></div>',
      '<p>于是同一只轮子，可以看成正转、倒转，或看似静止。视频不是连续看到的，而是一张张照片连起来的；照片拍得不够密，你就可能看错方向。</p>',
      '<p class="sci-note">模型范围：无标记时严格五重对称（5 根相同辐条；轮圈、轮毂也没有不对称装饰）、匀速转动，忽略轮胎花纹、运动模糊和镜头畸变。真实的多辐条车轮，倒转区间会不同。红标记只用于讲解，会故意破坏对称性，之后会被拿掉。</p>',
      sourcesHTML(['purves'])
    ].join('');
  }

  function fanScience() {
    var off = M.idealBoxTemperature({ fanOn: false });
    var on = M.idealBoxTemperature({ fanOn: true });
    var closed = M.roomTemperature({ initialC: on, achPerHour: 0 });
    var open = M.roomTemperature({ initialC: on, achPerHour: M.FAN.windowAchPerHour });
    var hotOut = M.roomTemperature({ initialC: on, outdoorC: 38, achPerHour: M.FAN.windowAchPerHour });
    var sensor = M.sensorTemperatures();
    var hot = M.sensorTemperatures({ airC: M.FAN.heatRiskAirC, rhPercent: M.FAN.heatRiskRh });
    var hv = M.windowVentilationConductanceWPerK();
    return [
      '<p>先分清两种模型：<b>绝热理想箱</b>只用来看“电变成热”；<b>普通房间近似</b>则在空气热容之外，加入恒定的墙传热项与换气项。两种模型都只用空气热容，没有计入家具或墙体的热容。下面每个数字都由 <code>model.js</code> 实时计算。</p>',
      '<h3>1 · 绝热理想箱：只看电变成热</h3>',
      '<p>双层隔热壁完全不传热；内部只有空气、风扇和温度计，没有窗、家具或植物。空气热容 C = ρVc<sub>p</sub> = 1.18 × 22.5 × 1005 ≈ ' +
        (M.airHeatCapacityJPerK() / 1000).toFixed(1) + ' kJ/K，风扇功率 45 W，初始 30.0°C，过 20 分钟：</p>',
      '<div class="formula">C dT/dt = P<sub>fan</sub><br>T = T<sub>0</sub> + P<sub>fan</sub> · t ÷ C</div>',
      '<div class="table-wrap" role="region" aria-label="绝热箱模型参数表，可左右滚动" tabindex="0"><table class="sci-table"><thead><tr><th>绝热理想箱</th><th>不开风扇</th><th>开风扇</th></tr></thead><tbody><tr><td>20 分钟后</td><td>' +
        off.toFixed(1) + '°C</td><td>' + on.toFixed(1) + '°C</td></tr><tr><td>原因</td><td>空气不吸电热</td><td>电功最终变成空气和风扇的热</td></tr></tbody></table></div>',
      '<p>所以这个理想箱里，开风扇后约高 ' + (on - off).toFixed(1) +
        '°C。它是双层隔热壁、没有窗也没有换气的理想箱；<b>2.0°C 是模拟值，不是普通房间的实测</b>。现实中墙、家具、缝隙和通风会改变温升。关窗只表示热没有随空气换出去，不等于房间没有任何传热。</p>',
      '<h3>2 · 湿布传感器：水蒸发会带走热</h3>',
      '<p>同风、同起点，只会差一块湿布。用 Stull (2011) 的湿球温度经验式计算，在空气 ' +
        sensor.airC.toFixed(1) + '°C、相对湿度 ' + sensor.rhPercent.toFixed(0) + '% 时：干传感器 ' +
        sensor.dryC.toFixed(1) + '°C，湿布传感器 ' + sensor.wetC.toFixed(1) + '°C。湿布降温不是因为空气变凉，而是水蒸发带走了热。皮肤出汗时，也会靠蒸发散热。</p>',
      '<div class="formula">T<sub>w</sub> = T·atan(0.151977√(RH+8.313659)) + atan(T+RH)<br>− atan(RH−1.676331) + 0.00391838·RH<sup>1.5</sup>·atan(0.023101·RH) − 4.686035</div>',
      '<p class="sci-note">该湿球经验式取自 Stull (2011)，适用 5%–99% RH、−20–50°C（低湿且低温除外），平均绝对误差小于 0.3°C。本关把它当作“理想湿布”的示意，不是人体实测：风速、出汗、健康、衣物、日照等都会改变人体的真实散热。</p>',
      '<h3>3 · 普通房间近似：窗开与不开</h3>',
      '<p>现在换成普通房间近似：只使用空气热容（与绝热箱相同的 C），另加墙传热 UA = ' + M.FAN.envelopeUAWPerK +
        ' W/K，开门窗外每小时换气 ' + M.FAN.windowAchPerHour + ' 次（H<sub>v</sub> ≈ ' +
        hv.toFixed(1) + ' W/K），室外 ' + M.FAN.openOutdoorC +
        '°C、都从 ' + on.toFixed(1) + '°C 开始、都开着风扇。模型没有计入家具和墙体的热容。开窗后：</p>',
      '<div class="formula">C dT/dt = (UA + H<sub>v</sub>)(T<sub>out</sub> − T) + P<sub>fan</sub></div>',
      '<p>同样再等 20 分钟：一直关窗到 ' + closed.toFixed(1) + '°C；把窗打开则是 ' +
        open.toFixed(1) + '°C。相差 ' + (closed - open).toFixed(1) +
        '°C。如果外面反而更热（如 38°C），同样换气 20 分钟会到 ' + hotOut.toFixed(1) +
        '°C，反而升温。所以只有<b>室外更凉、并且有有效换气</b>时，开窗才可能让房间降温。</p>',
      '<p class="sci-note">参数（UA、换气次数）是为讲清机制而选的模型参数，不代表任何具体房间。模型只使用空气热容作单一热容，把 UA 当常数，忽略家具与墙体热容、风扇增强壁面对流、太阳辐射、湿度和风向等。所有数值都是模拟，不是实测。</p>',
      '<h3>4 · 安全边界</h3>',
      '<p>在 39°C、80% 相对湿度的闷热空气里，同样的湿球模型给湿布约 ' + hot.wetC.toFixed(1) +
        '°C（空气 ' + hot.airC.toFixed(1) + '°C）——水分蒸发更难，降温更弱。CDC 提醒：很热时不要只依赖电风扇；WHO 提醒：气温高于 40°C 时，电风扇会让身体受热。补水、到阴凉处、必要时开空调。不要把风扇当作任何天气都安全的降温办法。</p>',
      sourcesHTML(['doe', 'stull', 'cdc', 'who'])
    ].join('');
  }

  function moonScience() {
    var near = M.moonSceneMetrics(M.MOON.nearDistanceM, M.MOON.focalBaseMm);
    var far = M.moonSceneMetrics(M.MOON.farDistanceM, M.MOON.focalBaseMm);
    var tele = M.moonSceneMetrics(M.MOON.farDistanceM, M.MOON.focalTeleMm);
    var rc = M.moonRatioChange();
    function row(m, label) {
      return '<tr><td>' + label + '</td><td>' + m.focalMm + ' mm</td><td>' + m.moonAngularDeg.toFixed(3) +
        '°</td><td>' + m.buildingAngularDeg.toFixed(3) + '°</td><td>' + m.ratioPercent.toFixed(1) + '%</td></tr>';
    }
    return [
      '<p>月亮不是贴在镜头前的小灯：它平均离地球约 38.44 万公里，平均半径约 1737.4 km。按这两个数，月亮的角直径只有约 ' +
        M.moonAngularDiameterDeg().toFixed(3) + '°。</p>',
      '<div class="formula">月亮角直径 = 2 arctan(R<sub>月</sub>/D<sub>月</sub>) ≈ ' + M.moonAngularDiameterDeg().toFixed(3) + '°<br>楼房视角 = arctan(H/d)，H = 18 m</div>',
      '<h3>1 · 同尺度看后退与变焦</h3>',
      '<div class="table-wrap" role="region" aria-label="月亮模型参数表，可左右滚动" tabindex="0"><table class="sci-table"><thead><tr><th>机位</th><th>焦距（全画幅等效）</th><th>月亮视角</th><th>楼房视角</th><th>月/楼</th></tr></thead><tbody>',
      row(near, '600 m'), row(far, '2.4 km'), row(tele, '2.4 km'),
      '</tbody></table></div>',
      '<p>用全画幅 36×24 mm 传感器的小孔模型（所以这里的焦距都是全画幅等效焦距）：画面位置 <code>x = f tanθ</code>。固定机位把焦距从 210 mm 换到 600 mm，所有东西都按同一个倍数放大，月/楼比值不变。相机从 600 m 退到 2.4 km 时，近处的楼视角缩小到约四分之一；月球远到几乎不受这 1.8 km 影响。所以楼在画面里变小，月亮看起来相对变大。</p>',
      '<p>画面中月亮看起来比楼高，是从相机里看到的视角比较，不是说月亮本体只有 18 m 楼那么高。月/楼从约 ' +
        rc.nearPercent.toFixed(0) + '% 到约 ' + rc.farPercent.toFixed(0) + '%：比值约 ' + rc.factor.toFixed(1) +
        ' 倍，百分比增加约 ' + rc.percentagePoints.toFixed(0) + ' 个百分点——<b>不是“增长 90%”</b>。数字只是辅助，并排的同尺度画面才是判断依据。</p>',
      '<p class="sci-note">模型假设：满月、月亮仰角 1.98°、镜头光轴仰角 1.10°、全画幅传感器 36×24 mm、楼房高 18 m、理想小孔成像。省略大气折射、地形遮挡与镜头畸变。这些都只是模拟取景，不能证明任何现实照片的真实性；同样大小或不同大小的月亮照片，真假要看拍摄过程，不能只凭“大不大”。</p>',
      sourcesHTML(['nasa', 'canon'])
    ].join('');
  }

  var SCIENCE = {
    wheel: {
      kicker: '第 1 站 · 想知道为什么？（可选深层阅读）',
      title: '为什么车轮会倒着转？',
      lead: '五根相同辐条组成一个每 72° 重复一次的图案。相机每秒只拍几张，采样不够密时，方向就可能被认错。',
      html: wheelScience()
    },
    fan: {
      kicker: '第 2 站 · 想知道为什么？（可选深层阅读）',
      title: '热去了哪里？',
      lead: '先分清绝热理想箱与普通房间近似；再看湿布传感器和开窗换气。这些数值是模拟，不是实测。',
      html: fanScience()
    },
    moon: {
      kicker: '第 3 站 · 想知道为什么？（可选深层阅读）',
      title: '为什么月亮会变大？',
      lead: '位置决定相对大小，变焦只把整个画面一起放大。所有画面都是从同一套小孔模型算出来的模拟取景。',
      html: moonScience()
    }
  };

  root.ScienceContent = {
    LEVELS: LEVELS,
    GUESSES: GUESSES,
    TRANSFERS: TRANSFERS,
    CONCLUSIONS: CONCLUSIONS,
    TAKEAWAYS: TAKEAWAYS,
    SOURCES: SOURCES,
    SCIENCE: SCIENCE
  };
})(typeof globalThis !== 'undefined' ? globalThis : this);
