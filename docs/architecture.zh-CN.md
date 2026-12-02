# 系统架构

[English](architecture.md) · 简体中文 · [繁體中文](architecture.zh-TW.md)

## 1. 组件

| 组件 | 职责 |
|---|---|
| `product/demo/` | Day、Plan、Find 和 Me 四页原型。Day 和 Plan 使用可编辑的样例日程。 |
| `mobile/` | 教室查询、教室详情和学生评价。也通过 `/demo/` 提供原型，让内嵌 Find 和原型共用浏览器来源。 |
| `frontend/` | 桌面版教室查询、评价、教室临时变更和账号管理工具。 |
| `backend/` | Java 21 上的 Spring Boot，提供共享教室、可用性、账号、角色、评价和管理审计。 |
| PostgreSQL | 主数据库，由 Flyway 执行 V1–V24 迁移。 |
| `mock-school-api/` | 可选的模拟校方课表服务，模拟教室和课表存在独立的 PostgreSQL 数据库。 |

## 2. 共享数据与个人数据

浏览器把原型的当前计划保存在内存中，按个人资料在浏览器本地保存到访和拒绝记录。教室查询将这些记录与公共教室数据结合，为房间计算个人评分。目录、可用性、账号和评价请求发给 API。个人计划和排名历史留在设备上。 如果显式启用外部句子解析，原型会把当前日程和用户输入的句子发送到配置的接口。默认离线解析在浏览器中执行。

## 3. 数据层

Spring 服务读取课程和生效的管理变更。校方课表优先，释放只作用于管理占用，过期变更退出计算。查询还使用可配置的换场缓冲，默认 10 分钟。`room_block_state` 视图给出整点房间状态，可用性服务为查询计算时间区间和缓冲。

| 请求 | 用途 |
|---|---|
| `GET /api/buildings`、`GET /api/rooms` | 楼宇和教室 |
| `GET /api/availability?date=2026-11-16&from=14:00&to=15:50` | 查询指定时间段的可用教室 |
| `GET /api/rooms/{code}/timeline` | 某间教室在某天的可用时段 |
| `GET /api/rooms/overview` | 教室概览和公开评分维度 |
| `POST /api/auth/login`、`POST /api/auth/register` | 登录或注册 |
| `GET /api/rooms/{code}/reviews`、`POST /api/rooms/{code}/reviews` | 阅读或提交评价 |
| `POST /api/updates`、`DELETE /api/updates/{id}` | 管理临时占用和释放 |
| `GET /api/audit`、`GET /api/accounts` | 审计和账号管理 |

后端校验受限操作的角色。查询窗口以整点开始、以 :50 结束，也可使用对应的整小时时长参数。[数据库结构](ERD.zh-CN.md)

## 4. 计划层

Day 显示样例日程的当前或下一段自习。Plan 显示样例周，并提供新增、修改、取消和跳过课程。按钮和句子解析共用校验与撤销逻辑。内嵌 Find 独立查询教室可用性。[功能](features.zh-CN.md) · [教室评分](room-scoring.zh-CN.md)

## 5. 部署

默认桌面端端口为 5173，手机端和内嵌演示为 5174，API 为 8080。可选模拟课表服务用 9000，独立 HTML 预览用 5175。运行 `./scripts/test.sh` 执行后端测试，浏览器逻辑用部署文档中的两条 Node 命令测试。[部署](DEPLOY.zh-CN.md)

## 6. 课程设计与原型状态

提交版报告第 5.5–5.6 节说明候选过滤、两段步行及缓冲、静态和动态评分，以及最小改动修复。仓库中的原型提供可编辑样例、浏览器内评分和有限的时间调整。自动导入日历、从即时数据逐房生成全天计划、周期偏好学习、完整最小改动修复和通用语言模型接入仍是设计事项。当前交付面向浏览器。架构决策另记载了 PWA、Android 和 iOS 封装方案。[日程方法](day.zh-CN.md) · [修复设计](algorithm.zh-CN.md) · [架构决策](adr/README.zh-CN.md)
