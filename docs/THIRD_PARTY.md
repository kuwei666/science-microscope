# 第三方资源与许可 · V0.3.2

本作品运行时不需要联网，不需要任何第三方 JavaScript 库；所有场景插画都是现场用 Canvas / SVG / CSS 画出来的。

## 图标

- 来源：Lucide Icons v1.96.0（<https://lucide.dev>）
- 许可：ISC License 与部分 Feather 图标的 MIT License
- 使用方式：只把用到的图标路径内联进 `js/icons.js`（没有外链、没有运行时依赖）。V0.3.2 仍为 76 个图标名（沿用 V0.3.1），本版未新增图标。
- 完整许可与 Feather 归属名单：`assets/icons-LICENSE-lucide.txt`
- “车轮”图标为本项目自绘（五根对称辐条），不来自 Lucide；新场景（小车、无人机旋翼、湿球传感器、热天人物、月亮对比等）也为本项目自绘的 SVG/CSS/Canvas。

## 字体

- 字体：Noto Sans SC（正文）与 Noto Serif SC（标题）
- 许可：SIL Open Font License 1.1
- 版权：见 `assets/fonts/NOTICE.txt`。保留字体名称声明与 OFL 全文见 `assets/fonts/OFL.txt`。
- 文件：`assets/fonts/sm-sans.woff2`（252,448 bytes）、`assets/fonts/sm-serif.woff2`（327,720 bytes）
- 制作：用 fontTools 从本机安装的 Noto 可变字体裁剪出作品实际用到的字符子集，WOFF2 格式；CSS 中用 “SM Sans / SM Serif” 作为展示家族名。
- V0.3.2 在最终文案完成后运行了 `python tools/build_fonts.py`：脚本从 `index.html` 与 `js/*.js` 收集到 **872 个候选字符**（其中 17 个是额外补充的 ASCII/特殊符号）；采集到的 856 个实际字符中 **854 个非空白字符全部在字体子集里**。仍有 5 个本机字体未提供、页面未使用的备用符号（↺ ↻ ✔ ✕ ✖）不在字形表中，不影响显示。重建需要本机 Noto 可变字体和 fontTools/brotli；运行时不加载任何在线字体。

## 场景、模型与文案

- 封面、夜空、校园骑行与路人手机、照片条与相邻帧、房间、湿布水滴/热汽、半透明隔热密封箱、夏夜宿舍、朋友圈式模拟对比、路牌退后类比、月亮取景与虚线圈/楼高线、同尺度对比、侧面示意、无人机旋翼、热天人物与两格回顾：全部为本项目用 Canvas / SVG / CSS 现场绘制，不依赖外部图片、照片或视频。V0.3.2 新增场景同样是自绘；没有引入任何第三方插图、音频或视频。
- 所有数学模型、场景插画、界面文案和证据卡内容为本项目原创或改写自任务需求；科学来源另见 `docs/SOURCES.md`。
- 没有使用外部音乐、音效或语音文件；可选朗读只调用浏览器 Web Speech API。

## 许可边界说明

- Lucide 与 Noto 的许可文本保存在 `assets/` 中，随作品再分发时请保留。
- “Noto”是 Google LLC 的商标；本项目只使用其开源字体子集，不暗示 Google 对本作品的认可或参与。
- 本文档不构成法律意见；如用于商业用途，请自行核对各第三方许可的适用要求。
