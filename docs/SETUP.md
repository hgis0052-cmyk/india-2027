# 設定步驟（給均大、姿大）

整體約 45 分鐘，不需要付費。密碼、資料庫密碼、Secret key 絕對不要傳給 Claude。

## A. GitHub（約 10 分鐘）

1. 到 github.com 註冊（已有帳號就跳過），開啟兩步驟驗證。
2. 建立私人倉庫：右上角「+」→ New repository → 名稱例如 `india-2027`（不要用真實姓名或生日）→ 選 **Private** → 不勾任何初始化檔案 → Create repository。
3. 在 claude.ai 的設定裡連接 GitHub（連接器頁面：claude.ai/customize/connectors/integration-github）。授權時只要給這一個倉庫存取權。
4. 回到對話告訴 Claude「帳號名稱／倉庫名稱」。

## B. Supabase

已完成（由 Claude 透過 Supabase 連接器完成）：

- 兩個免費專案：`india2027-staging`（測試）與 `india2027-prod`（正式），地區新加坡。
- 兩個專案都已套用 `supabase/migrations` 的全部遷移檔。
- 兩個專案都跑過 `tests/db/remote-check.sql`（21 項權限檢查，跑完自動復原，不留測試資料）。
- Vercel 環境變數：Production 接正式專案，Preview 與 Development 接測試專案。

狀態（2026-12-27）：正式專案已建立兩人的帳號、執行初始化（兩人身分、三個空間、兩人都是管理員），並已關閉公開註冊。測試專案的帳號等到要試搬資料時再建立。

需要你在 Supabase 後台親手做（會用到你們的密碼，所以不能由 Claude 代做）：

1. 兩個專案都做：Authentication → Sign In / Providers → **關閉「Allow new users to sign up」** → Save。
2. 正式專案 `india2027-prod`：Authentication → Users → Add user → Create new user，輸入均大的 email 與密碼，勾選 Auto Confirm User → Create user；姿大同樣做一次。
3. 測試專案 `india2027-staging`：同樣建立兩個帳號（可以用同樣的 email，密碼建議不同）。
4. 告訴 Claude 完成了。Claude 會執行初始化（`bootstrap_trip`），建立兩人的身分與三個空間。

## C. Vercel（約 10 分鐘，等程式放進 GitHub 後再做）

1. 到 vercel.com 用 GitHub 登入，選 Hobby（免費，限個人非商業用途）。
2. 已完成：專案 `india-2027`，正式網址 https://india-2027.vercel.app，推送到 main 就自動部署。
3. 已完成：環境變數 `SUPABASE_URL`、`SUPABASE_PUBLISHABLE_KEY`（Production 接正式專案，Preview 接測試專案）。
5. Settings → Deployment Protection：保持 Vercel Authentication 開啟，保護預覽網址。

現在部署出去的只有「建置中」頁面。私人資料搬進 Supabase、登入功能完成後（V9-5），才會部署完整 App。

## 絕對不要傳給 Claude

- Secret key（`sb_secret_` 開頭）或 service_role 金鑰
- 資料庫密碼、任何帳號密碼、驗證碼
- 護照號碼、信用卡號

不小心貼出 Secret key 時，請立刻到 Supabase 後台換一把新的。
