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

## 0.12.2 — second pass

- New private checkpoint format adds CRC-32 of sequence and payload; old v1 checkpoints and raw saves remain readable. CRC detects accidental corruption only, not deliberate editing or authentication. Export remains JSON.
- External document I/O moved to a single background executor; concurrent file selections are gated and activity destruction cancels queued work. Providers can still ignore interrupt or block their own I/O; no hard timeout guarantee. Large imports still cross JNI/WebView via strings.
- Shipment prices, route quantities, contract bonuses and aggregate stock constrained to game rules; invalid path indices rejected; path reconstruction now linear.
- Strict UTF-8 encoding rejects unpaired surrogates. Rust release arithmetic checks enabled, and concurrent survey stress tests added.
- CI: 2,000 deterministic malformed-save mutations, 10,000 libFuzzer iterations with ASan/UBSan, ARM64 parity, release overflow checks. APK compilation depends on security and ARM64 jobs. Separate dependency inventory records Gradle build/runtime graph and rejects unexpected external Rust packages. This is not a CVE database scan, nor a full device memory/race audit. ThreadSanitizer, CodeQL, production signing and runtime instrumentation remain pending.

## 0.12.3 — transactional live game and native hardening

- Live UI actions and daily ticks now mutate a draft and only replace the authoritative state after validation. Exceptions and rejected actions leave the prior game untouched. This adds copying and validation overhead; forecast copies retain the existing fast loop. Large-map CPU and RAM cost needs device measurement.
- Building IDs and maintenance-order counters stop before exhaustion. Validation uses indexed membership for building levels, modules and city occupancy instead of repeated linear scans.
- Private checkpoint reads now use bounded streaming after AtomicFile recovery rather than readFully; external export uses strict UTF-8. Stream limits also apply to decompression, including stalled zero-byte reads.
- Native C++ stack protector, hidden C++ symbols and RELRO/NOW/non-executable stack linker settings added. Actual ELF verification and Android runtime testing remain pending. ARM64 assembly is not instrumented by sanitizers.
- Rust FFI worker counts reject out-of-range values; boundary tests cover u32 maximum sums, untouched output on rejected calls, and 1,000 deterministic malformed tile cases. CI adds Clang static analysis and Clippy correctness lint. No claim of ThreadSanitizer or full CVE coverage.

## 0.12.4 — authenticated native checkpoints and binary verification

- New private .auth files wrap compressed save bytes with HMAC-SHA-256, domain-separated by checkpoint slot and stored with AtomicFile. Android Keystore generates a non-exportable application key; no assumption of hardware-backed storage. MAC verified before decompression. Prior native files remain readable until their slot is migrated; a legacy copy is removed only after authenticated readback succeeds. When an authenticated file exists, that slot does not fall back to unauthenticated native data on failure. If key is lost while authenticated files remain, new native signing is refused. No encryption or anti-rollback guarantee; deleting files or replaying a previously authenticated record is outside protection. Browser fallback and portable JSON imports remain unauthenticated. App reinstall/key loss may make private saves unreadable, so export a portable copy before uninstalling. Native Keystore behavior still needs device testing.
- Portable host JCA tests verify wrong-key/slot rejection, changed bytes, truncation and maximum lengths. Stress tests exercise 2,000 daily transactions and 100 large-world transactions with checkpoint recovery; not a device memory benchmark.
- Each APK now requires apksigner verification and host readelf checks of the app's own native library: non-executable stack, GNU_RELRO plus immediate binding, no TEXTREL, expected ABIs and JNI symbols. Stack protector references are reported, not required. Artifact includes SHA-256 checksum. APK remains debug-signed; no production trust claim or third-party library audit.

## 0.12.5 — resource pressure and authenticated-save failure handling

- Android bridge advertises authenticated checkpoint policy. If a native HMAC write fails, the UI no longer silently creates an unauthenticated browser checkpoint; it reports failure and keeps the dirty state. Portable export remains available. Legacy local checkpoints can still be recovered and are marked as needing migration; no claim of rollback resistance. Old browser and preview compatibility remains.
- Android memory callbacks pause live simulation, cancel scenario workers, save if possible and discard WebGL resources. Diagnostic screen reports Java and native heap allocation (not whole-process PSS or GPU memory). Forecast worker budget reduces to one for 10,000 tiles or limited available RAM, and cooperative mode under pressure. No guarantee of recovery from Android process death.
- Rust survey FFI uses a nonblocking single-call gate, preserving the per-call maximum of four worker threads; concurrent callers receive failure and may use their fallback. Output remains untouched on rejection. Fallible vector reservation and scoped thread creation added. This does not make all process allocations fallible.
- Separate host C++ ThreadSanitizer job exercises 800 concurrent mesh, matrix, mathematical and market calculations. It does not instrument Android GPU drivers, Rust or hand-written assembly. It is an independent diagnostic job, not an APK build gate. Full dependency CVE scan and device testing remain pending.

Dependency workflow now resolves Maven coordinates from Gradle's resolution graph (root/app buildscript and debug runtime), combines registry Rust dependencies, writes a component-list CycloneDX 1.5 SBOM and checks exact versions against the OSV batch API. Reports distinguish configurations in the SBOM; any advisory match fails the separate inventory job for review, and network/partial-response failures do not count as a clean scan. This is not a full build-tool, SDK, native-system or GitHub Actions audit. No dependency or network access added to the Android runtime. UI-hidden callback alone no longer sets permanent memory pressure; the presence of the new checkpoint policy method prevents a failed policy call from causing an unsigned fallback.

### 0.23.2
Recovery refuses deeply nested checkpoint envelopes, invalid dictionary shapes and malformed daily histories. Automatic writes and normal actions are blocked while authenticated recovery is unavailable. Lists are paginated to bound UI allocation. These are defense-in-depth measures; there is no claim of rollback protection, external penetration testing or complete dependency remediation.
