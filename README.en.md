# OUSIF Protocol Spec

[![Checks](https://github.com/OUSIF-ose/ousif-protocol-spec/actions/workflows/check-bilingual.yml/badge.svg?branch=main)](https://github.com/OUSIF-ose/ousif-protocol-spec/actions/workflows/check-bilingual.yml)
[![Release](https://img.shields.io/github/v/release/OUSIF-ose/ousif-protocol-spec?label=release)](https://github.com/OUSIF-ose/ousif-protocol-spec/releases/latest)
[![Code license](https://img.shields.io/badge/code_and_schemas-Apache--2.0-blue)](LICENSE)
[![Documentation license](https://img.shields.io/badge/specification_text-CC_BY_4.0-blue)](LICENSE-CC-BY-4.0)

> Machine-readable contract drafts for OUSIF messages, devices, capabilities, command transactions, leases and transport boundaries.
>
> Dual naming: **Open Unmanned Systems Interconnection Framework** addresses system and scenario interconnection; **Open Unmanned Systems Interface Framework** addresses product-interface standardization. Both names share the same `.proto` contracts.
>
> This is the full English translation of [`README.md`](README.md). The Chinese document is the working source of truth; both language versions must be updated in the same change.

Specification documents are licensed under CC BY 4.0; code and schemas are licensed under Apache-2.0. [NOTICE](NOTICE) states which parts each covers; the full texts are in [LICENSE](LICENSE) (Apache-2.0) and [LICENSE-CC-BY-4.0](LICENSE-CC-BY-4.0).

## Revised-blueprint baseline

This repository follows the revised *OUSIF System Architecture Plan*, *OUSIF Connector Platform Construction Plan*, *OUSIF Standards Project Master List* and three scenario volumes. Engineering enhancements already reviewed and confirmed are retained:

- The five-level object model is scenario → function → device type → device category → device definition. A capability cluster comprises **commands, attributes and events**; the legacy “attributes / events / services” device-model wording must not replace this cluster model.
- Capability levels are **Level 1 basic onboarding, Level 2 remote control and Level 3 intelligent collaboration**. Data-protection levels are **L0–L3**, while conformance-certification levels are **L1–L4**. These are separate models; “L1” alone is not an unambiguous claim.
- The target southbound topic is `ousif/{tenant_id}/{device_type}/{device_id}/{message_type}/{direction}`. The unified envelope's `spec_version` carries the protocol version. The existing `ousif/v1/{tenant_id}/{device_id}/{channel}/{direction}` form is accepted only as an explicit migration input; see [MIGRATION.md](MIGRATION.md).
- The 18-character code comprising 2 type digits, 4 vendor digits and 12 serial digits is a candidate internal interconnection identifier proposed by the blueprint and remains subject to consensus at a standards meeting. It does not replace a statutory unique product identifier, real-name registration number or vendor serial number.

## File map

| File | Purpose |
|---|---|
| `ousif/v1/ousif_v1.proto` | Protobuf semantic baseline for the unified envelope, devices, capabilities, telemetry, commands, results and leases |
| `schemas/envelope.schema.json` | JSON Schema Draft 2020-12 validation definition for JSON messages |
| `schemas/device-profile.schema.json` | CR-014 Device Profile: identity, capabilities, performance, interfaces, collaboration and security; separate rules for simulated devices and physical devices under read-only test |
| `examples/device-profile.ugv.json` | Complete Profile of a simulated device (UGV) |
| `examples/device-profile.agibot-d1-ultra.json`, `examples/device-profile.agibot-x2-ultra.json` | Complete Profiles of physical devices under read-only test (AgiBot D1 Ultra, Lingxi X2 Ultra) |
| `scripts/check-device-profile.mjs` | Validates 3 complete examples and 11 negative cases; also validates your own files |
| `openapi.yaml` | Northbound REST API: 65 paths and 89 operations, including D1/X2, authorization, risk and 37 insurance-platform operations; every operation has a tag, a bilingual summary and the shared error responses |
| `schemas/insurance-platform.schema.json` | Request schemas for organizations, assets, components, operators, observations, inspections, maintenance, service plans, products, partnerships and imports |
| `scripts/check-insurance-platform.mjs` | OpenAPI syntax, Draft 2020-12 request models, path and operation counts, and 37 insurance operations |
| `scripts/check-responses.mjs` | The shared error responses (400, 401, 413, 429) of every operation and the MQTT transport profile version |
| `asyncapi.yaml` | Draft MQTT 5.0 over TLS binding and message boundaries for the revised blueprint's target topic |
| `MIGRATION.md` | Migration requirements for legacy fields, states, topics, security wording and evidence semantics |
| `README.en.md` | Full English translation of this document |
| `MIGRATION.en.md` | Full English translation of the migration guide |
| `schemas/topic-migration.schema.json` | JSON Schema Draft 2020-12 structure for the CR-012 mapping file |
| `mappings/cr012-topic-migration.json` | Versioned topic mappings, channel rules, field preservation and dual-write prohibition |
| `examples/cr012/messages.json` | Five complete positive messages with registry records |
| `examples/cr012/cases.json` | Five positive + 18 negative migration cases |
| `scripts/check-cr012.mjs` | Mapping, schema-link, fixture, case and safety-invariant checks |

## Device Profile: simulated and physical devices

One Profile describes one device. `security.trust_state` decides which rules apply:

| Field | Simulated device | Physical device under read-only test |
| --- | --- | --- |
| `profile_version` | `1.0.0-draft` or `1.1.0` | `1.1.0` |
| `security.trust_state` | `SIMULATED_UNTRUSTED` | `TEST_UNTRUSTED` |
| `security.profile_signature` | `UNSIGNED_SIMULATION` | `UNSIGNED_TEST` |
| `security.identity_mode` | `SIMULATED` or `MTLS_*` | `API_KEY` or `MTLS_*` |
| `capabilities.actions` | standard actions | only `["status.query"]` |
| `interfaces.endpoint` | `sim://…` | the device address as seen by the edge host |
| `integration` | absent | required: `stage`, `vendor_sdk`, `onsite_stop` |

Validate a file before submitting it:

```bash
npm ci
npm run check:device-profile -- your-file.json
```

Physical devices have read-only access for now: the connector receives state and sends no command, not even a software stop. The [device integration manuals](https://github.com/OUSIF-ose/ousif-docs/tree/main/devices) in `ousif-docs` cover wiring, the vendor SDK and state reporting.

## Conflicts resolved by this draft

- Data-protection levels are unified as **L0–L3**; D0–D3 is no longer mixed into the model. Risk scores and risk bands are modeled independently.
- `ACCEPTED` only indicates acceptance. Task outcomes are reported separately using terminal states such as `SUCCEEDED`; legacy `COMPLETED` is retained only as a migration alias.
- `UNKNOWN` is used when the outcome is uncertain. Resources are retained for reconciliation; a timeout is not automatically treated as a failure.
- The blueprint target topic and the running site's legacy six-segment topic are registered separately. Legacy forms require an explicit compatibility mapping and must never cause a control message to be written twice.
- Vendor service `result=0`, simulated execution, a verified device action and formal certification are different levels of evidence.
- MD5, passwords in business messages and 0-RTT for control traffic appear in isolated copied remnants of the blueprint but are not implementation requirements. The required security revisions are recorded in `ousif-docs/STANDARD_REVIEW_2026-12-04.md`.

These changes are **revision candidates** and do not imply approval by the responsible standards organization. Profile freezing, automatic prose generation, cross-language binding publication and full conformance certification must still follow the change process. The current Node.js engineering draft, the historical Python simulator and the blueprint target architecture must be labelled separately; none may be used as delivery evidence for another.

## Current validation

The current contracts have passed Protobuf parsing and syntax parsing of OpenAPI, AsyncAPI and JSON Schema. CR-014 adds `scripts/check-device-profile.mjs`, which uses Ajv to validate 3 complete Device Profiles against Draft 2020-12 and verifies that 11 kinds of mistakes are rejected, including missing local safety, enabled credential fields, and a physical device that declares a motion action or no on-site stop. `scripts/check-insurance-platform.mjs` uses YAML, Ajv and ajv-formats to validate insurance request schemas, check the counts of 65 paths, 89 operations and 37 insurance-platform operations, and exercise negative cases for invalid roles, empty/oversized imports and invalid battery values. `scripts/check-responses.mjs` checks the shared error responses: every operation declares 429, the 88 operations other than `health` declare 400 and 401, and the 47 operations with a request body declare 413; the API key is optional at the root. This repository checks the specification only and never reads an implementation's source code; each implementation checks itself against a pinned specification version. Cross-language compilation, more examples, generated-prose comparison and live-device behavior tests remain subsequent work. Successful parsing is not a substitute for semantic review.

`scripts/check-bilingual.mjs` checks reciprocal links, shared identifiers, data-level ranges, the blueprint target topic, the legacy topic, evidence semantics and required sections across the Chinese and English versions. `scripts/check-cr012.mjs` additionally checks the mapping schema link, five complete messages, 23 positive / negative cases, field preservation and the publication prohibition. The complete bilingual CR is available in `ousif-docs/CR-012_TOPIC_MIGRATION.md`.

After editing `README.md` / `README.en.md`, `MIGRATION.md` / `MIGRATION.en.md` or the CR-012 machine-readable deliverables, run:

```bash
npm test
```

The same check runs through `check-bilingual.yml` on pushes, pull requests and manual dispatches.

## Versions and releases

The specification is released as Git tags named `v` plus the version, for example `v0.9.0`. The version must match `info.version` in `openapi.yaml` and `package.json`, which `npm test` checks. The MQTT transport profile described by `asyncapi.yaml` has its own version (currently `1.0.0-draft`, registered as `ousif.transportProfiles.mqtt` in `package.json` and checked by `npm test`) and is released with the specification tag. A published tag is never changed; any change to the specification is released as a new version. To release, an Owner runs the `Release` workflow on `main` from the Actions tab (or pushes a tag): `release.yml` reruns every check and, only if they pass, creates the tag `v` plus the version and a GitHub Release with `openapi.yaml` and `asyncapi.yaml` attached; notes for each version are in the `releases/` directory. Implementations and conformance tests reference the specification by a fixed tag, not by `main`.

## Contribute to a revision

Submit the scenario, problem, scope of impact, field-level change, compatibility strategy and test evidence. Any change to real control semantics must also describe local safety behavior, leases, authorization, expiry and human takeover. The standards CR process, six-stage drafting workflow and exit criteria are documented in the standards revision and new-version project proposal in `ousif-docs`.

Primary site: [OUSIF-ose on GitHub](https://github.com/OUSIF-ose); mirror: [ousif on Gitee](https://gitee.com/ousif).
