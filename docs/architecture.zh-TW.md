# 系統架構

[English](architecture.md) · [简体中文](architecture.zh-CN.md) · 繁體中文

## 1. 元件

| 元件 | 職責 |
|---|---|
| `product/demo/` | Day、Plan、Find 和 Me 四頁原型。Day 和 Plan 使用可編輯的範例日程。 |
| `mobile/` | 教室查詢、教室詳情和學生評論。也透過 `/demo/` 提供原型，讓內嵌 Find 和原型共用瀏覽器來源。 |
| `frontend/` | 桌面版教室查詢、評論、教室臨時變更和帳號管理工具。 |
| `backend/` | Java 21 上的 Spring Boot，提供共享教室、可用性、帳號、角色、評論和管理稽核。 |
| PostgreSQL | 主資料庫，由 Flyway 執行 V1–V24 遷移。 |
| `mock-school-api/` | 選用的模擬校方課表服務，模擬教室和課表存於獨立的 PostgreSQL 資料庫。 |

## 2. 共享資料與個人資料

瀏覽器把原型的目前計畫存於記憶體，按個人設定在瀏覽器內儲存到訪和拒絕紀錄。教室查詢將這些紀錄與公開教室資料結合，計算個人評分。目錄、可用性、帳號和評論請求送到 API。個人計畫與排名歷史留在裝置上。 若明確啟用外部句子解析，原型會把目前日程與使用者輸入的句子傳送到設定的端點。預設離線解析在瀏覽器執行。

## 3. 資料層

Spring 服務讀取課程及生效的管理變更。校方課表優先，釋放只作用於管理佔用，過期變更退出計算。查詢也使用可設定的換場緩衝，預設 10 分鐘。`room_block_state` 檢視提供整點房間狀態，可用性服務則計算查詢的時間區間和緩衝。

| 請求 | 用途 |
|---|---|
| `GET /api/buildings`、`GET /api/rooms` | 大樓和教室 |
| `GET /api/availability?date=2026-11-16&from=14:00&to=15:50` | 查詢指定時間的可用教室 |
| `GET /api/rooms/{code}/timeline` | 某間教室於某天的可用時段 |
| `GET /api/rooms/overview` | 教室概覽與公開評分項目 |
| `POST /api/auth/login`、`POST /api/auth/register` | 登入或註冊 |
| `GET /api/rooms/{code}/reviews`、`POST /api/rooms/{code}/reviews` | 閱讀或提交評論 |
| `POST /api/updates`、`DELETE /api/updates/{id}` | 管理臨時佔用和釋放 |
| `GET /api/audit`、`GET /api/accounts` | 稽核和帳號管理 |

後端檢查受限操作的角色。查詢區間以整點開始、以 :50 結束，也可以使用對應的整小時長度參數。[資料庫結構](ERD.zh-TW.md)

## 4. 計畫層

Day 顯示範例日程目前或下一段自習。Plan 顯示範例週，並可在可編輯的那一天新增、修改、取消或跳過課程。按鈕和句子解析共用驗證與復原邏輯。內嵌 Find 獨立查詢教室可用性。[功能](features.zh-TW.md) · [教室評分](room-scoring.zh-TW.md)

## 5. 部署

預設桌面端連接埠為 5173，手機端和內嵌示範為 5174，API 為 8080。選用的模擬課表服務用 9000，獨立 HTML 預覽用 5175。執行 `./scripts/test.sh` 跑後端測試，瀏覽器邏輯使用部署文件的兩條 Node 指令測試。[部署](DEPLOY.zh-TW.md)

## 6. 課程設計與原型狀態

提交版報告第 5.5–5.6 節說明候選篩選、兩段步行與緩衝、靜態和動態評分，以及最少變更修復。儲存庫的原型提供可編輯範例、瀏覽器內評分和有限的時間調整。自動匯入行事曆、從即時資料逐室產生全天計畫、週期偏好學習、完整最少變更修復和通用語言模型整合仍是設計項目。當前交付面向瀏覽器。架構決策另記載 PWA、Android 和 iOS 封裝方案。[日程方法](day.zh-TW.md) · [修復設計](algorithm.zh-TW.md) · [架構決策](adr/README.zh-TW.md)
