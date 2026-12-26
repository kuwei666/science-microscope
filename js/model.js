/*!
 * 科学显微镜：看见真相 · V0.3.2 数学模型
 * 无第三方依赖；浏览器和 Node.js 均可使用。
 *
 * 所有界面上显示的数值都由本文件实时计算，不存放“预设结果”。
 * 每个模型都只为讲清机制而设计，是模拟，不是实测。
 */
(function (root, factory) {
  var api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  if (root) root.ScienceModel = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  var DEG = Math.PI / 180;

  function wrapToSymmetric(angleDeg, periodDeg) {
    var half = periodDeg / 2;
    return ((((angleDeg + half) % periodDeg) + periodDeg) % periodDeg) - half;
  }

  /* ------------------------------------------------------------------ *
   * 01 车轮倒转
   * 五根相同的辐条：图案每 360° / 5 = 72° 重复一次。
   * 摄像机每隔 1/fps 秒只记录一帧，所以每帧的相位差先取模 72°，
   * 再取最接近 0 的等价角，这就是人眼看到的“最短位移”方向。
   * marker 实验给一根辐条贴红色标记：真实向前 45°，相邻辐条却比上一张
   * 的红标记退了 27°，所以拿掉标记后就极容易认错。
   * ------------------------------------------------------------------ */
  var WHEEL = Object.freeze({
    spokes: 5,
    actualRps: 1,
    halfRps: 0.5,
    fpsOptions: [5, 8, 30],
    rpsOptions: [0.5, 1.0],
    frameFps: 8,
    frameStepDeg: 45,
    frameAliasDeg: -27,
    transfer: Object.freeze({ rps: 15, fps: 30, spokes: 2 })
  });

  function wheelAlias(actualRps, fps, spokes) {
    if (!isFinite(actualRps) || actualRps < 0) throw new RangeError('actualRps 必须是非负有限数');
    if (!isFinite(fps) || fps <= 0) throw new RangeError('fps 必须是正有限数');
    spokes = spokes == null ? WHEEL.spokes : spokes;
    if (!isFinite(spokes) || spokes < 2) throw new RangeError('spokes 必须是不小于 2 的有限数');

    var spacingDeg = 360 / spokes;
    var actualStepDeg = actualRps * 360 / fps;
    var aliasStepDeg = wrapToSymmetric(actualStepDeg, spacingDeg);
    var apparentRps = aliasStepDeg * fps / 360;

    return {
      actualRps: actualRps,
      fps: fps,
      spokes: spokes,
      spacingDeg: spacingDeg,
      actualStepDeg: actualStepDeg,
      aliasStepDeg: aliasStepDeg,
      apparentRps: apparentRps,
      apparentRpm: apparentRps * 60,
      direction: apparentRps > 1e-12 ? 'forward' : apparentRps < -1e-12 ? 'backward' : 'still'
    };
  }

  function wheelDirectionText(result) {
    var amount = Math.abs(result.apparentRps).toFixed(2);
    if (result.direction === 'forward') return '正转 +' + amount + ' 圈/秒';
    if (result.direction === 'backward') return '倒转 −' + amount + ' 圈/秒';
    return '看似静止';
  }

  /* ------------------------------------------------------------------ *
   * 02 风扇
   * 第一步是明确标出的“理想绝热箱”：双层隔热壁不传热，内部只有空气、风扇和温度计
   * （没有窗、家具或植物）。两种模型都只使用空气热容。
   *   C dT/dt = Pfan,  C = rho × V × cp
   * 所以 20 分钟升温全部来自电功变成的热。
   *
   * 开窗一步换回“普通房间近似”：只使用空气热容，另加恒定墙传热 UA 与换气；
   * 没有家具、墙体的热容项。
   *   C dT/dt = UA(Tout − T) + Hv(Tout − T) + Pfan
   * 换气导热 Hv = rho × cp × qv。
   *
   * 湿布传感器用 Stull (2011) 的湿球温度经验式：
   *   Tw = T atan(0.151977 sqrt(RH+8.313659)) + atan(T+RH)
   *        − atan(RH−1.676331) + 0.00391838 RH^1.5 atan(0.023101 RH) − 4.686035
   * 适用范围：5%—99% RH、−20—50°C（低湿且低温除外），平均绝对误差 <0.3°C。
   * ------------------------------------------------------------------ */
  var FAN = Object.freeze({
    roomLengthM: 3,
    roomWidthM: 3,
    roomHeightM: 2.5,
    airDensityKgM3: 1.18,
    airCpJkgK: 1005,
    envelopeUAWPerK: 1.2,
    initialTempC: 30.0,
    fanElectricalPowerW: 45.0,
    observationMinutes: 20,
    openOutdoorC: 26.0,
    windowAchPerHour: 4.0,
    sensorRelativeHumidity: 50.0,
    heatRiskAirC: 39.0,
    heatRiskRh: 80.0
  });

  function roomVolumeM3() {
    return FAN.roomLengthM * FAN.roomWidthM * FAN.roomHeightM;
  }

  function airHeatCapacityJPerK() {
    return FAN.airDensityKgM3 * roomVolumeM3() * FAN.airCpJkgK;
  }

  function positiveMinutes(minutes) {
    if (!isFinite(minutes) || minutes < 0) throw new RangeError('minutes 必须是非负有限数');
  }

  // 理想绝热箱：UA = 0，箱内只有空气、风扇和温度计。不是普通房间实测。
  function idealBoxTemperature(options) {
    options = options || {};
    var minutes = options.minutes == null ? FAN.observationMinutes : options.minutes;
    positiveMinutes(minutes);
    var fanOn = !!options.fanOn;
    var initial = options.initialC == null ? FAN.initialTempC : options.initialC;
    var power = options.fanPowerW == null ? FAN.fanElectricalPowerW : options.fanPowerW;
    if (!isFinite(initial) || !isFinite(power) || power < 0) throw new RangeError('初温或功率不合法');
    return initial + (fanOn ? power * minutes * 60 / airHeatCapacityJPerK() : 0);
  }

  function windowVentilationConductanceWPerK(achPerHour) {
    achPerHour = achPerHour == null ? FAN.windowAchPerHour : achPerHour;
    if (!(achPerHour >= 0)) throw new RangeError('achPerHour 不能为负');
    var flowM3PerSec = roomVolumeM3() * achPerHour / 3600;
    return FAN.airDensityKgM3 * FAN.airCpJkgK * flowM3PerSec;
  }

  // 普通房间近似：只使用空气热容，有恒定墙传热 UA，可选择是否开窗换气；未计家具/墙体热容。
  function roomTemperature(options) {
    options = options || {};
    var minutes = options.minutes == null ? FAN.observationMinutes : options.minutes;
    positiveMinutes(minutes);
    var fanOn = options.fanOn == null ? true : !!options.fanOn;
    var initial = options.initialC == null ? idealBoxTemperature({ fanOn: true }) : options.initialC;
    var outdoor = options.outdoorC == null ? FAN.openOutdoorC : options.outdoorC;
    var ach = options.achPerHour == null ? 0 : options.achPerHour;
    var power = options.fanPowerW == null ? FAN.fanElectricalPowerW : options.fanPowerW;
    if (!isFinite(initial) || !isFinite(outdoor) || power < 0) throw new RangeError('初温或室外温度不合法');
    var totalH = FAN.envelopeUAWPerK + (ach > 0 ? windowVentilationConductanceWPerK(ach) : 0);
    var equilibrium = outdoor + (fanOn ? power : 0) / totalH;
    var decay = Math.exp(-totalH * minutes * 60 / airHeatCapacityJPerK());
    return equilibrium + (initial - equilibrium) * decay;
  }

  // Stull (2011), J. Appl. Meteorol. Climatol. 50(11), 2267–2269.
  function wetBulbTemperature(airC, rhPercent) {
    if (!isFinite(airC) || airC < -20 || airC > 50) throw new RangeError('airC 需在 −20—50°C 内');
    if (!isFinite(rhPercent) || rhPercent < 5 || rhPercent > 99) throw new RangeError('RH 需在 5—99% 内');
    return airC * Math.atan(0.151977 * Math.sqrt(rhPercent + 8.313659)) +
      Math.atan(airC + rhPercent) -
      Math.atan(rhPercent - 1.676331) +
      0.00391838 * Math.pow(rhPercent, 1.5) * Math.atan(0.023101 * rhPercent) -
      4.686035;
  }

  function sensorTemperatures(options) {
    options = options || {};
    var air = options.airC == null ? idealBoxTemperature({ fanOn: true }) : options.airC;
    var rh = options.rhPercent == null ? FAN.sensorRelativeHumidity : options.rhPercent;
    return { dryC: air, wetC: wetBulbTemperature(air, rh), airC: air, rhPercent: rh };
  }

  /* ------------------------------------------------------------------ *
   * 03 巨大月亮
   * 小孔成像：tan(视角) = 物体尺度 / 距离。
   * 月亮平均距离约 38.44 万公里，平均半径约 1737.4 km；楼房 18 m。
   * 焦距只把整个画面等比例放大；后退才会改变楼房与月亮的比例。
   * ------------------------------------------------------------------ */
  var MOON = Object.freeze({
    moonRadiusKm: 1737.4,
    moonDistanceKm: 384400,
    buildingHeightM: 18.0,
    nearDistanceM: 600.0,
    farDistanceM: 2400.0,
    sensorWidthMm: 36.0,
    sensorHeightMm: 24.0,
    focalBaseMm: 210.0,
    focalTeleMm: 600.0,
    aimElevationDeg: 1.10,
    moonElevationDeg: 1.98
  });

  function moonAngularDiameterDeg() {
    return 2 * Math.atan(MOON.moonRadiusKm / MOON.moonDistanceKm) / DEG;
  }

  function buildingAngularHeightDeg(distanceM, heightM) {
    if (!isFinite(distanceM) || distanceM <= 0) throw new RangeError('distanceM 必须为正');
    heightM = heightM == null ? MOON.buildingHeightM : heightM;
    if (!isFinite(heightM) || heightM <= 0) throw new RangeError('heightM 必须为正');
    return Math.atan(heightM / distanceM) / DEG;
  }

  function moonSceneMetrics(distanceM, focalMm) {
    if (!isFinite(distanceM) || distanceM <= 0) throw new RangeError('distanceM 必须为正');
    if (!isFinite(focalMm) || focalMm <= 0) throw new RangeError('focalMm 必须为正');

    var moonAngle = moonAngularDiameterDeg();
    var buildingAngle = buildingAngularHeightDeg(distanceM);
    var halfVFov = Math.atan(MOON.sensorHeightMm / (2 * focalMm));
    var aim = MOON.aimElevationDeg * DEG;

    // 屏幕上的实际投影高度（以画幅高度为 1）。月亮按完整角直径精确投影。
    var moonTop = MOON.moonElevationDeg + moonAngle / 2;
    var moonBottom = MOON.moonElevationDeg - moonAngle / 2;
    var moonProjected = focalMm / MOON.sensorHeightMm * (
      Math.tan(moonTop * DEG - aim) - Math.tan(moonBottom * DEG - aim)
    );
    var buildingProjected = focalMm / MOON.sensorHeightMm * (
      Math.tan(buildingAngle * DEG - aim) + Math.tan(aim)
    );

    return {
      distanceM: distanceM,
      focalMm: focalMm,
      moonAngularDeg: moonAngle,
      buildingAngularDeg: buildingAngle,
      ratio: moonAngle / buildingAngle,
      ratioPercent: 100 * moonAngle / buildingAngle,
      hFovDeg: 2 * Math.atan(MOON.sensorWidthMm / (2 * focalMm)) / DEG,
      vFovDeg: 2 * halfVFov / DEG,
      moonHeightFraction: moonProjected,
      buildingHeightFraction: buildingProjected,
      magnificationVsBase: focalMm / MOON.focalBaseMm
    };
  }

  function moonRatioChange() {
    var near = moonSceneMetrics(MOON.nearDistanceM, MOON.focalBaseMm);
    var far = moonSceneMetrics(MOON.farDistanceM, MOON.focalBaseMm);
    return {
      nearPercent: near.ratioPercent,
      farPercent: far.ratioPercent,
      factor: far.ratio / near.ratio,
      percentagePoints: far.ratioPercent - near.ratioPercent
    };
  }

  function formatTemp(tempC) {
    return tempC.toFixed(1) + '°C';
  }

  function formatSigned(num, digits) {
    digits = digits == null ? 2 : digits;
    var n = Number(num);
    if (Math.abs(n) < 0.5 * Math.pow(10, -digits)) return '0.' + '0'.repeat(digits);
    return (n > 0 ? '+' : '−') + Math.abs(n).toFixed(digits);
  }

  return {
    DEG: DEG,
    WHEEL: WHEEL,
    FAN: FAN,
    MOON: MOON,
    wrapToSymmetric: wrapToSymmetric,
    wheelAlias: wheelAlias,
    wheelDirectionText: wheelDirectionText,
    roomVolumeM3: roomVolumeM3,
    airHeatCapacityJPerK: airHeatCapacityJPerK,
    idealBoxTemperature: idealBoxTemperature,
    roomTemperature: roomTemperature,
    windowVentilationConductanceWPerK: windowVentilationConductanceWPerK,
    wetBulbTemperature: wetBulbTemperature,
    sensorTemperatures: sensorTemperatures,
    moonAngularDiameterDeg: moonAngularDiameterDeg,
    buildingAngularHeightDeg: buildingAngularHeightDeg,
    moonSceneMetrics: moonSceneMetrics,
    moonRatioChange: moonRatioChange,
    formatTemp: formatTemp,
    formatSigned: formatSigned
  };
});
