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

## 本草案修正的冲突

- 数据保护级别统一为 **L0–L3**，不再混用 D0–D3；风险评分与风险档位独立建模。
- `ACCEPTED` 只代表受理，物理完成使用 `SUCCEEDED` 等独立终态；旧 `COMPLETED` 仅作迁移别名。
- 结果不明使用 `UNKNOWN`，保留资源并对账，不把超时等同于失败。
- 候选 Topic 为 `ousif/v1/{tenant_id}/{device_id}/{channel}/{direction}`；其他旧格式必须经显式兼容层处理。
- 厂商服务 `result=0`、模拟执行、实机动作完成和正式认证是不同证据等级。

这些变更属于**标准修订候选**，不表示归口组织已批准。Profile 冻结、自动正文生成、跨语言绑定发布和完整一致性认证仍需按变更流程完成。

## 当前校验

当前契约已通过 Protobuf 解析，以及 OpenAPI／AsyncAPI／JSON Schema 的语法解析。后续 CI 应进一步加入跨语言编译、样例报文 Schema 校验、正文生成比对和负向测试，不以“能解析”替代语义评审。

## 参与修订

请提交场景、问题、影响范围、字段级修改、兼容策略和测试证据。任何真实控制语义变更还需说明本地安全面、租约、授权、过期和人工接管行为。GitHub 主站：[OUSIF-ose](https://github.com/OUSIF-ose)；Gitee 镜像：[ousif](https://gitee.com/ousif)。

<!-- OUSIF-ENGLISH-SECTION -->
## English

> English companion for international contributors. The Chinese text above is the working source of truth; this section is maintained in sync with it.

**Scope:** Machine-readable contract drafts for OUSIF messages, devices, capabilities, command transactions, leases and transport boundaries.

**Artifacts:** `ousif/v1/ousif_v1.proto` (protobuf semantic baseline), `schemas/envelope.schema.json` (JSON Schema Draft 2020-12), `openapi.yaml` (northbound REST API of the Node.js reference implementation, including D1 teleop and X2 guide actions), `asyncapi.yaml` (candidate MQTT 5.0/TLS topics), and `MIGRATION.md`.
**Conflict resolutions in this draft:** data-protection levels unified to L0–L3; `ACCEPTED` means acceptance only; `SUCCEEDED` and other explicit terminal states represent task outcomes and require independent result evidence; `UNKNOWN` preserves resources for reconciliation; candidate topic shape `ousif/v1/{tenant_id}/{device_id}/{channel}/{direction}`; vendor service `result=0`, simulated execution, verified device action and formal certification are distinct evidence levels.
**Status:** revision candidate, not an approved standard. Profile freeze, automatic prose generation, cross-language bindings and full conformance certification still require the change process.
**Validation so far:** syntax parsing of protobuf/OpenAPI/AsyncAPI/JSON Schema, plus cross-repository contract and negative tests; cross-language bindings, generated prose comparison and full conformance certification remain future work.

**Contributing:** Issues and pull requests are welcome. See [CONTRIBUTING.md](https://github.com/OUSIF-ose/.github/blob/main/CONTRIBUTING.md) and [ousif-docs/COMMUNITY.md](https://github.com/OUSIF-ose/ousif-docs/blob/main/COMMUNITY.md). Please label evidence as *implemented*, *simulated*, *pending integration* or *planned*; never present plans or simulations as certified results.

**License:** CC BY 4.0 for specification documents; Apache-2.0 for code and schemas.

**Mirrors:** [GitHub OUSIF-ose](https://github.com/OUSIF-ose) (international primary) | [Gitee ousif](https://gitee.com/ousif) (China mirror).
