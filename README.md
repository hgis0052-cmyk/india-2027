# 均大♾️姿大 INDIA 2027｜私人雲端旅行 App

兩人私用的旅行 App。V9.0 起從單一 HTML 改為：程式在這個倉庫、部署在 Vercel、資料在 Supabase（需要登入）。

- 正式網址：https://india-2027.vercel.app（登入後才載入 App；兩支手機的資料會自動同步，目前標示為試用）
- 這個倉庫是公開的，所以任何私人資料都不能放進來；CI 與 Vercel 建置都會自動檢查。

## 最重要的規則

- **私人資料不進這個倉庫。** 出生資料、星盤與依星盤寫成的內容、訂位（航班、住宿、已付金額）只放在本機的 `private/`（已列入 `.gitignore`），之後搬進 Supabase，登入後才讀得到。
- **公開部署的檔案不含私人資料。** `npm run build` 會檢查 `dist/`，發現私人資料就停止建置。
- **不刪資料、不覆蓋較新的資料。** 資料庫沒有刪除權限；修改必須帶版本號，雲端較新時改存成衝突，兩個版本都保留。

## 結構

| 路徑 | 內容 |
| --- | --- |
| `src/template.html` | 頁面外殼與樣式，程式插在 `@@APP@@` |
| `src/app/order.json` | 程式組合順序 |
| `src/app/base/` | 原本單一頁面的基礎程式，依區段分檔（57 個） |
| `src/app/modules/` | V8.0 之後的功能模組（52 個） |
| `src/app/init.js` | 啟動程式 |
| `src/boot/boot.js` | 雲端版啟動程式：登入、讀取空間、下載私人內容、組合並執行 App、第一次匯入 |
| `src/app/private-layout.json` | 每段私人內容的長度（不含內容），匯入時用來從舊版離線檔切出私人內容 |
| `public/` | 其他公開靜態檔（robots.txt） |
| `supabase/migrations/` | 資料庫結構與權限規則 |
| `supabase/setup-all.sql` | 上面兩個檔的合併版，給 SQL Editor 一次貼上 |
| `supabase/seed/bootstrap.sql` | 建立兩人身分與三個空間（只執行一次） |
| `scripts/` | 建置、組裝、私人資料檢查 |
| `tests/db/` | 資料庫權限與同步規則測試（本機 PostgreSQL）；`remote-check.sql` 給真正的專案用 |
| `tests/e2e/` | 登入與載入的瀏覽器測試（模擬 Supabase） |
| `tools/` | 一次性工具：從舊版單一 HTML 拆出程式 |
| `docs/` | 設定、資料庫、私人資料說明 |

程式裡的 `/*@@PRIVATE:名稱@@*/` 與 `@@TOKEN:編號@@` 是私人資料的位置標記，完整版建置時才從 `private/` 填回。

## 指令

| 指令 | 作用 |
| --- | --- |
| `npm test` | 公開版建置、私人資料檢查、資料庫測試（CI 也跑這個） |
| `npm run build` | 產生可公開部署的 `dist/` |
| `npm run build:full` | 需要本機 `private/`：組出完整版 `build-private/index.html`，並確認和舊版逐位元組相同 |
| `npm run sql:bundle` | 重新產生 `supabase/setup-all.sql` |

設定步驟見 [docs/SETUP.md](docs/SETUP.md)，資料庫說明見 [docs/DATABASE.md](docs/DATABASE.md)。

## 雲端版怎麼運作

1. 打開網址只會下載公開的東西：登入畫面、App 的公開程式（`app-public.txt`，私人內容的位置只有標記）、Supabase 程式庫。
2. 登入後讀取兩人的空間，從共同空間下載私人內容（`content:code`、`content:token`），填回標記的位置，再執行 App。
3. 第一次使用時，管理員選擇舊版離線檔 `JunDa_ZiDa_INDIA_2027_V9.0_b1.html`：App 先比對 SHA-256 確認是正確的檔案，再依 `private-layout.json` 的長度切出私人內容，存進資料庫（只有管理員能寫入 `content:` 類別）。
4. 組回的程式和舊版逐字相同（`tests/e2e/cloud_test.py` 的 A3 會檢查）。
5. App 啟動前先從雲端下載最新資料（`src/boot/sync.js`），啟動後每次儲存都排隊上傳。

瀏覽器測試：`npm run test:e2e -- <V9.0-b1 離線版> private`（需要 private/ 與離線版檔案，所以不在 GitHub 自動測試裡跑）。
它會在本機用 PGlite 跑真正的 migrations，模擬兩台手機登入、同步、離線、衝突、刪除保護與換人登入。

## 同步怎麼運作

- STATE 拆成一筆一筆的紀錄：一筆花費、一天的筆記、一個勾選項目（`src/boot/sync-core.js`）。
- 放到哪個空間：流日日誌、每日課程筆記、博物館筆記、靈魂之書進度、舊版日誌依人物分到均大／姿大的私人空間或共同空間；畫重點、閱讀進度、收藏放登入者自己的私人空間；顯示設定、裝置名稱、閱讀捲動位置只留在這台裝置；其餘都在共同空間（醫療卡也在共同空間，兩人都看得到）。
- 每次修改先存在這台裝置，再用 `save_records` 批次上傳，帶上次同步時的版本號。雲端較新時先自動三方合併，合併不了才登記成衝突，兩個版本都保留，在「雲端同步」面板讓使用者選。
- 一次刪除超過 20 筆時先暫停上傳刪除，請使用者確認或從雲端拿回。
- 同一台裝置換人登入時，上一位的本機資料另存在 `ella-india-2027-v1@<使用者編號>`，不刪除。

## 公開模式（2026-12-28 起，使用者選擇正式網址完全公開）

- 資料庫的 `app_settings.public_mode` 是開關（migration 預設關閉，正式網站由專案擁有者用 SQL 打開）。
- 打開時：沒有登入的人打開網址，App 會用 Supabase 的匿名登入建立身分，直接進入（訪客：兩人的內容都能讀寫，閱讀進度只留在這支手機）；按「換人」可以指定均大或姿大。任何有身分的人都算三個空間的成員。
- 仍然保護的：私人內容（`content:`，星盤與文章）只有管理員能改；刪除只是加標記、每次修改都留歷史版本，都可以復原；網站設定 `X-Robots-Tag: noindex`，不讓搜尋引擎收錄。
- 需要在 Supabase 後台打開「Allow new users to sign up」與「Allow anonymous sign-ins」（匿名登入走註冊流程）。
- 改回只限兩人帳號：`update public.app_settings set value = 'false'::jsonb where key = 'public_mode';`，立即生效。

## 照片

- 內建的 104 張景點照片（Wikimedia Commons 授權）放在 `public/photos/`，來源與授權見 `public/photos/CREDITS.md`；用 `node tools/extract-photos.mjs <V9.0-b1 離線版>` 從舊版離線檔取出。
- 兩人自己拍的「旅行照片」：在一支手機加入後，自動上傳到 Storage 的 `private-files`（共同空間，只有兩人讀得到），說明放在 records 的 `media:photo`，檔案登記在 `files`。另一支手機自動下載並存在本機，離線也看得到。刪除只加標記，雲端檔案保留。
- 舊網站的照片：在舊網站下載「完整備份 ZIP（含照片）」，到新網址「資料安全中心」→「匯入舊版資料」選那個檔案，照片會加入並自動上傳。
- 護照、票券等文件（jzDocs）不上傳，只留在手機。
