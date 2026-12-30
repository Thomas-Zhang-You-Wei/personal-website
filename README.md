# Thomas Chang 個人網站

中英雙語的個人履歷網站。粒子隨著捲動變形成每個專案的主題，各段落有可以操作的小互動。
使用 React 19 與 Vite，粒子以原生 WebGL 繪製，沒有其他執行期套件。

## 更新內容

- 文字與連結：`src/content.jsx`，改完 `zh` 記得同步改 `en`
- 圖片：`src/assets/`；影片與分享預覽圖：`public/`
- 粒子形狀：`src/engine/shapes.js`，順序要和 `src/App.jsx` 的 `SECTIONS` 一致
- 小互動：`src/engine/toys.js`（動畫）與 `src/components/Toys.jsx`（按鈕與說明）

## 開發

```bash
npm install
npm run dev
```

## 部署

推到 `main` 會自動建置並部署到 GitHub Pages。推送前可先跑 `npm run lint` 和 `npm run build`。
