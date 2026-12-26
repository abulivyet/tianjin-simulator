# 海河漫游 8.1 · 从天津之眼到天津站

用开启硬件加速、支持 WebGPU 的桌面 Chrome 打开「dist/index.html」。请保留 dist 文件夹内的程序、媒体和许可文件。也可用本地静态服务器启动。

## 先走一遍

- 选择古文化街后从南门出发。走过「津门故里」牌楼，沿街北行到天后宫广场。继续到横巷，沿指示牌和铺地穿过张自忠路的人行横道，再到古文化街码头。车辆按信号灯行驶，玩家没有交通碰撞判定。
- 「坐巴士」坐到张自忠路双层观光车的上层。拖动环顾，按 F 或点步行图标退出到公交站。「桥区」切换到意风区、北安桥、大沽桥和金汤桥等入口。点「街景」切回。数字 1 到 6 按当前一排按钮顺序选择。
- 进入地图可直达望海楼教堂、天后宫、过街路口、海河中心广场公园和津塔等处。地标特写从最近的机位开始，点特写按钮可返回先前位置。

- 点「坐游船」从天津之眼上游出发，经永乐桥、金钢桥、狮子林桥、金汤桥、进步桥、北安桥、大沽桥、解放桥，停在天津站与津湾广场之间的下游。简化模型中的航线约 4.45 公里，默认加速演示约 178 秒。暂停时仍可拖动环顾。进度条可拖动，速度可切换为半速、正常和双倍。点地名可以上岸。再按「续航程」保留离船位置和航速，行至终点后可重游。
- 在「意风区」围绕马可波罗广场走一圈。点地图选「自由道」，往东可走到但丁广场。地图也能进入大沽桥的「双拱步道」，沿弧线往前走，看看两座拱如何交错。
- T 为 90 秒空中漫游，沿河从白天转向夜晚。拖动画面或开始移动即可接管。M 地图。G 与 Shift + G 查看 34 个特写。R 阵雨。V 环境声。H 隐藏或恢复界面。相机按钮下载当前画面的 PNG。
- 拖动环视。WASD 或方向键移动，Shift 加速，F 飞行或返回附近的步道，E / Q 升降，触屏可用摇杆。7 环绕附近地标。8 回北安桥全景。9 看津湾广场。0 看世纪钟。减号上解放桥。等号乘摩天轮。
- 画面采用统一场景坐标，可从天津之眼沿岸步行到站前河段。切换机位无需重载。上游保留 #eye 直达入口，#station 可直达下游。#bus 直接乘坐观光车。

## 8.0 取材与建模

- [望海楼教堂资料](https://s.visitbeijing.com.cn/attraction/118524)与[外观参考](https://chinatripedia.com/wanghailou-church-tianjin-ticket-price-opening-hours-location-and-highlights/)用于研究砖石塔楼、拱窗、花窗与侧廊。教堂门前路面与狮子林桥东端连接，后街、绿化和花坛为场景化布置。
- 参考[天津图书馆人文图片库](https://rwtj.tjl.tj.cn/pic/view/type2/88.html)、[古文化街建筑资料](https://www.aatu.com.cn/news/post/1166/)和[北方网资料](https://travel.enorth.com.cn/system/2021/05/20/051401446.shtml)制作南门、天后宫外景、戏楼、商铺和码头。街道主轴参考地图，店铺、摊位、灯笼和码头样式由程序构建。
- 津塔参考 [SOM 的天津环球金融中心项目](https://www.som.com/projects/tianjin-global-financial-center/)和[建筑照片](https://architizer.com/projects/tianjin-global-financial-center/)。按地图弧形轮廓建模，入口雨棚、裙房局部为推估。
- 张自忠路的名称取自本次地图的道路名称层。参考[观光车照片](https://www.trip.com/travel-guide/attraction/tianjin/double-decker-open-top-sightseeing-bus-134048092)表现双层巴士。沿河有两个过街点和 53 辆车，五座桥的车流按各桥坡度设置，天津站补接驳车场、世纪钟西侧环道与进站车道。车辆行驶在分段循环线路，按模拟时序等灯和过街。点「坐巴士」会从该路口放行后开始体验。站名、车牌、各站位置、桥头折返与信号时序仅供演示。
- 街区几何处理只针对原先的填充区。先从可建区域扣除河道、道路、铁路、公园、桥头和已单独建模的地标区域，再按街区方向划分空地。fabric.json 中 1,306 个建筑底面来自裁切简化后的地图轮廓，其中 138 个使用大于 5 米的地图高度，其余估高。另 3,091 个为补出的模型。数字按输出多边形统计，不代表现实楼栋数。所有窗户、材料、屋顶和立面均为示意。
- 常规构建直接使用 fabric.json。checks/extract8.json.gz 是生成街区所用的三层坐标数据。若要重算，可在本目录用安装了 Shapely 2.1.2 和 NumPy 的 Python 3.12 运行 `python3 checks/bake.py`。数据坐标与 route.mjs 一致。checks/banks8.json 保存对应的河岸与桥位。fabric.json 的 build 每项为平面环、高度、内点 x、内点 z、距河岸距离和地图来源标记。道路每项为宽度和平面折线。单位均为米。原数据和派生数据按 ODbL 1.0 提供。
- 现场视觉效果受 GPU、视口、时间影响。地图与漫游机位便于看景，城市模型不能用来导航。暂未覆盖每一条支路、建筑内部、真实交通调度和测绘级碰撞。

## 既有地标与简化范围

公开地图给出路网、岸线与地标的相对位置。桥梁和建筑依照资料与实景照片程序建模，雕塑、立面和招牌为近似表达，未使用照片实景重建。中央城区的街廓、绿化、商铺、车流与船班经过简化，河道以海河主线为主，支流和内街没有全部建出。沿线不可用于导航。

- [天津图书馆地方资料](https://rwtj.tjl.tj.cn/vr/index.html)及[马可波罗广场照片](https://commons.wikimedia.org/wiki/Category:Marco_Polo_Square)用于比对飞翼女神纪念柱、狮首喷泉、塔楼及周围街景。意风区以自由道、民族路和两座广场为主要步行区域。
- [北安桥](https://s.visitbeijing.com.cn/attraction/120542)参考桥柱、乐女与盘龙造型。[金汤桥](https://photo.china.com.cn/2023-10/20/content_116762675.shtml)表现钢桁架、玻璃铺面与回转墩，回转墩的位置为主航道让出余量。桥梁固定闭合。
- [大沽桥设计者论文第 14 节](https://www.engineering.org.cn/engi/EN/1159836308224926569)和[天津本地资料](https://tjtong.enorth.com.cn/system/2009/06/25/004104112.shtml)用于制作倾斜双拱、吊索和两侧弧形步道。桥面坡度和引桥为走路体验略作调整。
- [金钢桥](https://ptmc.tongji.edu.cn/yyljs/article/pdf/199906002)、狮子林桥和[进步桥](https://news.enorth.com.cn/system/2007/08/28/001843947.shtml)主要供沿河和空中观看，未开放桥面行走。可步行的五座桥为永乐桥、金汤桥、北安桥、大沽桥和解放桥。桥下通道、栏杆、家具和行人采用简化碰撞。飞行可穿过建筑，室内及地下空间未建模。

## 河道与两岸

route.mjs 以解放桥为原点，向东为 X 正向，向南为 Z 正向。天津之眼及永乐桥通过刚体变换接入同一坐标系。岸线及道路取自 OpenFreeMap 的 z14 瓦片，x=13524–13526、y=6252–6254。station-roads.json 为主城道路线段，bridgeLife.mjs 控制桥上行人，bridges8.mjs 负责五座桥的车流，traffic8.mjs 负责沿河车辆和过街行人，navigation.mjs 负责桥面、桥下与广场步行。主航线以分段样条和弧长查找表计算船位，船首、相机与船尾水纹共用同一航向。资料来源及地图数据许可见下文。

## 天津站片区参考

- station.mjs 与 forecourt.mjs 根据[天津市建筑设计研究院](https://www.tadi.net.cn/zuopin/p-6CF148.html)和[车站实景](https://finance.sina.com.cn/jjxw/2025-06-21/doc-infausvs3285119.shtml)表现南站房、钟楼与两翼。站名字形、列车、换乘入口和出租车位为近似。
- jiefang.mjs 与 ramps.mjs 参考[桥梁结构资料](https://pubs.cstam.org.cn/data/article/jem/preview/pdf/sylx200903011.pdf)及[桥体照片](https://lyzz.visitbeijing.com.cn/news/detail?id=24381)。引桥、下穿通道随行走需求调整。
- century.mjs 参考[世纪钟资料](https://news.enorth.com.cn/system/2004/11/04/000895611.shtml)和[现场视频](https://vs.cns.com.cn/video/detailTemp/496353.html?id=496353)。表盘外圈浮雕简化为十二个星座符号。世纪钟和天津站钟面基于本机时间换算为北京时间。
- jinwan.mjs 参考[沿河建筑照片](https://news.bjd.com.cn/2025/06/21/11206601.shtml)和[津湾大剧院](https://m.dahepiao.com/venue/venue_64200.html)。红瓦、拱窗、柱廊、弧形立面和夜间灯光采用程序建模。
- bend.mjs、boulevard.mjs、northcity.mjs、hinterland.mjs 负责周边街景。远景参照[意风区](https://www.gooood.cn/urban-renewal-of-tianjin-italian-style-area-by-biad-asa.htm)与[天津图书馆人文图片库](https://rwtj.tjl.tj.cn/pic/index/type2/69.html)。周边楼群、公交候车亭、街道标牌、行人、船班和灯光表演均有创作成分，勿用于实际导航。

## 天津之眼片区参考

- [天津市政府](https://www.tj.gov.cn/sq/yztj/jgtp/202005/t20200520_2468039.html)、[天津市政设计院](https://www.tmedi.com.cn/case.php?page=3&pid=415)及[换舱报道](https://www.thepaper.cn/newsDetail_forward_22497227)用于核对吊舱数、桥轮相对位置以及红蓝配色。
- [新华社航拍](https://k.sina.com.cn/article_1882481753_7034645902000kl4l.html)用于比对双侧桥架、临河体量、钟楼尖顶与岸线。部分照片拍摄于 2019 年，未核验每栋楼当前的商户、招牌和改建情况。
- [大悲禅院正面照片](https://www.dabeichanyuan.com.cn/UploadFiles/2025-04-27/709b0d18-c62e-4808-86bc-b8cf66cafb09.jpg)和[天津日报山门竣工报道](https://news.enorth.com.cn/system/2007/11/07/002284439.shtml)用于核对山门宽 16.5 米、进深 6.5 米，檐下彩画、三匾和莲花纹按可见造型近似。庭院植被与后殿细节为推定。
- [酒店官网](https://www.ihg.com/holidayinn/hotels/us/en/tianjin/tsncr/hoteldetail)、[酒店照片](https://www.1000meetings.com.sg/meeting-destination/15579/holiday-inn-tianjin-riverside/)和[门前实景](https://www.booking.com/hotel/cn/holiday-inn-tianjin-riverside.html)参考塔楼转角、竖向分格、绿色标识、门廊尺度。前场交通与灯光为场景演绎。
- [海河游船](https://www.sohu.com/a/533653658_99924085)、[码头外观](https://you.ctrip.com/sight/tianjin154/56364.html)和[出租车照片](https://ruqintravel.com/china-destination-guides/how-to-visit-tianjin/)参考玻璃船舱、白色栏杆和青绿银色车身。船名、车牌、时钟读数与班次均为模拟。
- 本地 open map 数据以轮心投影为原点，坐标单位为米。码头与同名公交站分别按两处地图位置构建。滨水阶梯、路牌、上桥和登船路径为体验需要做了简化。模型为程序生成，不包含参考照片贴图。

## 其他造型依据

- [北京周报的天津之眼夜景](https://www.bjreview.com/Photo_Gallery/Welcome_to_tianjin/)和[灯光提升案例](https://cntn.com.cn/sys-nd/1484.html)用于核对双侧倒 Y 支架、辐条、轮缘红白三角灯带和桥下桁架。
- [酒店外观参考](https://www.tripadvisor.cn/Hotel_Review-g311293-d1231043-Reviews-Holiday_Inn_Tianjin_Riverside_by_IHG-Tianjin.html)。根据地图多边形计算酒店中心、朝向，照片估算玻璃分格、发光招牌、裙房和商场轮廓。
- [天津政务网的山门照片](https://www.tj.gov.cn/sq/yztj/jgtp/202005/t20200520_2468033.html)、[门额资料](https://www.visitbeijing.com.cn/article/4NPkfTfrkzI?device=amp)、[寺院介绍](https://www.dabeichanyuan.com.cn/dbcy/syjs/15.shtml)。参考山门、石狮和广场布局。门额按传统右起排列，字体为近似模拟。
- 照片仅作观察参考。街面、灯牌、住宅、植被、人流、夜间光色等均为程序建模的示意。禅院仅表现外景，未测绘院内空间。旧版单独保留。

## 引擎与检查

沿用 Toronto 的 Geo、Player、材质与建模工具以及 PlayCanvas 的 WebGPU 设备和相机。engine.mjs 与 WGSL 完成几何上传、视锥筛选、阴影、镜像、河水与雨天反光渲染。街区、地图、摄影机、船道与步行范围为本地改编。未启用多伦多全城交通调度。

- node checks/geometry.cjs 检查顶点、法线、矩阵与场景规模。
- node checks/walk.cjs 使用实际 Player 输入，测试双向过桥、穿过桥下、广场和两岸长距离步行。
- node checks/drive.cjs 检查桥面车距、坡道与观光巴士座位轨迹。
- node checks/voyage.cjs 每隔半米检查航线连续性、河岸距离与桥位。
- node checks/closeups.cjs 以离线 Chrome 检查地图、机位、触控、屏幕尺寸及不重载跨区。node checks/river.cjs 抽帧检查自动航拍和船头视角。
- node checks/angles.cjs 与 node checks/gallery.cjs 依次生成六景预览。同级目录有 v7 时，在这两条命令前分别加 `VS=1` 可生成双版本对照页。node movie.cjs 录制程序内画面和环境声，node checks/verify_movie.cjs 抽查视频。视频为选段，镜头间会切换视角和河段。

## 范围和资料

天津之眼和永乐桥为程序化近似模型。参考[天津政务网](https://www.tj.gov.cn/sq/yztj/jgtp/202005/t20200520_2468039.html)的外观和 48 个座舱信息。码头、夜市和桥体细节为创作，未按工程图测绘。天津之眼近区沿用 7 组建筑轮廓和高度。中下游另有本版的街区数据。场景和街道均不应当用于导航。

map.json、buildings.json 由 OpenFreeMap 的 20261220_080001_pt 数据生成，z14，x=13524/13525，y=6252/6253。河道手工简化，路网用于小地图和街道布局参考。本仓库分发生成后的数据与街区重算输入。数据及其衍生数据库按 ODbL 1.0 提供。
[OpenFreeMap](https://openfreemap.org/) · [© OpenMapTiles](https://openmaptiles.org/) · [© OpenStreetMap contributors](https://www.openstreetmap.org/copyright) · [ODbL](https://opendatacommons.org/licenses/odbl/1-0/)

## 构建和许可

[Based on Toronto by Houssam Haidar](https://github.com/hhaidar/toronto-simulator/tree/473a7c48f667218ecf96937d62ced18e2529701c)。2026-12-26，开源探物。与原作者无隶属关系。本改编程序适用 Toronto Simulator License 1.0，仅限非暴力用途，无担保。见 LICENSE、NOTICE 与 dist/license.txt。PlayCanvas、Earcut 保留各自许可。

源码包包含本版需要的上游模块。macOS 下使用 Node.js 24 和 zip。在解压目录执行 npm ci --ignore-scripts，再执行 npm run build。无需原项目的完整数据包。QA 和录屏另需 Playwright、Sharp 和本机 Chrome。检查脚本均在解压后的源码根目录运行。
