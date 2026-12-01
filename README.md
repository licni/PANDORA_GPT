# PANDORA GPT — 異星生態漫遊

生態與光影版 v0.4.0：不需伺服器、CDN 或外部模型的單檔 WebGPU 3D 原型（WebGL2 備援）。概念來自潘朵拉式異星生態，非官方遊戲。

線上網址：https://licni.github.io/PANDORA_GPT/ （須完成 Pages 設定及部署）。

已加入 GitHub Actions 自動打包、瀏覽器測試與發布流程。若 Pages 尚未啟用，在 Settings → Pages → Source 選 GitHub Actions，再執行 Publish PANDORA to GitHub Pages。亦可下載 index.html，以支援 WebGL2 的瀏覽器開啟。

## 操作

- WASD 移動，滑鼠轉向（點畫面鎖定，Esc 釋放），Shift 加速。
- Space 跳躍／上升／上浮，Q 下降，Ctrl 減速。
- B 生物圖鑑：選擇化身或騎乘；R 瞄準化身，E 騎乘／下座騎，X 返回探索者。
- V 切換第一／第三人稱，C 自由飛行，滾輪調整視距，M 地圖。
- N 日夜，F 照明，H 隱藏 HUD，1–9 跳至景點。
- 觸控：方向鍵、拖曳視角與動作鍵。

## 內容

同一座標系中的森林、浮島瀑布、山丘峽谷、海岸、珊瑚與海床。程序化天空、植被與 42 種生物定義，含可騎乘與化身系統。此為初版，模型共用運動家族，並非電影級成品。詳見 AI_HANDOVER.md。

## 建置

`python build.py`，僅需 Python 3，輸出 index.html。

WebGPU 為預設渲染器，支援 HDR 中間緩衝、色調映射、近似 Bloom、植被微風動畫。若初始化失敗自動退回 WebGL2；加上 `?renderer=webgl2` 可手動指定。HUD 顯示實際引擎。

T 切換晴朗／霧／雨／雷雨；音效按鈕啟用程序化環境音。WebGPU 新增陰影貼圖、深度遮蔽近似及水面折射。

圖鑑造型版 v0.5.0：按 5 到海岸全景，按 B 選物種化身。

## GLB 模型資產 v0.6.0
`assets/models/` 包含八個獨立、可編輯的 glTF 2.0 GLB 模型，含頂點色、PBR 材質參數、發光材質、分件旋轉動畫。可用 Blender 匯入。近景自動使用 GLB，遠景保留 LOD。`node tools/export-models.cjs` 可重新輸出，`python build.py` 將 GLB 嵌入單一 HTML。模型是依圖鑑手工設計程序化曲面，尚非完整骨架蒙皮或照片級 4K PBR 貼圖。 

## 生物發光細節版

42 種 GLB 已更新：發光觸鬚、翼膜神經紋、骨甲光點及生理脈動。
網頁用分組相位模擬擺動和脈動；WebGPU 帶泛光，WebGL2 使用較簡化的發光顯示。
本機執行 Start_Pandora.cmd；或用 `python3 build.py --web` 加本機 HTTP 伺服器。
`node tests/blender-assets.cjs` 會驗證全部 GLB 與網頁讀取器。

## 發光花園版

12 個可編輯植物／珊瑚資產已放入 assets/models。按 G 或「花園巡遊」，依序查看巨木森林、
潮線花草、淺海礁和深海煙囪珊瑚。按 N 看日夜差異。森林孢子飄散；葉片和花瓣受風擺動，
海藻和海葵觸手則隨水流擺動。高細節模型只在視點附近按需載入。
驗證：node tests/garden-assets.cjs（全部 GLB、四處棲地及場景繪製資料）。

## 地景遺跡版
在「地景巡遊 J」可輪流探索 6 處新佈景；M 地圖可直接選景點。
本批 22 個 GLB 含巨木、根橋、菌菇倒木、岩柱、瀑布溪流、潮池浮木、
肋骨沉船、鏽錨、沉沒貨櫃、植被覆蓋的機甲、遺跡門與熱泉。
流水及熱泉微粒為場景動態效果，環境模型只在景點附近按需載入。
測試：node tests/world-assets.cjs。資產生成：blender -b --python tools/build_blender_world_props.py -- tools/build_blender_fauna.py ./world-output

## DOT 76 模型整合版
- 已匯入 42 種生物、12 種植物／珊瑚、22 種環境／遺跡模型，模型按距離載入，遠景保留簡化網格。
- `B` 選擇生物，`G` 花園巡遊，`J` 地景巡遊。HUD 顯示載入與當前提交繪製的 GLB 物種數量。
- 本機執行 `Start_Pandora.cmd`（需要 Python 3）。網頁版以 HTTP 取得 GLB，不要直接雙擊 `index.html`。
- `python build.py` 或 `python build.py --web` 生成網頁版；`--standalone` 才內嵌全部模型，約 170 MB，請勿提交此大型 HTML。
- Windows 整合包內可執行 `Publish_Pandora.cmd`，確認後將素材與原始碼提交至原儲存庫 main。需要 Git for Windows、儲存庫寫入權限及 Git 使用者設定。腳本在原始分支變更時停止，不強制推送。
- CI 先驗證全部 GLB，再以 HTTP 測試兩種渲染引擎、三類資產的繪製提交與巡遊操作。
- 76 個原始 GLB 均保持原檔。模型使用頂點色和 PBR 材質參數／發光，沒有內嵌影像貼圖或蒙皮骨架。
