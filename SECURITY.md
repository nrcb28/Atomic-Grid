# Security audit — 0.12.1
Scope: static review of 0.12 game save/import, WebView bridge, Rust FFI, C++ geometry and ARM64 matrix integration. Local offline game; no INTERNET permission. Findings are not evidence of remote compromise.

| Finding | Mitigation |
|---|---|
| Save data accepted huge finite numbers and near-unsafe counters | Bound imported balances, resource counts, dates and prices; safe cent rounding; reject unsafe inventory changes |
| Save collections could be arbitrarily large or deeply nested | Bound input, depth, arrays and selected text fields; reject prototype-related keys before migration |
| Checkpoint sequence could lose precision | Bound sequence and stop writes on exhaustion |
| Malformed UTF-8 silently substituted | Strict decoding for plain and compressed saves |
| WebView debug and resource loading defense in depth | Disable debugging, allow only bundled asset requests, restrict document CSP |
| Native draw count not checked against allocated GPU buffer | Validate buffer/program and buffer size; clamp camera aspect |
| Rust FFI pointer alignment/overlap not checked | Reject obvious alignment, range overflow and overlap; caller still owns validity and lifetime |
| Restoring a game left stale analytical reports | Cancel scenarios and reset reports on restoration |

New regression tests and C++ ASan/UBSan plus Rust overflow-check jobs run in CI. These do not prove absence of all bugs; Android runtime, GPU driver behavior, slow external document providers, peak-memory/performance, release signing and full dependency audit remain open. The game still uses inline script for its legacy UI; CSP is defense in depth, not proof against all script injection.
