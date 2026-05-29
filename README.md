# ICS 行事曆 + Google Sheets 同步

這個專案已改成一個簡易的行事曆網頁，可做到：

- 匯入 / 匯出 .ics 行事曆檔
- 新增活動與自訂分類
- 將資料同步到 Google Sheets

## 啟動方式

1. 安裝依賴：npm install
2. 啟動開發伺服器：npm run dev
3. 開啟網頁後可直接匯入 .ics、匯出 .ics、建立新分類與新增活動

## Google Apps Script 部署

1. 在 Google Apps Script 中建立專案，貼上 [google-apps-script.gs](google-apps-script.gs)
2. 在專案屬性中新增 `SPREADSHEET_ID`，指向你要寫入的 Google Sheets 檔案
3. 部署為 Web App（執行身分：我自己；存取權限：任何人）
4. 把 Web App 的網址貼回網頁中的「Google Apps Script Web App URL」欄位
5. 按「同步到 Google Sheets」即可寫入資料

## 測試

- node --test src/utils/calendar.test.mjs

