# OUSIF V1 契约迁移说明（草案）

本草案用于消除现有文档、Python 示例、运行站点与修订版蓝本之间的语义分叉，不代表团体标准已经批准。正式发布前须通过标准工作组变更流程。

## 数据分级与风险分离

早期 Python 示例使用 `D0–D3`，总体架构使用 `L0–L3`。本草案统一使用 `DATA_L0–DATA_L3`（JSON 中表示为 `L0–L3`），并将其明确为协议保护级别，不等同于国家数据分类分级。风险不再复用 L0–L3：风险评分采用 0–100，风险档位采用 `GREEN / YELLOW / RED / UNKNOWN`。

蓝本的能力等级使用 Level 1／2／3，一致性认证使用 L1／L2／L3／L4。机器可读声明可分别使用 `CAP-L*`、`DATA-L*` 和 `CERT-L*` 命名空间，避免与 `RISK-*` 或其他等级混淆；面向读者的标准正文仍保留 Level 1–3 等蓝本术语。

## 命令事务

`ACCEPTED` 只表示受理，不能作为物理动作成功。终态采用 `SUCCEEDED / FAILED / CANCELLED / ABORTED / EXPIRED`；无法确认执行结果时采用 `UNKNOWN`，保留必要资源并对账，不自动重发。旧 Python 示例中的 `COMPLETED` 作为 `SUCCEEDED` 的迁移别名，禁止新增实现继续产生旧值。

## Topic 与版本

修订版蓝本确定的南向目标 Topic 为：`ousif/{tenant_id}/{device_type}/{device_id}/{message_type}/{direction}`。`device_type` 必须与注册表中的已冻结类型一致，`message_type` 必须指向已登记的消息契约；协议版本由统一信封的 `spec_version` 表达，不再依赖 Topic 中的版本段推断。

既有运行站点及早期草案使用的 `ousif/v1/{tenant_id}/{device_id}/{channel}/{direction}` 保留为**历史迁移输入**，不再是新实现的目标形式。迁移时应完成以下动作：

1. 从设备注册表补全并校验 `device_type`，把旧 `channel` 显式映射到已登记的 `message_type`。
2. 保留原 `message_id`、`transaction_id`、`correlation_id`、序号和原始时间，生成可审计的映射记录。
3. 遥测等只读数据可在受控迁移期进行映射验证；控制命令不得同时向新旧 Topic 双写，不得因映射重试产生第二次物理动作。
4. 完成正负向测试、断链恢复和未知结果对账后，再按 Profile 切换目标 Topic；旧路由的停用期限由对应 Release 公示。

其他五段式或厂商 Topic 也只能经显式兼容层处理，不得猜测字段或直接透传控制。

## 统一信封

命令、回执、遥测、事件和治理消息共用统一信封，携带 `message_id`、`transaction_id`、`correlation_id`、来源／目标、序号、发生／发送／过期时间、状态版本、授权上下文、追踪标识和载荷。北向 JSON 时间采用带时区的 RFC 3339／ISO 8601；Protobuf 使用 `google.protobuf.Timestamp`。

## 安全算法与遗留文本

旧标准或蓝本复制残留中出现的 MD5、FTP／FTPS 口令、业务报文内企业密码及控制流量 TLS 0-RTT 不得迁移到新实现。文件摘要至少采用 SHA-256 系列并按 Profile 验签；上传使用受控安全通道和短期授权，口令不得进入业务报文或日志。L3 控制与安全关键消息必须防重放，0-RTT 不得用于此类消息。相关修改通过 CR 留痕，不直接覆盖已发布的历史标准文本。

## 模拟与实机证据

`simulation=true` 只证明模拟链执行，不构成厂商兼容或实机安全证据。厂商服务的 `result=0` 只证明该服务返回受理结果；物理完成必须另有任务结果或现场证据。真实控制必须校验授权、有效期和控制租约，本地安全面始终优先。

<!-- OUSIF-ENGLISH-SECTION -->
## 完整英文版

[阅读完整英文版（Full English version）](MIGRATION.en.md)。中英文版本须在同一变更中同步更新。
