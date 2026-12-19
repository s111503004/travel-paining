# AI 旅行規劃助手（Vercel 線上版）

輸入任何地點、天數、人數、交通方式與興趣，並可指定必去地點，產生省錢、均衡、豪華三種行程與成本明細。

## 結構
- `index.html`：前端網頁（不含任何 API key）
- `api/chat.js`：Vercel Serverless Function，在伺服器端呼叫 Groq，key 存在環境變數 `GROQ_API_KEY`

## 部署
1. 將本資料夾內容放到 GitHub 倉庫。
2. 在 Vercel 匯入該倉庫，於 Environment Variables 新增 `GROQ_API_KEY`（Groq API key）。
3. Deploy 後即可使用，不需在網頁上填 key。

AI 無法使用時，台北、台中、花蓮會自動改用內建資料。價格為估算值，僅供參考。
