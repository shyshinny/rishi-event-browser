# 日十活動庫

給加盟主瀏覽的活動參考網站（手機優先），部署在 Netlify，後台使用 Decap CMS。

- 前台：`https://你的網址/`　任何人可看，不能修改
- 後台：`https://你的網址/admin/`　用 GitHub 帳號登入，只有倉庫管理者能新增與編輯活動

## 資料放在哪裡

| 內容 | 位置 |
|---|---|
| 每個活動 | `content/events/*.json`（一個活動一個檔） |
| 文宣價目表 | `content/settings/catalog.json` |
| 前台篩選按鈕（類別、目的） | `content/settings/options.json` |
| 上傳的圖片 | `public/uploads/` |

在後台按「發佈」後，Decap 會把變更存進 GitHub，Netlify 自動重新建置，約 1 分鐘後前台就會更新。

## 第一次上線步驟

1. Netlify → Add new project → Import an existing project → GitHub → 選 `rishi-event-browser`，其餘沿用預設，按 Deploy。
2. GitHub → Settings → Developer settings → OAuth Apps → New OAuth App
   - Homepage URL：Netlify 給的網址
   - Authorization callback URL：`https://api.netlify.com/auth/done`
   - 建立後複製 Client ID，並產生一組 Client Secret。
3. Netlify 專案 → Project configuration → Access & security → OAuth → Install provider → GitHub，貼上 Client ID 與 Secret。
4. 到 `網址/admin/`，按「使用 GitHub 登入」即可編輯。

只有對這個 GitHub 倉庫有寫入權限的人能登入後台。要讓同事也能編輯，到 GitHub 倉庫 Settings → Collaborators 邀請對方。

## 本機預覽

```
node scripts/build.mjs
cd public && python3 -m http.server 8080
```
