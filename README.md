# 日十活動庫

給加盟主瀏覽的活動參考網站（手機優先），部署在 Netlify，後台使用 Decap CMS。

- 前台：`https://你的網址/`　任何人可看，不能修改
- 後台：`https://你的網址/admin/`　只有被邀請的管理員能登入、新增與編輯活動

## 資料放在哪裡

| 內容 | 位置 |
|---|---|
| 每個活動 | `content/events/*.json`（一個活動一個檔） |
| 文宣價目表 | `content/settings/catalog.json` |
| 前台篩選按鈕（類別、目的） | `content/settings/options.json` |
| 上傳的圖片 | `public/uploads/` |

在後台按「發佈」後，Decap 會把變更存進 GitHub，Netlify 自動重新建置，約 1 分鐘後前台就會更新。

## 第一次上線步驟

1. 這個資料夾推到 GitHub 私人倉庫（Claude 會代為建立）。
2. Netlify → Add new site → Import from GitHub → 選這個倉庫，其餘設定沿用 `netlify.toml`。
3. Netlify 網站設定 → Identity → Enable Identity。
4. Identity → Registration 設為 **Invite only**（只有被邀請的人能登入後台）。
5. Identity → Services → **Enable Git Gateway**。
6. Identity → Invite users → 輸入自己的 Email，收信後點連結設定密碼。
7. 到 `/admin/` 登入即可開始編輯。

## 本機預覽

```
node scripts/build.mjs
cd public && python3 -m http.server 8080
```
