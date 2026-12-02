# NextStop

[English](README.md) · [繁體中文](README.zh-TW.md) · [体验早期公开原型](https://henryliu520.github.io/nextstop/) · [项目概览 PDF](product/NextStop.pdf)

NextStop 是香港大学 COMP1110 第 08 组的教室查询与自习日程原型。它把学生的日程和教室可用性放在同一个界面里，帮助学生决定课间去哪里自习、什么时候出发。

![NextStop 的当天日程、时间调整和周计划](product/triptych.png)

## 运行完整本地演示

需要 Docker 和 Compose v2.17 或更高版本。

```bash
docker compose up -d --build
```

| 地址 | 页面 |
|---|---|
| [localhost:5174/demo/](http://localhost:5174/demo/) | 四页 NextStop 原型，内嵌教室查询 |
| [localhost:5174](http://localhost:5174/) | 独立的移动版教室查询 |
| [localhost:5173](http://localhost:5173/) | 桌面版教室查询与管理界面 |
| [localhost:8080/api/buildings](http://localhost:8080/api/buildings) | Spring Boot API |

默认启动的 PostgreSQL 包含模拟课表。要同时启动模拟学校服务并测试定时导入，运行 `SCHOOL_FEED_ENABLED=true docker compose --profile mock up -d --build`。运行 `docker compose --profile mock down` 可以停止服务并保留数据。若端口已被占用，请在[环境配置](.env.example)中指定其他端口。

只预览样例日程时，运行 `./scripts/serve-demo.sh`，再打开 [localhost:5175](http://localhost:5175/)。可查询教室的 Find 页由完整本地环境提供。[本地安装及测试命令](docs/DEPLOY.zh-CN.md)

## 原型功能

- **Day（当天）**显示当前或下一个自习站点，以及样例日程剩余安排。**Plan（计划）**显示一周样例，支持在可编辑的一天里新增、修改、取消或跳过日程块。迟到示例会调整一个自习块的结束时间。
- **Find（查找）**内嵌移动版教室查询，从后端读取共享教室数据与可用性，筛选整个时间段都空闲的教室，并在浏览器计算个人评分。
- **Me（我的）**展示原型设置。熟悉度使用本地楼栋到访记录；换房会产生一笔随时间衰减、可以撤销的拒绝记录。后端保存教室资料与评价，日程、到访和拒绝记录留在浏览器里。
- 句子输入与按钮共用相同的四种编辑操作。校验失败时保留原日程，课表课程可以由学生明确标记为不参加，自习块恰好 15 分钟也接受。

## 与最终报告对照

报告第 5.1–5.4 节对应仓库的三个客户端、Spring Boot 服务、模拟课表及数据库。数据库保留两个旧版个人记录表供兼容。教室状态依次优先判定为课表占用、管理员占用、空闲，释放只影响管理员占用。

第 5.5–5.6 节给出了计划方法、扣除两段步行和缓冲后的自习时段、评分融合和模拟算例。代码可运行可编辑的样例日程、局部时间调整示例和浏览器个人评分。基于实时输入为全天逐房排程、自动学习周期偏好、完整最小改动求解器和通用模型接入仍处于设计阶段。报告记录了基于模拟数据的 31 项后端测试全部通过。

提交版 PDF 把每日规划器列为已实现。GitHub 当前代码能编辑样例日程，也能通过 Find 查询教室。从学生日历读取数据、为每段空档自动选取即时可用教室的完整流程未能验证。周期偏好学习和完整最小改动修复属于报告里的设计。

## 文档

| 主题 | 文档 |
|---|---|
| 模块与架构 | [架构](docs/architecture.zh-CN.md) |
| 自习时段和计划方法 | [当天计划](docs/day.zh-CN.md) · [教室评分](docs/room-scoring.zh-CN.md) |
| 最小改动调整 | [修复算法](docs/algorithm.zh-CN.md) |
| 功能和操作 | [功能](docs/features.zh-CN.md) · [交互规则](docs/screens.zh-CN.md) |
| 数据库与运行 | [数据库](docs/ERD.zh-CN.md) · [部署与测试](docs/DEPLOY.zh-CN.md) |
| 全部资料 | [文档目录](docs/README.zh-CN.md) |
