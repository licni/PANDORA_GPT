# AI_HANDOVER — v0.1

## 架構

- 00_head.html：繁中 HUD、圖鑑、地圖、觸控。
- 01_math.js：矩陣、固定種子、地形函數與浮島地面判定。
- 02_render.js：WebGL2 instanced meshes、程序化天空、水面、霧及發光材質。
- 03_world.js：程序化植被、岩石、珊瑚、浮島、瀑布。
- 04_fauna.js：SpeciesRegistry、42 種定義、共用生物家族網格與程序化動畫。
- 05_app.js：AI 漫遊／休息／追逃、玩家控制、攝影機、UI。

## 限制及下一步

- 此版為 WebGL2 原型，尚未加入 WebGPU。無外部資產或網路依賴。
- 地貌約 1.8 × 1.8 km；非原規劃 8 × 8 km，尚無 Chunk streaming。浮島落地高度判定簡化，沒有完整岩壁、樹木與洞穴碰撞。
- 生物使用參數化家族與幾何網格，非每物種獨立雕刻模型；足部 IK、透明翼膜、水下折射、真實陰影、Bloom、音效及天氣尚未完成。
- 水面透明混合及水下光線為近似；瀑布為幾何與粒子。AI 只具簡化巡遊、追逃，沒有完整食物鏈或捕食結算。
- 騎乘為直接控制生物並顯示簡化乘客；圖鑑可選物種，但未加入旋轉 3D 預覽。地圖為地形示意。第一人稱／第三人稱為基礎版本。
- 畫質選項調整解析度、植被與生物繪製距離；植被採視野及距離裁切，快取可見實例。未實測 60 FPS、行動裝置或不同顯示卡。
- JavaScript 語法檢查及模擬 DOM/WebGL API 的初始化與 7 幀操作切換測試通過（42 種、371 個體，座標有限值）。模擬不會編譯 Shader、驗證 GPU 畫面或量測 FPS；實際瀏覽器尚未驗收。

優先改善：獨立高品質生物網格及步態、碰撞、可降落狀態、實際效能測試、再導入 WebGPU。原始碼修改後執行 build.py 更新 index.html。

## v0.2.0 視覺改善
- 程序化多頻地形及岩石層理，浮島岩柱，分枝樹冠由葉片網格構成，近景蕨類花朵與海草。
- 材質分類、噪聲紋理、背光透光近似、光澤、邊緣光、分層霧、波浪細節。尚無真實陰影與 Bloom，翼膜不具真透明混合。
- 飛行獸、鯨、魟、魚與地面獸採連續輪廓網格；仍有共用骨架、簡化尾部關節、未達概念圖品質。
- 需以 GitHub Actions Chromium 驗證 Shader；真實顯示卡 FPS 尚未驗證。

## v0.3.0 WebGPU
新增 src/01a_webgpu.js：原生 WGSL、GPU instancing、靜態可見實例快取、HDR rgba16float、色調映射及近似 Bloom。共用地形、物種、AI 與操控。初始化失敗時重建 canvas 並回退 WebGL2。CI 分別要求兩個引擎完成首幀與圖鑑操作。尚無陰影貼圖、GPU AI、真實反射折射；硬體 FPS 未實測。

## v0.4.0
WebGPU directional depth shadow map with PCF; HDR post-process depth-neighbor AO approximation; water background refraction and analytic sky reflection; weather haze/flash/rain particles; additional cliffs, arches, ancient trees, fern/flower/kelp meshes, spores, continuous waterfall sheets; creature wing ribs, shell, horns, claws, continuous serpent geometry and GPU deformation; basic flock steering and audio ambience. These are approximations, not full volumetric raymarching or physically accurate ocean. Shadow map uses camera-visible instances only; cave collision and individual sculpted models remain incomplete. GPU compute AI and full IK not implemented. Browser CI pending.

## v0.5.0 圖鑑造型重製
42 種近景曲面模型，依使用者提供的圖鑑設計特徵，遠景保留簡化 LOD。新增浮島、垂直岩柱、海岸發光植物與生物群落。仍為程序化近似，未達概念圖級雕刻及貼圖，瀏覽器畫面尚未驗收。

## v0.6.0 獨立模型資產
八個 GLB 實體檔與 manifest，匯出器修正邊界法線；含 PBR 材質參數與頂點色，節點旋轉動畫，非蒙皮骨架。04b_assets.js 解析本專案 GLB 子集並上傳現有 WebGPU/WebGL2 mesh API，分件動畫與遊戲控制共用原實體。網頁首次啟動後逐一載入，失敗使用原程序化模型。build.py 內嵌模型；GitHub 原始 index.html 另可由同源 assets 載入。未實作一般 glTF 貼圖／骨架匯入與電影級雕刻。 

## Blender 生物發光資產

GLB 使用頂點色及 KHR_materials_emissive_strength；網頁讀取 extras.em / pulseMode，
以 render group 和個體位置錯開動畫。水母類的 tendril0–7 屬於分件；非骨架形變。
Blender 資產產出：`blender -b --python tools/build_blender_fauna.py -- . /path/to/output`。
輸出資料夾給出 .blend、42 GLB 與 manifest，可按需替換專案資產。

## DOT 76 模型整合
最新 Terrain_and_Ruins 包已包含另外兩包全部 GLB，重複檔案 SHA-256 完全一致。保留 76 個原始模型，總 127,800,648 bytes，4,589,388 triangles（資產合計，不是單幀）。42 fauna、12 flora、22 environment；55 個動畫資產，無內嵌影像貼圖或 skin。修正曲面邊界法線、選擇生物立即排隊載入、HUD 模型診斷及 HTTP 瀏覽器驗收腳本。三套 Node 資產測試通過。此環境 Chromium 導覽受管理政策阻擋，因此未完成實際 GPU 畫面驗收。GitHub 尚未接收素材，Windows 發布腳本可在使用者確認後進行普通 commit/push。
