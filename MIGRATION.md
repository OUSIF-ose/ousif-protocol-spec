# OUSIF V1 契约迁移说明（草案）

本草案用于消除现有文档、Python 示例与运行站点之间的语义分叉，不代表团体标准已经批准。正式发布前须通过标准工作组变更流程。

## 数据分级与风险分离

早期 Python 示例使用 `D0–D3`，总体架构使用 `L0–L3`。本草案统一使用 `DATA_L0–DATA_L3`（JSON 中表示为 `L0–L3`），并将其明确为协议保护级别，不等同于国家数据分类分级。风险不再复用 L0–L3：风险评分采用 0–100，风险档位采用 `GREEN / YELLOW / RED / UNKNOWN`。

## 命令事务

`ACCEPTED` 只表示受理，不能作为物理动作成功。终态采用 `SUCCEEDED / FAILED / CANCELLED / ABORTED / EXPIRED`；无法确认执行结果时采用 `UNKNOWN`，保留必要资源并对账，不自动重发。旧 Python 示例中的 `COMPLETED` 作为 `SUCCEEDED` 的迁移别名，禁止新增实现继续产生旧值。

## Topic 与版本

现有资料同时出现五段式旧 Topic、运行站点六段式 Topic 和另一套含设备类型的六段式描述。本草案将运行站点的六段式作为候选基线：`ousif/v1/{tenant_id}/{device_id}/{channel}/{direction}`。设备类型从注册表取得，不在 Topic 中重复维护。该选择仍需标准会议批准；旧 Topic 仅经显式兼容层映射，不得双写造成重复副作用。

## 统一信封

命令、回执、遥测、事件和治理消息共用统一信封，携带 `message_id`、`transaction_id`、`correlation_id`、来源／目标、序号、发生／发送／过期时间、状态版本、授权上下文、追踪标识和载荷。北向 JSON 时间采用带时区的 RFC 3339／ISO 8601；Protobuf 使用 `google.protobuf.Timestamp`。

## 模拟与实机证据

`simulation=true` 只证明模拟链执行，不构成厂商兼容或实机安全证据。厂商服务的 `result=0` 只证明该服务返回受理结果；物理完成必须另有任务结果或现场证据。真实控制必须校验授权、有效期和控制租约，本地安全面始终优先。

<!-- OUSIF-ENGLISH-SECTION -->
## 完整英文版

[阅读完整英文版（Full English version）](MIGRATION.en.md)。中英文版本须在同一变更中同步更新。
