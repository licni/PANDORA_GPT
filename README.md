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
