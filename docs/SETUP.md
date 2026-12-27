# 設定步驟（給均大、姿大）

整體約 45 分鐘，不需要付費。密碼、資料庫密碼、Secret key 絕對不要傳給 Claude。

## A. GitHub（約 10 分鐘）

1. 到 github.com 註冊（已有帳號就跳過），開啟兩步驟驗證。
2. 建立私人倉庫：右上角「+」→ New repository → 名稱例如 `india-2027`（不要用真實姓名或生日）→ 選 **Private** → 不勾任何初始化檔案 → Create repository。
3. 在 claude.ai 的設定裡連接 GitHub（連接器頁面：claude.ai/customize/connectors/integration-github）。授權時只要給這一個倉庫存取權。
4. 回到對話告訴 Claude「帳號名稱／倉庫名稱」。

## B. Supabase（約 20 分鐘）

1. 到 supabase.com 用 GitHub 登入，開啟多重驗證。
2. 建立一個組織，選 Free 方案。
3. 建立兩個專案：`india2027-staging`（測試）與 `india2027-prod`（正式）。地區選 Southeast Asia (Singapore)。資料庫密碼按「產生」後存進密碼管理器。
4. 兩個專案都做：Authentication → Sign In / Providers → Email 保持開啟，**關閉「Allow new users to sign up」**。
5. 建立帳號：Authentication → Users → Add user → Create new user，輸入 email 與密碼，勾選 Auto Confirm User。正式專案建立均大、姿大各一個；測試專案建立兩個測試帳號。
6. 建立資料庫（兩個專案都做，先做測試專案）：
   - SQL Editor → New query → 貼上 `supabase/setup-all.sql` 的全部內容 → Run。
   - 再開一個 New query → 貼上 `supabase/seed/bootstrap.sql`，把兩個 email 換成第 5 步建立的帳號 → Run。
   - 也可以改成連接 Claude 的 Supabase 連接器，由 Claude 直接執行並測試。
7. 每個專案到 Project Settings → API Keys，把 Project URL 和 Publishable key（`sb_publishable_` 開頭）傳給 Claude。這兩個本來就會放在網頁程式裡，資料安全由資料庫權限規則保護。

## C. Vercel（約 10 分鐘，等程式放進 GitHub 後再做）

1. 到 vercel.com 用 GitHub 登入，選 Hobby（免費，限個人非商業用途）。
2. Add New → Project → 匯入 `india-2027` 倉庫。設定會自動讀取 `vercel.json`（建置指令 `npm run build`，輸出 `dist`）。
3. 專案名稱決定固定網址（名稱.vercel.app），建議不含姓名或生日。
4. Settings → Environment Variables：依 Claude 給的變數名稱，Production 填正式專案、Preview 填測試專案。
5. Settings → Deployment Protection：保持 Vercel Authentication 開啟，保護預覽網址。

現在部署出去的只有「建置中」頁面。私人資料搬進 Supabase、登入功能完成後（V9-5），才會部署完整 App。

## 絕對不要傳給 Claude

- Secret key（`sb_secret_` 開頭）或 service_role 金鑰
- 資料庫密碼、任何帳號密碼、驗證碼
- 護照號碼、信用卡號

不小心貼出 Secret key 時，請立刻到 Supabase 後台換一把新的。
