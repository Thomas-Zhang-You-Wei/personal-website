# Thomas Chang 個人網站

React 19 + Vite + Tailwind CSS 的中英雙語個人網站，另有選用的 FastAPI 後端（登入與留言板）。

## 更新內容

網站上的中英文文字都在 `src/content.jsx`，改完 `en` 記得同步改 `zh`。
圖片放在 `src/assets/`，影片放在 `public/`。

## 開發

```bash
npm install
npm run dev
```

要測試登入和留言板，另外啟動後端（第一次先安裝套件）：

```bash
pip install -r backend/requirements.txt
python -m uvicorn backend.main:app --reload
```

## 建置與部署

| 指令 | 用途 | 登入 / 留言板 |
|------|------|------|
| `npm run build` | GitHub Pages（推到 `main` 會自動部署） | 隱藏，因為 Pages 沒有後端 |
| `npm run build:server` | 自架，由 FastAPI 提供網頁 | 顯示 |

自架步驟見 `deploy_windows/DEPLOY_GUIDE.md`，安全修正紀錄見 `SECURITY_FIXES.md`。

推送前可先跑 `npm run lint` 和 `npm run build`。
