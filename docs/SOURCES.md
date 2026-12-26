# 科学资料来源与核实记录

核实日期：2026-12-25（Asia/Shanghai）。以下页面/记录均由 AI 助手在这次修订中访问、查阅与比对；链接都是可点击的原始出处。作品不自动请求这些页面——离线游玩不需要网络。

**V0.3.2 说明（2026-12-26）：** 大众科普版没有改动 `model.js` 的公式、模型参数与来源；本文件的核实记录沿用 V0.3/V0.3.1。V0.3.2 把术语和参数收进“想知道为什么？”抽屉，并在主流程新增生活类比、动画与预留作者署名，均属表达与界面调整，不是新的科学实测。

> 模型用来讲清机制；文献用来核对事实与边界。模型里被选定的教学参数（如 UA = 1.2 W/K、18 m 高楼、1.98° 月仰角）不是从这些论文里抄来的实测，作品在“科学原理”和本文件末尾明确说明了这一点。

## 1 · 车轮与频闪/采样

### Purves, Paydarfar & Andrews (1996), *The wagon wheel illusion in movies and reality*

- 链接：<https://doi.org/10.1073/pnas.93.8.3693>（Europe PMC 摘要记录：<https://europepmc.org/articles/PMC39674>）
- 出处：*Proceedings of the National Academy of Sciences of the USA* 93(8), 3693–3697. PMID 8622999.
- 原文摘要（Europe PMC）：> “Wheels turning in the movies or in other forms of stroboscopic presentation often appear to be rotating backward. Remarkably, a similar illusion is also seen in continuous light.”
- 用来支持：影片或频闪呈现中，车轮常看起来倒转；连续光里也有类似错觉；运动知觉可能按一系列视觉片段处理。
- 本作的使用：第 1 关的“红标记揭示真实 45°、相邻辐条 −27°”与逐帧/帧率实验来自本作自己的几何模型。该论文提供的是现象依据，不是本关数值的出处。
- 核实：Europe PMC REST 记录（标题、作者、卷期页、PMID、摘要）；未把论文全文的未核实细节写入作品。

## 2 · 湿球温度与湿布传感器

### Roland Stull (2011), *Wet-Bulb Temperature from Relative Humidity and Air Temperature*

- 链接：<https://doi.org/10.1175/JAMC-D-11-0143.1>
- 出处：*Journal of Applied Meteorology and Climatology* 50(11), 2267–2269.
- 原摘要（Crossref）：> “An equation is presented for wet-bulb temperature as a function of air temperature and relative humidity at standard sea level pressure. It was found as an empirical fit using gene-expression programming. This equation is valid for relative humidities between 5% and 99% and for air temperatures between −20° and 50°C, except for situations having both low humidity and cold temperature. Over the valid range, errors in wet-bulb temperature range from −1° to +0.65°C, with mean absolute error of less than 0.3°C.”
- 用来支持：本作 `wetBulbTemperature()` 的经验公式与适用范围；“湿布传感器”在 32.0°C/50% RH 时约 24.0°C、39.0°C/80% RH 时约 35.8°C 的计算。
- 边界：公式适用于标准海平面气压；它是经验拟合。作品把湿布当“理想湿球”的示意，不把结果当作人体实测或医学建议。真实人体散热受风速、出汗率、衣物、健康、日照等影响。

## 3 · 风扇：让人凉快，但不是给房间降温

### U.S. Department of Energy, Office of Indian Energy — *Energy-Saving Hacks To Beat the Summer Heat*

- 链接：<https://www.energy.gov/indianenergy/articles/energy-saving-hacks-beat-summer-heat>
- 页面原文（核实）：> “In the absence of air conditioning, fans, both window and ceiling, can provide some relief from the heat. Bear in mind that fans do not generate cool air; they only move existing air, making humans feel cooler by evaporating moisture from your skin.”
- 用来支持：“风扇不制造冷空气；它只是移动空气，靠皮肤水分蒸发让人感到更凉。”
- 注意：美国能源部页面本身是面向家庭的节能建议，不是本作房间模型的参数来源。

### U.S. Centers for Disease Control and Prevention — *Heat and People without Air Conditioning*

- 链接：<https://www.cdc.gov/heat-health/risk-factors/heat-and-low-income.html>
- 页面原文（核实，页面更新 2024，审阅 2024-06-25）：> “Don't rely solely on fans to keep you cool. While electric fans might provide some comfort, when temperatures are really hot, they won't prevent heat-related illness.”
- 用来支持：新情境里“39°C、很闷时只靠风扇不一定安全”的防暑提醒；页面还建议多喝水、在空调场所待一会儿、出现热病症状立即就医。
- 本作没有把“39°C、80% RH”当作一次真实的天气事件或临床数据；它是为了说明模型边界而设的示意参数。

### World Health Organization — *Heatwaves: How to stay cool*

- 链接：<https://www.who.int/news-room/questions-and-answers/item/heatwaves-how-to-stay-cool>
- 页面原文（核实）：
  > “Use electric fans only when temperatures are below 40 ˚C. In temperatures above 40 ˚C fans will heat the body.”
  > “Electric fans may provide relief, but when the temperature is above 35 ˚C, may not prevent heat-related illness. It is important to drink fluids.”
- 用来支持：高温天气下电风扇的适用边界；为什么作品不说“有风就一定安全”。

## 4 · 月亮的大小、距离和透视

### NASA NSSDC — *Moon Fact Sheet*

- 链接：<https://nssdc.gsfc.nasa.gov/planetary/factsheet/moonfact.html>（最后更新 2024-01-11）
- 页面数据（核实）：Volumetric mean radius = 1737.4 km；Semimajor axis = 0.3844 × 10⁶ km（384,400 km）；Apparent diameter at mean opposition = 1896 arcsec（页面也给出 378,000 km 处的值）。
- 用来支持：`MOON.moonRadiusKm = 1737.4`、`MOON.moonDistanceKm = 384400`，以及用 `2 atan(R/D)` 算出的约 0.518° 平均角直径。
- 交叉核对：NASA Science *Moon Facts*（<https://science.nasa.gov/moon/facts/>）也写明平均距离约 238,855 英里（384,400 公里）。NASA 的数值是平均值，真实地月距离在 35.7 万–40.7 万公里间变化；本作使用平均值并明确是模拟。

### 佳能（中国）— *EOS 数码相机使用攻略 · 拍摄技巧篇 03*

- 链接：<https://m.canon.com.cn/special/ds_abcbook/tips03.html>
- 页面原文（核实）：“广角镜头透视夸张，强化距离感，远摄镜头与其相反，是压缩透视，减弱前后景物的距离感。”；“远摄镜头的特点就是焦距长，一般100-300mm的焦距就能大幅拉近远处被摄体。”
- 用来支持：“长焦压缩/透视”是可观察的摄影现象；本作进一步用几何模型解释为：相对大小随拍摄位置改变，焦距把画面上所有视角同倍放大。
- 注意：网站是厂商的摄影教程，不是光学测量标准；本作的数值来自 `js/model.js` 的针孔投影公式。

## 5 · 本作自己计算的量（不是文献直接给出的）

以下是**模型**，不是引用来的“实测数据”；详细公式、参数和适用范围在作品各关的“科学原理”弹层与本目录 `TEST_REPORT.md` 中。

- 车轮：5 根相同辐条，图案周期 72°；1.00 圈/秒 + 8 帧/秒 → 真实每帧 45°，等价 −27°，看到 −0.60 圈/秒；30 帧/秒 → +1.00 圈/秒；5 帧/秒 → 看似静止。无标记车轮没有不对称螺栓，运动部分严格按 72° 重复。
- 风扇：绝热理想箱（双层隔热壁、箱壁不传热；内部只有空气、风扇和温度计，没有窗/家具/植物）：45 W × 20 分钟，初始 30.0°C → 32.0°C（约 +2.0°C）。**这是理想箱的模拟，不是普通房间实测。**
- 普通房间近似（开窗一步）：**只使用空气热容，另加恒定 UA 项**；未计入家具和墙体的热容。墙传热 UA=1.2 W/K，换气 4 次/小时，室外 26.0°C，从 32.0°C 开始，关窗 33.7°C、开窗 28.6°C；如果室外 38.0°C，开窗反而到约 37.6°C。参数是为讲清机制而选定的教学参数。
- 湿布传感器：Stull 湿球式，32.0°C、50% RH → 湿布约 24.0°C；39.0°C、80% RH → 约 35.8°C。前者是示意，不是人体实测；后者只是说明“很热很闷时蒸发降温更弱”的边界。
- 月亮：半径 1737.4 km、距离 384400 km、18 m 楼；机位 600 m → 2.4 km；**全画幅等效焦距** 210 → 600 mm；36×24 mm 全画幅传感器；光轴仰角 1.10°、月心仰角 1.98°；用针孔投影作图。首屏/猜/最终 explain 的竖拍构图把同一传感器旋转为 24×36 mm，投影公式和角度参数不变。月/楼视角比从约 30.1% 到 120.5%，约 4.0 倍、增加约 90 个百分点（不是“增长 90%”）。

## 6 · 没做到 / 没核实的事

- 没有做真实房间温度实验、没有做人体热舒适或中暑实验，也没有做真实摄影测量；不要把这些模拟当作实测证书。
- 没有访问或引用任何需要登录、付费墙后的原文全文；能核实的是摘要/元数据和公开页面文本，均已在这里写明出处与日期。
- 2026-12-25 查到的页面内容可能会更新；若来源变化，以原始页面/论文为准。
- 本文件不构成医疗建议。高温天气请按当地公共卫生部门与医生的建议行动。
