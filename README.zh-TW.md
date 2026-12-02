# NextStop

[English](README.md) · [简体中文](README.zh-CN.md) · [體驗早期公開原型](https://henryliu520.github.io/nextstop/) · [專案概覽 PDF](product/NextStop.pdf)

NextStop 是香港大學 COMP1110 第 08 組的教室查詢與自習日程原型。它將學生的日程和教室可用狀態放在同一個介面，方便學生決定課間去哪裡自習、何時出發。

![NextStop 的當天日程、時間調整和每週計畫](product/triptych.png)

## 執行完整本機示範

需要 Docker 和 Compose v2.17 或更新版本。

```bash
docker compose up -d --build
```

| 網址 | 頁面 |
|---|---|
| [localhost:5174/demo/](http://localhost:5174/demo/) | 四頁 NextStop 原型，內嵌教室查詢 |
| [localhost:5174](http://localhost:5174/) | 獨立的手機版教室查詢 |
| [localhost:5173](http://localhost:5173/) | 桌面版教室查詢與管理介面 |
| [localhost:8080/api/buildings](http://localhost:8080/api/buildings) | Spring Boot API |

預設啟動的 PostgreSQL 包含模擬課表。如要啟動模擬學校服務並測試定期匯入，執行 `SCHOOL_FEED_ENABLED=true docker compose --profile mock up -d --build`。執行 `docker compose --profile mock down` 可停止服務並保留資料。若連接埠已被占用，可在[環境設定](.env.example)中改用其他連接埠。

只想預覽範例日程時，執行 `./scripts/serve-demo.sh`，再開啟 [localhost:5175](http://localhost:5175/)。可查詢教室的 Find 頁面由完整本機環境提供。[本機安裝及測試指令](docs/DEPLOY.zh-TW.md)

## 原型功能

- **Day（當天）**顯示目前或下一個自習站點，以及範例日程的其餘安排。**Plan（計畫）**顯示一週範例，可在可編輯的一天新增、修改、取消或跳過日程區塊。遲到範例會調整一個自習區塊的結束時間。
- **Find（查找）**內嵌手機版教室查詢，從後端讀取共用教室資料與可用狀態，篩選整個時段都空閒的教室，並在瀏覽器計算個人評分。
- **Me（我的）**顯示原型設定。熟悉度採用本機大樓到訪記錄。換教室會產生一筆隨時間衰減、可復原的拒絕記錄。後端儲存教室資料和評價，日程、到訪及拒絕記錄留在瀏覽器。
- 句子輸入與按鈕共用相同的四種編輯操作。驗證失敗會保留原日程，學生可明確標示不參加課表上的課，自習區塊恰好 15 分鐘也接受。

## 與最終報告對照

報告第 5.1–5.4 節對應儲存庫的三個用戶端、Spring Boot 服務、模擬課表及資料庫。資料庫保留兩個舊版個人記錄表供相容使用。教室狀態依次優先判定為課表占用、管理員占用、空閒，釋放只影響管理員占用。

第 5.5–5.6 節說明計畫方法、扣除兩段步行及緩衝時間後的自習時段、評分融合及模擬例子。程式可執行可編輯的範例日程、局部時間調整範例及瀏覽器個人評分。即時輸入的全天逐室排程、自動學習週期偏好、完整最少變更求解器及通用模型整合仍處於設計階段。報告記錄了以模擬資料執行的 31 項後端測試全數通過。

提交版 PDF 把每日規劃器列為已實作。GitHub 目前程式碼可編輯範例日程，也能透過 Find 查詢教室。從學生行事曆讀取資料、為每段空檔自動選擇即時可用教室的端到端流程未能驗證。週期偏好學習和完整最少變更修復屬於報告裡的設計。

## 文件

| 主題 | 文件 |
|---|---|
| 模組和架構 | [架構](docs/architecture.zh-TW.md) |
| 自習時段與計畫方法 | [當天計畫](docs/day.zh-TW.md) · [教室評分](docs/room-scoring.zh-TW.md) |
| 最少變更調整 | [修復演算法](docs/algorithm.zh-TW.md) |
| 功能與操作 | [功能](docs/features.zh-TW.md) · [互動規則](docs/screens.zh-TW.md) |
| 資料庫與執行 | [資料庫](docs/ERD.zh-TW.md) · [部署與測試](docs/DEPLOY.zh-TW.md) |
| 全部資料 | [文件目錄](docs/README.zh-TW.md) |
