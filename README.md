# 均大♾️姿大 INDIA 2027｜私人雲端旅行 App

兩人私用的旅行 App。V9.0 起從單一 HTML 改為：程式在這個倉庫、部署在 Vercel、資料在 Supabase（需要登入）。

- 正式網址：https://india-2027.vercel.app（登入後才載入 App；目前是試用版，資料還不會同步）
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
4. 組回的程式和舊版逐字相同（`tests/e2e/boot_test.py` 的 A6 會檢查）。

瀏覽器測試：`SUPABASE_URL=https://mock.supabase.co SUPABASE_PUBLISHABLE_KEY=sb_publishable_test npm run build && python3 tests/e2e/boot_test.py dist <V9.0-b1 離線版> private`
