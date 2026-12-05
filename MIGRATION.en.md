# OUSIF V1 Contract Migration Guide (Draft)

> This is the full English translation of [`MIGRATION.md`](MIGRATION.md). The Chinese document is the working source of truth; both language versions must be updated in the same change.

This draft removes semantic divergence among existing documents, Python examples and the running site. It does not indicate that a group standard has been approved. The standards working group's change process must be completed before formal release.

## Separate data levels from risk

Early Python examples used `D0–D3`, while the overall architecture used `L0–L3`. This draft standardizes on `DATA_L0–DATA_L3` (represented as `L0–L3` in JSON) and defines them as protocol protection levels, not as a statutory data classification. Risk no longer reuses L0–L3: risk scores range from 0 to 100, and risk bands are `GREEN / YELLOW / RED / UNKNOWN`.

## Command transactions

`ACCEPTED` only indicates acceptance and must not be treated as successful physical execution. Terminal states are `SUCCEEDED / FAILED / CANCELLED / ABORTED / EXPIRED`. Use `UNKNOWN` when the execution outcome cannot be confirmed; retain the necessary resources and perform reconciliation instead of automatically resending. `COMPLETED` in legacy Python examples is a migration alias for `SUCCEEDED`; new implementations must not emit the legacy value.

## Topics and versions

Existing materials contain a legacy five-segment topic, a six-segment topic used by the running site, and another six-segment description that includes the device type. This draft adopts the running site's six-segment form as the candidate baseline: `ousif/v1/{tenant_id}/{device_id}/{channel}/{direction}`. The device type is obtained from the registry and is not maintained redundantly in the topic. This choice still requires approval at a standards meeting. Legacy topics may only be mapped through an explicit compatibility layer; they must not be written twice in a way that creates duplicate side effects.

## Unified envelope

Commands, acknowledgements, telemetry, events and governance messages share a unified envelope containing `message_id`, `transaction_id`, `correlation_id`, source and target, sequence, occurrence, sending and expiry times, state version, authorization context, trace identifier and payload. Northbound JSON timestamps use RFC 3339 / ISO 8601 with a time zone; Protobuf uses `google.protobuf.Timestamp`.

## Simulated and live-device evidence

`simulation=true` only proves execution through a simulated chain. It is not evidence of vendor compatibility or live-device safety. A vendor service's `result=0` only proves that the service returned an acceptance result; physical completion requires separate task-result or on-site evidence. Real control must validate authorization, validity periods and control leases. Local safety mechanisms always take precedence.
