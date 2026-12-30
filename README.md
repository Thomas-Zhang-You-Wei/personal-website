# Thomas Chang 個人網站

React 19 + Vite + Tailwind CSS 的中英雙語個人履歷網站。

## 更新內容

網站上的中英文文字都在 `src/content.jsx`，改完 `en` 記得同步改 `zh`。
圖片放在 `src/assets/`，影片放在 `public/`。

## 開發

```bash
npm install
npm run dev
```

## 部署

推到 `main` 會自動建置並部署到 GitHub Pages。推送前可先跑 `npm run lint` 和 `npm run build`。
