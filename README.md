# OUSIF Protocol Spec

[![Checks](https://github.com/OUSIF-ose/ousif-protocol-spec/actions/workflows/check-bilingual.yml/badge.svg?branch=main)](https://github.com/OUSIF-ose/ousif-protocol-spec/actions/workflows/check-bilingual.yml)
[![Release](https://img.shields.io/github/v/release/OUSIF-ose/ousif-protocol-spec?label=release)](https://github.com/OUSIF-ose/ousif-protocol-spec/releases/latest)
[![Code license](https://img.shields.io/badge/code_and_schemas-Apache--2.0-blue)](LICENSE)
[![Documentation license](https://img.shields.io/badge/specification_text-CC_BY_4.0-blue)](LICENSE-CC-BY-4.0)

> OUSIF 消息、设备、能力、命令事务、租约与传输边界的机器可读契约草案。
>
> 双名口径：**Open Unmanned Systems Interconnection Framework** 面向系统与场景互联；**Open Unmanned Systems Interface Framework** 面向产品接口标准化。二者共用同一套 `.proto` 契约。

规范文档采用 CC BY 4.0；代码与 Schema 采用 Apache-2.0。适用范围见 [NOTICE](NOTICE)，全文见 [LICENSE](LICENSE)（Apache-2.0）和 [LICENSE-CC-BY-4.0](LICENSE-CC-BY-4.0)。

## 修订版蓝本基线

本仓库以《OUSIF 系统架构规划》《OUSIF 连接器中台建设方案》《OUSIF 标准体系立项总清单》及三份场景分册为当前蓝本，并保留已经评审确认的工程增强：

- 五级对象模型为“场景→功能→设备类型→设备种类→设备定义”；功能簇由**命令、属性、事件**三要素组成，不再使用旧“属性／事件／服务”物模型口径替代功能簇。
- 能力等级为 **Level 1 基础接入、Level 2 远程控制、Level 3 智能协同**；数据保护为 **L0–L3**；一致性认证为 **L1–L4**。三者分别建模，不以同一个“L1”混指不同结论。
- 南向目标 Topic 为 `ousif/{tenant_id}/{device_type}/{device_id}/{message_type}/{direction}`；协议版本由统一信封的 `spec_version` 表达。既有 `ousif/v1/{tenant_id}/{device_id}/{channel}/{direction}` 只作为显式迁移输入，见 [MIGRATION.md](MIGRATION.md)。
- 18 位“2 位类型＋4 位厂商＋12 位序列”编码是蓝本提出的候选内部互联标识，仍须通过标准会议形成共识；它不替代法定唯一产品识别码、实名登记号或厂商 SN。

## 文件地图

| 文件 | 用途 |
|---|---|
| `ousif/v1/ousif_v1.proto` | 统一信封、设备、能力、遥测、命令、结果与租约的 Protobuf 语义基线 |
| `schemas/envelope.schema.json` | JSON 消息的 Draft 2020-12 校验定义 |
| `schemas/device-profile.schema.json` | CR-014 通用设备 Profile：身份、能力、性能、接口、协同、安全；区分模拟设备与只读测试的真实设备 |
| `examples/device-profile.ugv.json` | 模拟设备的完整 Profile 示例（无人车） |
| `examples/device-profile.agibot-d1-ultra.json`、`examples/device-profile.agibot-x2-ultra.json` | 真实设备只读测试的完整 Profile 示例（智元 D1 Ultra、灵犀 X2 Ultra） |
| `scripts/check-device-profile.mjs` | 校验 3 份完整示例与 11 个负向用例；也可以校验你自己的文件 |
| `openapi.yaml` | 北向 REST API：65 个路径、89 个操作，含 D1／X2、授权、风险及 37 个保险平台操作；每个操作都有标签、中英文摘要和通用错误响应 |
| `schemas/insurance-platform.schema.json` | 机构、整机、零部件、操作者、运行、检测、维保、服务、产品、合作和导入的请求 Schema |
| `scripts/check-insurance-platform.mjs` | OpenAPI 语法、Draft 2020-12 请求模型、路径与操作总数及 37 个保险操作 |
| `scripts/check-responses.mjs` | 每个操作的通用错误响应（400、401、413、429）和 MQTT 传输配置版本 |
| `asyncapi.yaml` | 修订版蓝本目标 Topic 的 MQTT 5.0 over TLS 草案与消息边界 |
| `MIGRATION.md` | 旧字段、状态、Topic、安全文本与证据语义的迁移要求 |
| `README.en.md` | 本文档的完整英文版 |
| `MIGRATION.en.md` | 迁移说明的完整英文版 |
| `schemas/topic-migration.schema.json` | CR-012 映射文件的 JSON Schema Draft 2020-12 结构 |
| `mappings/cr012-topic-migration.json` | 版本化 Topic 映射、通道规则、字段保留和禁止双写策略 |
| `examples/cr012/messages.json` | 5 份带注册档案的完整正向报文 |
| `examples/cr012/cases.json` | 5 个正向＋18 个负向迁移场景 |
| `scripts/check-cr012.mjs` | 映射、Schema 链接、样例、场景和安全不变量检查 |

## 设备 Profile：模拟设备与真实设备

一份 Profile 描述一台设备。`security.trust_state` 决定适用哪一组规则：

| 字段 | 模拟设备 | 只读测试的真实设备 |
| --- | --- | --- |
| `profile_version` | `1.0.0-draft` 或 `1.1.0` | `1.1.0` |
| `security.trust_state` | `SIMULATED_UNTRUSTED` | `TEST_UNTRUSTED` |
| `security.profile_signature` | `UNSIGNED_SIMULATION` | `UNSIGNED_TEST` |
| `security.identity_mode` | `SIMULATED` 或 `MTLS_*` | `API_KEY` 或 `MTLS_*` |
| `capabilities.actions` | 标准动作 | 只能写 `["status.query"]` |
| `interfaces.endpoint` | `sim://…` | 设备在边缘主机上看到的地址 |
| `integration` | 不写 | 必填 `stage`、`vendor_sdk`、`onsite_stop` |

提交前先校验：

```bash
npm ci
npm run check:device-profile -- 你的文件.json
```

真实设备目前只有只读接入：连接器接收状态，不发送任何指令，软件停止也不发送。怎么接线、装 SDK、上报状态，见 `ousif-docs` 的 [设备接入手册](https://github.com/OUSIF-ose/ousif-docs/tree/main/devices)。

## 本草案修正的冲突

- 数据保护级别统一为 **L0–L3**，不再混用 D0–D3；风险评分与风险档位独立建模。
- `ACCEPTED` 只代表受理，物理完成使用 `SUCCEEDED` 等独立终态；旧 `COMPLETED` 仅作迁移别名。
- 结果不明使用 `UNKNOWN`，保留资源并对账，不把超时等同于失败。
- 蓝本目标 Topic 与运行站点的历史六段式 Topic 分开登记；任何旧格式只能经显式兼容层映射，不对控制消息双写。
- 厂商服务 `result=0`、模拟执行、实机动作完成和正式认证是不同证据等级。
- 蓝本个别复制残留中的 MD5、业务报文口令和控制流量 0-RTT 不作为实现依据；安全修订要求见 `ousif-docs/STANDARD_REVIEW_2026-12-04.md`。

这些变更属于**标准修订候选**，不表示归口组织已批准。Profile 冻结、自动正文生成、跨语言绑定发布和完整一致性认证仍需按变更流程完成。当前 Node.js 工程初稿、历史 Python 模拟器和蓝本目标架构必须分别标注，不能互相冒充交付证据。

## 当前校验

当前契约已通过 Protobuf 解析，以及 OpenAPI／AsyncAPI／JSON Schema 的语法解析。CR-014 新增 `scripts/check-device-profile.mjs`，使用 Ajv 按 Draft 2020-12 校验 3 份完整 Device Profile 示例，并验证 11 种错误写法均被拒绝，包括缺少本地安全项、启用凭据字段，以及真实设备声明运动动作或没有写现场停止方法。`scripts/check-insurance-platform.mjs` 使用 YAML、Ajv 和 ajv-formats 校验保险请求 Schema，核对 65 个路径、89 个操作和 37 个保险平台操作，并覆盖无效角色、空／超量导入和非法电量负向用例。`scripts/check-responses.mjs` 核对通用错误响应：每个操作都声明 429，除 `health` 外的 88 个操作声明 400 和 401，47 个带请求体的操作声明 413；API 密钥在根级为可选鉴权。本仓库只校验规范自身，不读取任何实现的源码；实现与规范是否一致，由实现方按固定的规范版本自检。后续仍应加入跨语言编译、更多样例、正文生成比对和实机行为测试，不以“能解析”替代语义评审。

中英文版本通过 `scripts/check-bilingual.mjs` 检查双向链接、共享标识符、数据级别、蓝本目标 Topic、历史 Topic、证据语义和必要章节。`scripts/check-cr012.mjs` 另外检查映射 Schema 链接、5 份完整报文、23 个正负向场景、字段保留和禁止发布规则；完整中英文 CR 见 `ousif-docs/CR-012_TOPIC_MIGRATION.md`。

修改 `README.md`／`README.en.md`、`MIGRATION.md`／`MIGRATION.en.md` 或 CR-012 机器可读交付物时，必须同时运行：

```bash
npm test
```

该检查同时由 `check-bilingual.yml` 在 push、pull request 和手动触发时执行。

## 版本与发布

规范以 Git tag 发布，tag 名为 `v` 加版本号，例如 `v0.9.0`。版本号须与 `openapi.yaml` 的 `info.version` 和 `package.json` 一致，由 `npm test` 检查；`asyncapi.yaml` 描述的 MQTT 传输配置另有自己的版本号（当前为 `1.0.0-draft`，登记在 `package.json` 的 `ousif.transportProfiles.mqtt`，由 `npm test` 核对），随规范 tag 一起发布。已发布的 tag 不再改动，规范有任何变化都发布新版本。发布时由 Owner 在 Actions 页对 `main` 运行 `Release` 工作流（或推送 tag）：`release.yml` 重新运行全部检查，通过后才创建 `v` 加版本号的 tag 和 GitHub Release，并附上 `openapi.yaml` 和 `asyncapi.yaml`；各版本说明见 `releases/` 目录。实现和一致性测试按固定 tag 引用规范，不跟随 `main`。

## 参与修订

请提交场景、问题、影响范围、字段级修改、兼容策略和测试证据。任何真实控制语义变更还需说明本地安全面、租约、授权、过期和人工接管行为。标准 CR、六阶段编制流程和准出条件见 `ousif-docs` 的标准修订与新版本立项建议报告。

GitHub 主站：[OUSIF-ose](https://github.com/OUSIF-ose)；Gitee 镜像：[ousif](https://gitee.com/ousif)。

<!-- OUSIF-ENGLISH-SECTION -->
## 完整英文版

[阅读完整英文版（Full English version）](README.en.md)。中英文版本须在同一变更中同步更新。
