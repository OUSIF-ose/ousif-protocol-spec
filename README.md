# OUSIF Protocol Spec

> OUSIF 消息、设备、能力、命令事务、租约与传输边界的机器可读契约草案。

规范文档采用 CC BY 4.0；代码与 Schema 采用 Apache-2.0，详见 [LICENSE](LICENSE)。

## 文件地图

| 文件 | 用途 |
|---|---|
| `ousif/v1/ousif_v1.proto` | 统一信封、设备、能力、遥测、命令、结果与租约的 Protobuf 语义基线 |
| `schemas/envelope.schema.json` | JSON 消息的 Draft 2020-12 校验定义 |
| `openapi.yaml` | 当前 Node.js 参考实现的北向 REST API，含 D1 远遥会话和 X2 导览动作 |
| `asyncapi.yaml` | MQTT 5.0 over TLS 的候选 Topic 与消息边界 |
| `MIGRATION.md` | 旧字段、状态、Topic 与证据语义的迁移要求 |
| `README.en.md` | 本文档的完整英文版 |
| `MIGRATION.en.md` | 迁移说明的完整英文版 |

## 本草案修正的冲突

- 数据保护级别统一为 **L0–L3**，不再混用 D0–D3；风险评分与风险档位独立建模。
- `ACCEPTED` 只代表受理，物理完成使用 `SUCCEEDED` 等独立终态；旧 `COMPLETED` 仅作迁移别名。
- 结果不明使用 `UNKNOWN`，保留资源并对账，不把超时等同于失败。
- 候选 Topic 为 `ousif/v1/{tenant_id}/{device_id}/{channel}/{direction}`；其他旧格式必须经显式兼容层处理。
- 厂商服务 `result=0`、模拟执行、实机动作完成和正式认证是不同证据等级。

这些变更属于**标准修订候选**，不表示归口组织已批准。Profile 冻结、自动正文生成、跨语言绑定发布和完整一致性认证仍需按变更流程完成。

## 当前校验

当前契约已通过 Protobuf 解析，以及 OpenAPI／AsyncAPI／JSON Schema 的语法解析。后续 CI 应进一步加入跨语言编译、样例报文 Schema 校验、正文生成比对和负向测试，不以“能解析”替代语义评审。

中英文版本通过 `scripts/check-bilingual.mjs` 检查双向链接、共享标识符、数据级别、Topic、证据语义和必要章节。修改 `README.md`／`README.en.md` 或 `MIGRATION.md`／`MIGRATION.en.md` 时，必须同时运行：

```bash
npm test
```

该检查同时由 `check-bilingual.yml` 在 push、pull request 和手动触发时执行。

## 参与修订

请提交场景、问题、影响范围、字段级修改、兼容策略和测试证据。任何真实控制语义变更还需说明本地安全面、租约、授权、过期和人工接管行为。GitHub 主站：[OUSIF-ose](https://github.com/OUSIF-ose)；Gitee 镜像：[ousif](https://gitee.com/ousif)。

<!-- OUSIF-ENGLISH-SECTION -->
## 完整英文版

[阅读完整英文版（Full English version）](README.en.md)。中英文版本须在同一变更中同步更新。
