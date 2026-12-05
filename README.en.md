# OUSIF Protocol Spec

> Machine-readable contract drafts for OUSIF messages, devices, capabilities, command transactions, leases and transport boundaries.
>
> This is the full English translation of [`README.md`](README.md). The Chinese document is the working source of truth; both language versions must be updated in the same change.

Specification documents are licensed under CC BY 4.0; code and schemas are licensed under Apache-2.0. See [LICENSE](LICENSE).

## File map

| File | Purpose |
|---|---|
| `ousif/v1/ousif_v1.proto` | Protobuf semantic baseline for the unified envelope, devices, capabilities, telemetry, commands, results and leases |
| `schemas/envelope.schema.json` | JSON Schema Draft 2020-12 validation definition for JSON messages |
| `openapi.yaml` | Northbound REST API of the current Node.js reference implementation, including D1 teleoperation sessions and X2 guide actions |
| `asyncapi.yaml` | Candidate MQTT 5.0 over TLS topics and message boundaries |
| `MIGRATION.md` | Migration requirements for legacy fields, states, topics and evidence semantics |
| `README.en.md` | Full English translation of this document |
| `MIGRATION.en.md` | Full English translation of the migration guide |

## Conflicts resolved by this draft

- Data-protection levels are unified as **L0–L3**; D0–D3 is no longer mixed into the model. Risk scores and risk bands are modeled independently.
- `ACCEPTED` only indicates acceptance. Task outcomes are reported separately using terminal states such as `SUCCEEDED`; legacy `COMPLETED` is retained only as a migration alias.
- `UNKNOWN` is used when the outcome is uncertain. Resources are retained for reconciliation; a timeout is not automatically treated as a failure.
- The candidate topic is `ousif/v1/{tenant_id}/{device_id}/{channel}/{direction}`. Any legacy format must pass through an explicit compatibility layer.
- Vendor service `result=0`, simulated execution, a verified device action and formal certification are different levels of evidence.

These changes are **revision candidates** and do not imply approval by the responsible standards organization. Profile freezing, automatic prose generation, cross-language binding publication and full conformance certification must still follow the change process.

## Current validation

The current contracts have passed Protobuf parsing and syntax parsing of OpenAPI, AsyncAPI and JSON Schema. CI should additionally cover cross-language compilation, sample-message schema validation, generated-prose comparison and negative tests. Successful parsing is not a substitute for semantic review.

`scripts/check-bilingual.mjs` checks reciprocal links, shared identifiers, data-level ranges, topics, evidence semantics and required sections across the Chinese and English versions. After editing `README.md` / `README.en.md` or `MIGRATION.md` / `MIGRATION.en.md`, run:

```bash
npm test
```

The same check runs through `check-bilingual.yml` on pushes, pull requests and manual dispatches.

## Contribute to a revision

Submit the scenario, problem, scope of impact, field-level change, compatibility strategy and test evidence. Any change to real control semantics must also describe local safety behavior, leases, authorization, expiry and human takeover.

Primary site: [OUSIF-ose on GitHub](https://github.com/OUSIF-ose); mirror: [ousif on Gitee](https://gitee.com/ousif).
