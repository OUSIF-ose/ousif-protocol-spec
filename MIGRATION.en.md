# OUSIF V1 Contract Migration Guide (Draft)

> This is the full English translation of [`MIGRATION.md`](MIGRATION.md). The Chinese document is the working source of truth; both language versions must be updated in the same change.

This draft removes semantic divergence among existing documents, Python examples, the running site and the revised blueprint. It does not indicate that a group standard has been approved. The standards working group's change process must be completed before formal release.

## Separate data levels from risk

Early Python examples used `D0–D3`, while the overall architecture used `L0–L3`. This draft standardizes on `DATA_L0–DATA_L3` (represented as `L0–L3` in JSON) and defines them as protocol protection levels, not as a statutory data classification. Risk no longer reuses L0–L3: risk scores range from 0 to 100, and risk bands are `GREEN / YELLOW / RED / UNKNOWN`.

The blueprint uses Level 1 / 2 / 3 for capability and L1 / L2 / L3 / L4 for conformance certification. Machine-readable declarations may use the separate `CAP-L*`, `DATA-L*` and `CERT-L*` namespaces to avoid confusion with `RISK-*` or other scales. Reader-facing standards prose retains blueprint terminology such as Level 1–3.

## Command transactions

`ACCEPTED` only indicates acceptance and must not be treated as successful physical execution. Terminal states are `SUCCEEDED / FAILED / CANCELLED / ABORTED / EXPIRED`. Use `UNKNOWN` when the execution outcome cannot be confirmed; retain the necessary resources and perform reconciliation instead of automatically resending. `COMPLETED` in legacy Python examples is a migration alias for `SUCCEEDED`; new implementations must not emit the legacy value.

## Topics and versions

The revised blueprint defines the target southbound topic as `ousif/{tenant_id}/{device_type}/{device_id}/{message_type}/{direction}`. `device_type` must match the frozen type in the device registry, and `message_type` must identify a registered message contract. The unified envelope's `spec_version` carries the protocol version; no version segment in the topic is used to infer it.

The `ousif/v1/{tenant_id}/{device_id}/{channel}/{direction}` form used by the existing site and earlier drafts remains a **legacy migration input** and is no longer the target for new implementations. Migration requires the following:

1. Populate and validate `device_type` from the device registry, and map the legacy `channel` explicitly to a registered `message_type`.
2. Preserve the original `message_id`, `transaction_id`, `correlation_id`, sequence and occurrence time, and produce an auditable mapping record.
3. Read-only data such as telemetry may undergo mapping validation during a controlled migration window. Control commands must never be written to both old and new topics, and a mapping retry must not cause a second physical action.
4. Switch a Profile to the target topic only after positive and negative tests, disconnection recovery and unknown-outcome reconciliation pass. The retirement date of the legacy route must be published with the corresponding release.

Other five-segment or vendor topics also require an explicit compatibility layer. Their fields must not be guessed, and their control messages must not be passed through directly.

## Unified envelope

Commands, acknowledgements, telemetry, events and governance messages share a unified envelope containing `message_id`, `transaction_id`, `correlation_id`, source and target, sequence, occurrence, sending and expiry times, state version, authorization context, trace identifier and payload. Northbound JSON timestamps use RFC 3339 / ISO 8601 with a time zone; Protobuf uses `google.protobuf.Timestamp`.

## Security algorithms and legacy wording

MD5, FTP / FTPS passwords, enterprise passwords in business messages and TLS 0-RTT for control traffic must not be carried from an old standard or copied blueprint remnant into a new implementation. File digests must use at least the SHA-256 family and be signature-verified according to the applicable Profile. Uploads require a controlled secure channel and short-lived authorization; passwords must never enter business messages or logs. L3 control and safety-critical messages require replay protection, and 0-RTT must not be used for them. These changes require recorded CRs; published historical standards texts must not be overwritten directly.

## Simulated and live-device evidence

`simulation=true` only proves execution through a simulated chain. It is not evidence of vendor compatibility or live-device safety. A vendor service's `result=0` only proves that the service returned an acceptance result; physical completion requires separate task-result or on-site evidence. Real control must validate authorization, validity periods and control leases. Local safety mechanisms always take precedence.
