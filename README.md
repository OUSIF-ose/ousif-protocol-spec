# ousif-protocol-spec

> OUSIF 协议规范与 Schema：连接器 API、消息契约、设备发现与能力协商的唯一真源。

[![License: CC BY 4.0](https://img.shields.io/badge/License-CC%20BY%204.0-lightgrey.svg)](LICENSE)

## 关于 OUSIF

OUSIF（开放式无人系统接口标准体系）用适配器把厂商私有协议翻译为统一开放标准，让设备一次接入、全域互联，平台一次开发、多品牌即插即用。

- GitHub: https://github.com/OUSIF-ose ｜ Gitee: https://gitee.com/calvinusys
- 运行参考站点：https://152.136.39.242/ousif/
- 交流与调研演示：http://43.136.64.97/

## 本仓库定位

| 项目 | 内容 |
|---|---|
| 层级 | 协议与标准 |
| 格式 | Markdown / JSON Schema / Protobuf |
| 责任 SIG | Protocol SIG |
| 许可 | 规范文档 CC-BY-4.0；代码与 Schema Apache-2.0 |

## V1.0 草案四个关键设计

1. **物模型三要素**：属性 / 事件 / 服务，能力可自动发现。
2. **能力分级 L1–L5**：V1.0 实现到 L4，L5 保留等级号；小设备只做 L1–L2 即可接入。
3. **六级 Topic 七通道**：遥测 / 指令 / 事件 / 请求 / 状态 / 实时遥控各走各道。
4. **18 位设备编码**：2 位类型 + 4 位厂商 + 12 位序列；厂商 SN 作别名映射，身份统一治理。传感器与网关按主体用途核定编码大类。

## 已发布标准与在编工作

- T/SZUIA 090-2025《全空间无人体系 术语和定义》
- T/SSCIA 001-2023《开放式无人系统接口协议指令集（第一阶段）》，第一阶段覆盖低速无人车
- 统一协议 V1.0 在编，内置新老标准桥接

## 与运行实现的对应

站点 v0.6.0 的消息契约要求：遥测携带唯一 `message_id`、`boot_id` 与递增 `sequence`，时间用 UTC ISO 8601；指令先回报 `ACCEPTED`，再回报 `SUCCEEDED` / `FAILED`；无法确认时记 `UNKNOWN` 并保留资源占用，不自动重发。设备绑定固定协议版本，新版本不自动升级。

## 参与共建

协议变更需 Protocol SIG 评审，并附 `ousif-conformance-suite` 测试用例；CLA/DCO 双轨。接入工具包：https://github.com/OUSIF-ose/ousif-cli/releases/download/adapter-kit-v0.6.0/ousif-adapter-kit.zip 。GitHub/Gitee 通过镜像工作流对齐。

## 许可

规范文档 CC-BY-4.0；参考代码与 Schema Apache-2.0。详见 [LICENSE](LICENSE)。
