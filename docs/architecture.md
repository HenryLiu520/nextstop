# Architecture

English · [简体中文](architecture.zh-CN.md) · [繁體中文](architecture.zh-TW.md)

## 1. Overview

| Component | Responsibility |
|---|---|
| `product/demo/` | The four-tab Day, Plan, Find and Me prototype. Day and Plan use an editable sample schedule. |
| `mobile/` | Room search, room details and student reviews. It also serves the prototype under `/demo/`, so embedded Find and the planner share an origin. |
| `frontend/` | Desktop room search, reviews, administrative room changes and account tools. |
| `backend/` | Spring Boot on Java 21. It provides shared room information, availability, accounts, roles, reviews and administrative audit records. |
| PostgreSQL | The primary database, migrated by Flyway V1–V24. |
| `mock-school-api/` | Optional Spring Boot timetable service with synthetic room and timetable data in a separate PostgreSQL database. |

## 2. Shared data and personal data

The browser keeps the prototype's current plan in memory. Building visits and room rejections are stored in the browser by profile. The room finder combines these records with public room factors to score candidates. The browser sends catalogue, availability, account and review requests to the API. It keeps the plan and personal ranking history on the device. The optional sentence interpreter sends the current day and the typed request to its configured endpoint. The default offline parser processes sample phrases in the browser.

## 3. The data layer

The Spring service reads classes and active administrative updates. Timetabled classes have priority. A release subtracts only administrative use, and expired updates stop contributing. The availability search also applies the configured changeover margin, 10 minutes by default. The `room_block_state` view exposes whole-hour room states, while the availability service calculates intervals and margins for search.

| Method and path | Purpose |
|---|---|
| `GET /api/buildings`, `GET /api/rooms` | Shared rooms and buildings |
| `GET /api/availability?date=2026-11-16&from=14:00&to=15:50` | Search for available rooms for a supported interval |
| `GET /api/rooms/{code}/timeline` | Availability segments for one room and day |
| `GET /api/rooms/overview` | Room overview and public room factors |
| `POST /api/auth/login`, `POST /api/auth/register` | Sign in or register |
| `GET /api/rooms/{code}/reviews`, `POST /api/rooms/{code}/reviews` | Read or submit reviews |
| `POST /api/updates`, `DELETE /api/updates/{id}` | Manage temporary use or release |
| `GET /api/audit`, `GET /api/accounts` | Audit and account administration |

The backend checks the role for each protected request. Room search accepts a start on the hour and an end at :50, or the equivalent whole-hour duration form. [Database schema](ERD.md)

## 4. The plan layer

Day shows the sample day's current or next study stop. Plan shows a sample week and provides add, modify, cancel and skip actions on the editable day. The buttons and the sentence interpreter use the same validation and undo path. The embedded Find client queries availability independently of the example day. [Feature guide](features.md) · [Room scoring](room-scoring.md)

## 5. Deployment shape

The standard local stack serves the desktop client on 5173, the mobile client and connected demo on 5174, and the API on 8080. The optional mock service uses 9000. The standalone HTML preview uses 5175. Run the backend suite with `./scripts/test.sh` and the browser-logic suite with the two Node commands in the deployment guide. [Deployment](DEPLOY.md)

## 6. Course design and prototype status

The submitted report's sections 5.5–5.6 specify candidate filtering, two walks and buffers, dynamic/static scoring, and a minimum-change repair sequence. The version here demonstrates an editable sample day, shared browser scoring and a limited timing adjustment. Automatic calendar ingestion, room-by-room schedule generation from live inputs, recurring preference learning, full minimum-change repair and general language-model integration remain design work for this checkout. The browser is the shipped target. PWA, Android and iOS wrappers were proposed in the architecture decisions. [Day planning](day.md) · [Repair design](algorithm.md) · [Architecture decisions](adr/README.md)
