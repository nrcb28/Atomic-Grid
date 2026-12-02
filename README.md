# Atomic Grid Android — alfa 0.8.0

Actualización de la 0.7. Conserva el esquema de juego v6, la simulación, las partidas históricas compatibles y el paquete Android 10+. No se cambian las reglas del motor nuclear ficticio.

## Novedades
- Ajustes > Rendimiento: modo Automático, alternativo a Ahorro/Equilibrado/Calidad. Usa media móvil del tiempo de preparación de interfaz en CPU y periodos de espera para evitar cambios rápidos. No mide FPS reales ni tiempo de GPU. El modo manual no cambia automáticamente. Mantiene máximo 100 parcelas detalladas.
- Minimap regional desplegable: resumen de hasta 100 sectores, con edificios, ciudades y sector seleccionado; pulsar para navegar. No dibuja geometría adicional de las parcelas del mundo.
- Diagnóstico local bajo demanda en Ajustes: tiempo del último tick y preparación de interfaz, perfil efectivo, RAM del sistema, núcleos lógicos disponibles, batería, estado térmico categórico de Android (no grados Celsius) y tamaño de los checkpoints. En navegador los indicadores no disponibles se indican explícitamente. No hay telemetría ni conexiones.
- Compresión GZIP de checkpoints en el almacenamiento privado Android con AtomicFile. Si comprimir aumenta tamaño, usa JSON original; lee JSON previo sin migración. Límite de 8 MiB en entrada y salida descomprimida, rechazo de GZIP corrupto. Las exportaciones siguen siendo JSON para mantener compatibilidad; los archivos privados comprimidos no son legibles por versiones anteriores de la app. El navegador sigue guardando JSON. La compresión implica trabajo de CPU; no se ha medido el impacto móvil.
- CI añade pruebas Java del codec; conserva matriz APK con y sin NDK. No se ha ejecutado CI ni compilado el APK localmente.

## Verificación
`node --test tests/*.test.js`: 71 pruebas superadas (65 anteriores + 6 nuevas). Java JDK: 8 comprobaciones del codec. C++ escritorio: 5 comprobaciones. Ver TEST_RESULTS.txt. No hay SDK/NDK Android ni Rust localmente; no se ha validado la interfaz física, RAM, batería, GPU, estado térmico, compilación del APK ni integración JNI Android. Para compilar seguir las instrucciones históricas de Android Studio / GitHub Actions. El HTML autónomo permite probar el juego en navegador sin los servicios Android.

---

# Atomic Grid Android — alfa 0.7.0 (rendimiento y resiliencia)

Actualización de la alfa 0.6. Motor de simulación y esquema de partidas v6 conservados; versión de aplicación 0.7.0.

## Cambios de rendimiento
- Sector visible fijo de 10 × 10; búsqueda indexada de edificios por parcela y filtrado de ciudades y aristas locales. El mundo completo sigue simulado.
- Tres perfiles: Ahorro (3D deshabilitado y 0 vehículos dibujados), Equilibrado (12 vehículos, máximo 960 × 540 píxeles de buffer), Calidad (24 vehículos, máximo 1280 × 720). Los vehículos permanecen estáticos cuando se pausa; se respeta la preferencia del sistema de movimiento reducido. El perfil no modifica las reglas del motor.
- WebGL bajo demanda: compara una firma de la geometría visible, selección, cámara, calidad y resolución. Conserva canvas, programa y buffer entre actualizaciones; descarta recursos al ocultar la vista y recupera contexto perdido. El mapa 2D permanece disponible.
- Reloj sin sondeo periódico en pausa, segundo plano o mientras se editan campos. Agrupación de guardados cada 3 s durante la simulación; guardado inmediato en comandos, pausa y exportación. Un cierre abrupto puede perder los últimos cambios no guardados.
- Dos checkpoints alternos, con número de secuencia y validación del motor. Si el más reciente no es válido, se usa el anterior. Android usa AtomicFile en almacenamiento privado, con respaldo en localStorage si falla la escritura nativa. Las copias anteriores v2–v6 se leen sin cambiar el esquema. La v1 sigue siendo incompatible. Límite nativo de 8 MiB por archivo; cuotas del navegador dependen del dispositivo.
- Fallback científico: resultados de C++ contrastados con JavaScript; errores JNI, JSON inválido o discrepancias se resuelven con JavaScript. Aplica solo a los dos bancos generales de fluidos/materiales; no al motor completo.
- Sin Internet: todos los assets empaquetados, sin permiso INTERNET, cargas de red bloqueadas en WebView. El APK requiere Android 10+; la compilación inicial necesita descargar las herramientas.

## Pruebas y compilación
`node --test tests/*.test.js` — 65/65 pruebas locales, incluidas 14 nuevas. C++ escritorio: cinco comprobaciones superadas. `TEST_RESULTS.txt` contiene el registro. Las pruebas de interfaz son simuladas; no se ha verificado el renderizado físico de GPU ni la batería. Chromium headless no terminó en el entorno. Android SDK/NDK y Rust no disponibles localmente; no hay APK compilado. GitHub Actions tiene matriz `nativeMath: false/true` para generar dos APK de depuración, con y sin NDK; estos workflows aún no se han ejecutado. Para compilar localmente con Gradle y SDK: `gradle :app:assembleDebug` o `gradle -PnativeMath=true :app:assembleDebug` (requiere NDK 27.2.12479018 y CMake 3.22.1). No se ha medido el rendimiento físico ni se promete un porcentaje de mejora.

---
## Documentación histórica (alfa 0.6 y anteriores)

# Atomic Grid Android — 0.6.0-alpha

Juego de gestión industrial offline. Aplicación Android con contenedor Java/WebView y motor JavaScript independiente y determinista. Android 10 (API 29) o superior; WebView actualizado recomendado. No utiliza permisos de red, cuentas ni bibliotecas externas en ejecución. No es un motor 3D ni una implementación Godot.

## Compilar un APK

**Android Studio:** abrir esta carpeta como proyecto Gradle, usar JDK 17 y SDK Android 35. El proyecto fija AGP 8.7.3; usar Gradle 8.9 (instalación local o configuración de Android Studio). Si se necesita wrapper, ejecutar `gradle wrapper --gradle-version 8.9` con Gradle instalado. En Android Studio: Build > Build APK(s). Alternativamente, `gradle :app:assembleDebug`. Salida: `app/build/outputs/apk/debug/app-debug.apk`.

**GitHub Actions:** crear un repositorio propio (privado si se prefiere), subir el contenido completo de esta carpeta, incluida `.github/workflows/android.yml`. En Actions, seleccionar “Atomic Grid Android alpha”, Run workflow. Al finalizar correctamente, descargar el artefacto `Atomic-Grid-Android-Alpha-APK`, descomprimirlo e instalar el APK de depuración. El workflow instala SDK 35, usa Java 17 y Gradle 8.9, ejecuta las pruebas y lint. El archivo APK no está incluido: no se pudo instalar el SDK en el entorno de creación. El flujo CI se entrega configurado pero no ejecutado.

## Cómo jugar

1. Construir una mina en parcela 23, tratamiento en otra parcela terrestre y un centro logístico si se necesita espacio.
2. Pulsar +1 día o reanudar; las obras tardan varios días. Vender materiales desde Industria.
3. Construir una central ficticia; completar sus tres hitos virtuales y comprar créditos de combustible en Industria. La electricidad se vende automáticamente al mercado.
4. Aceptar contratos de Empresa, mantener instalaciones, contratar empleados y construir laboratorio y custodia. Como alternativa comercial, instalar Certificación y Fabricación virtual y completar sus hitos para disponer de una cadena ficticia integrada.
5. En Ajustes se puede iniciar una partida Normal, Sandbox o Desafío con semilla reproducible. Guardado automático local en cada acción/tick, pausa al salir de la app. Las partidas 0.2, 0.3 y 0.4 se migran al primer arranque si el guardado local está disponible; las partidas 0.1 no se migran; desinstalar o borrar datos elimina las partidas de esta alfa.

## Estructura

- `app/src/main/assets/engine.js`: estado, comandos, reloj discreto, economía, recursos, simulación y validación.
- `app/src/main/assets/index.html`: interfaz táctil con cinco pestañas.
- `app/src/main/java/.../MainActivity.java`: actividad Android, recursos locales, red bloqueada, ciclo de vida.
- `tests/engine.test.js`: pruebas automáticas; ejecutar `node --test tests/*.test.js`.
- `TEST_RESULTS.txt`: resultados reales de las pruebas locales.

## Límites

Motor comprobado con Node.js; compilación Gradle y comportamiento WebView/instalación en un dispositivo aún no verificados. Chromium bloqueó la navegación local; se verificaron las cinco vistas mediante un DOM simulado en Node.js, no mediante un navegador real. El guardado es local, no SQLite ni sincronización en nube. Logística regional con rutas por tramos y capacidad por envío, no vehículos animados ni congestión compartida; clima y gestión simplificados. Modelos nucleares totalmente ficticios, sin física o procedimientos operativos especializados. Banco didáctico energético genérico independiente. Faltan vehículos animados, simulación 3D, campaña extensa, prueba de accesibilidad y distribución firmada de producción.

## Novedades 0.3

- Tres ciudades con demanda variable. Selecciona parcelas y construye conexiones con sus vecinas desde **Construir infraestructura**. Las tres capas del mapa se pueden mostrar por separado.
- Carreteras y ferrocarriles: conecta un centro logístico terminado a una ciudad. En Industria elige material y cantidad, y pulsa **Enviar carga seleccionada** en una ruta regional. Las rutas se calculan con búsqueda en anchura; los plazos, costes y capacidades por envío son reglas de juego. Una expedición ya contratada continúa aunque se retire un tramo.
- Electricidad regional: conecta centrales ficticias a ciudades mediante líneas eléctricas. El mercado general tiene prioridad; el excedente puede venderse con una prima de 12%, respetando la demanda de la ciudad y la capacidad compartida de 80 MWh por tramo y día. No es un modelo de ingeniería eléctrica real.
- Siete misiones con recompensas únicas. Dos indicadores de presión competitiva modifican el precio comercial. No son empresas autónomas completas.
- Bancos didácticos independientes: calor sensible y circuito resistivo, además del balance energético anterior.
- 21 pruebas locales: 18 de motor (incluida regresión de 30 semillas x 120 días) y tres de interfaz con DOM simulado. No se ha compilado ni instalado el APK por falta del SDK Android.


## Novedades 0.4

- 12 instalaciones: se añaden parque solar, parque eólico, almacenamiento eléctrico y reciclaje de subproductos genéricos. La producción renovable depende de clima, condición y nivel.
- Baterías con capacidad de 160 MWh por nivel (240 con investigación), límite de carga y descarga de 40 MWh por nivel y pérdidas de carga abstractas del 10%. Se cargan con excedentes, se descargan ante déficit spot; se valida el balance diario y acumulado. Las baterías son ideales en descarga; no se modela una batería industrial real.
- Edificios ampliables hasta nivel 3, 6 investigaciones y 11 misiones. El reciclaje no procesa residuos nucleares, solo subproductos generales.
- Dos empresas autónomas con caja, ingresos, gastos, capacidad y reinversión. Mercado simplificado, no simulación competitiva exhaustiva. La central y toda la cadena nuclear siguen siendo ficticias y no operativas.
- Android: guardado privado adicional mediante AtomicFile; importación y exportación con el selector de documentos del sistema (máximo 2 MB, confirmación y validación del motor); respuesta háptica opcional; modo inmersivo; botón Atrás con pausa y confirmación de salida. No requiere permisos de almacenamiento generales ni Internet. Una copia exportada permite migrar una partida entre instalaciones compatibles. En navegador hay una alternativa de importación/exportación JSON.
- Gestos de zoom con dos dedos en mapa, distribución mejorada en pantallas pequeñas y orientación horizontal. No se ha comprobado el gesto físicamente en un teléfono.
- 31 pruebas Node: 26 de motor y 5 de interfaz simulada. Incluyen 3.600 jornadas de regresión original más 3.000 jornadas nuevas repetidas para comprobar determinismo. El fallo descubierto en la ampliación de rivales se corrigió limitando su capacidad a 160.
- El archivo TEST_RESULTS.txt refleja la ejecución real. La interfaz Java y los servicios nativos no se han compilado ni ejecutado: no hay SDK Android y la resolución DNS de dl.google.com falla. Chromium tampoco completó la navegación local. El flujo de CI y la generación del APK quedan por validar en un entorno con SDK. No se incluye APK, no se afirma que la compilación esté verificada.


## Novedades 0.5

- En Empresa: políticas salariales (estándar, bienestar y ahorro), moral y formación general en tres niveles. Cada curso dura tres días y cuesta 2.500 €, aumentando la productividad de las instalaciones mineras, de tratamiento y reciclaje. No altera los modelos nucleares ficticios.
- Órdenes de mantenimiento programadas a dos días, cancelables, con pago al ejecutarse. Si faltan fondos, la orden termina sin reparación y se registra una advertencia.
- Restauración de terrenos mineros: indicador de impacto abstracto, 18 €/unidad, sin regeneración de reservas ni modificación del inventario.
- Informes de ingresos y gastos por jornada, media de flujo de caja en hasta 14 días, estimación a 30 días y autonomía de tesorería. La previsión es lineal y no supone una garantía de rentabilidad.
- En Ajustes: dos bancos didácticos independientes adicionales (mecánica clásica y estadística descriptiva). Cinco bancos en total. Mejoras menores de accesibilidad y distribución táctil.
- Migración de guardados 0.4 a 0.5 sin modificar inventarios, caja, mapa ni ampliaciones. El historial de gestión comienza en la migración.
- 41 pruebas locales superadas (34 de motor, 7 de interfaz DOM simulada). La nueva regresión verifica 20 semillas, dos ejecuciones de 150 días por semilla (6.000 ticks), además de las 6.600 jornadas de regresión previas. Ver TEST_RESULTS.txt.
- Se conserva el contenedor Android Java/WebView y el flujo de compilación. No se ha compilado ni instalado el APK en este entorno; faltan SDK/Gradle y verificación en dispositivo real. No se ha implementado 3D nativo ni Rust. La vista previa HTML es autónoma.

## Novedades 0.6 — alfa ampliada

- Territorio ampliable desde 10×10 hasta 20×20, 50×50 y 100×100 (10.000 parcelas). La ampliación remapea ciudades, edificios, redes, restauraciones y trazados, preserva los recursos existentes y cuesta capital. Los sectores son de 10×10: usa sus coordenadas X/Y para navegar. Los biomas son etiquetas procedurales; las nuevas parcelas se generan determinísticamente. Solo se dibujan 100 parcelas por sector, aunque la simulación mantiene el mapa completo.
- Vista 3D opcional mediante WebGL, cámara orbitable, edificios volumétricos, módulos y redes. No es un motor 3D nativo; la construcción sigue realizándose en el mapa isométrico. La vista se dibuja bajo demanda, limita la densidad de píxeles y no mantiene un bucle GPU continuo. Dispositivos sin WebGL conservan el mapa isométrico.
- Camiones/trenes ilustrativos animados mediante SVG para expediciones regionales nuevas con trazado guardado; no representan una simulación física continua ni congestión. Las animaciones se limitan a 30 expediciones y al sector visible.
- Tres destinos comerciales ficticios, expediciones de mineral/material general con coste, plazo y pago al entregar. Asistente empresarial de reglas locales, opcional y sin IA generativa. No hay un modelo de empresas multinacionales completo.
- Taller de servicio, oficina y jardín para instalaciones generales. Taller reduce el desgaste general un 20%; los otros dos son visuales. Efecto de confirmación sintetizado opcional mediante WebAudio; no es una banda sonora ambiental completa.
- Bancos independientes de caudal y elasticidad lineal; no modifican la simulación nuclear ficticia. C++ con JNI opcional y fallback JavaScript. Código Rust de referencia independiente, aún no compilado ni integrado en el APK.
- Guardados v2–v5 migran a v6. En Android se conserva el límite de importación de 2 MB; el mapa vacío de 10.000 parcelas está por debajo de ese límite. No se garantiza el tamaño de toda partida futura muy compleja.
- 51 pruebas Node superadas (41 anteriores adaptadas al esquema v6 y 10 nuevas), 5 comprobaciones C++ de escritorio, biblioteca JNI compilada con las cabeceras JDK de escritorio. No se verificó ABI Android, Rust, renderizado GPU real, audio o gestos en un dispositivo. No se ha medido el consumo de batería ni se ha compilado un APK.

### Compilación opcional C++ para Android

Con SDK 35, Gradle 8.9, JDK 17 y NDK/CMake instalados:

```sh
sdkmanager 'ndk;27.2.12479018' 'cmake;3.22.1'
gradle -PnativeMath=true :app:assembleDebug
```

Sin la propiedad `nativeMath`, la app compila sin C++ y utiliza JavaScript. Para comprobar los módulos independientes: `g++ -std=c++17 native/cpp/test.cpp -o math_test && ./math_test`; `cargo test --manifest-path native/rust/Cargo.toml` (requiere Rust). No se incluyen binarios Android ni bibliotecas de escritorio.

## Alpha 0.9 — native backend development

Three independent debug APK variants in CI: JavaScript-only, C++ JNI, and Rust static library through JNI (ARM64 and x86_64). JavaScript remains the numerical reference and fallback; Rust and C++ provide generic educational calculations, not specialized nuclear models. On Linux, build Rust libraries with `bash scripts/build-rust-android.sh "$ANDROID_HOME/ndk/27.2.12479018"` before running `gradle -PrustMath=true :app:assembleDebug`. No new Android permissions. CI tests Rust/C++ ABI parity. Android graphics and parallel game simulation remain future work; no performance gain is asserted until measurements are available.

## Alpha 0.10 — native viewer and decision simulator

- Company → decision simulator: compare four fictional management policies over 7, 30 or 60 simulated days, using 4, 8 or 12 matched samples per strategy. Up to 48 separate copies of the game; deterministic random seeds, cash quantiles and frequency of low cash. Forecasts are not real-world predictions and never modify the live game.
- Up to three offline Web Workers when supported; cooperative time-sliced fallback, cancellation on backgrounding, no network dependency. This parallelizes scenario evaluation, not the authoritative game tick.
- Map → 3D nativo: optional read-only Android OpenGL ES 2.0 viewer of the current 100-tile sector, depth testing, static vertex buffer, orbit, pinch zoom and on-demand rendering. Existing WebGL/isometric map remains available. No Vulkan, complex textures, shadows or native game simulation yet.
- Android build retries temporary Maven HTTP 429 errors; ordinary build failures remain visible. New unit tests cover deterministic scenarios, untouched saves, standalone worker source and bounded sector serialization. Native visual and performance measurements still require actual Android hardware.

## Alpha 0.11 — own low-level renderer

No Unity, Godot or third-party game engine. The default Android build now includes the C++17 NDK renderer. It validates the fixed sector protocol, generates geometry, creates GLSL shaders and GPU vertex buffers, and computes camera matrices and draw calls in C++. On arm64-v8a the matrix multiplication uses a handwritten AAPCS64 NEON assembly routine; other ABIs use portable C++. Rust remains an optional linked backend for generic science. Java hosts the Android activity, GL surface and touch lifecycle; the existing WebView simulation and Java-compatible viewer remain available during migration. The separate JavaScript-only APK can still be explicitly built with `-PnativeMath=false`. GPU resources belong to the GL context; no native scene pointer is retained across activity destruction. No claim of measured speedup. Host scalar and actual ARM64 matrix parity jobs added to CI; Android hardware rendering still needs testing.

## Alpha 0.12 — deterministic native industry modules

Rust and C++ implement the daily fictional market RNG and fixed-point price calculation. Android submits each market step through JNI and checks it against the JS reference before committing the daily state. Company → Análisis territorial computes reserves, extraction and restored land for every 10×10 sector. Rust uses bounded scoped native threads (1–4) on independent output chunks, with validated input and deterministic output. JS remains a parity check and fallback; no speedup claimed. These are first migrated subsystems, not a fully native game loop. CI compares 100,000 market samples across C++/Rust and separately JS/fixed-point reference, and tests serial/parallel sector agreement at four map sizes. No real nuclear operating parameters.

## Alpha 0.13 — 2D industrial expansion and research

16 individual isometric SVG installation models and one city model, plus construction, paused, maintenance and level states. Four buildable general-service facilities: science campus, weather station, regional administrative office and environmental park. Eight additional research upgrades with explicit prerequisites, grouped by field in the company tab, plus four missions. All new effects are fictional game economy or general environmental/social features; no specialized nuclear process information. Existing save schema v6 remains readable; older builds may reject saves with the new technology/building keys. Existing C++/Rust/ARM64 renderer remains intact; these new 2D vector sprites use the current WebView UI, not a fully native 2D engine. New unit and UI regression tests added. Previous OSV advisories remain open for dependency review.

Additional 2D polish: deterministic vegetation, hill and water details; separate truck and train sprites; route position uses full-route elapsed time before sector visibility filtering, and map layers draw terrain and networks below the sorted buildings. The motion interpolates at most the current segment during a tick and is not a continuous vehicle physics simulation.

## Alpha 0.14 — urban services and detailed 2D assets

22 buildable facilities, 23 vector building/city models, 22 technologies and 19 missions. Six new facilities: intermodal terminal, clinic, employee housing, computing center, municipal water services and commercial workshop. Terminal participates in existing road/rail freight and global storage. New services affect fictional revenue, morale and general research. Eight further prerequisites and two upgrade effects on service costs and morale. Six-category construction catalog, crew and function labels, optional day/night palette, model bases, facade/roof details, level annexes, installed module decorations and construction scaffold. Eco profile reduces decorations. All artwork is procedural SVG; native 3D remains simplified generic volumes. Existing v6 saves load; new building/technology keys are not backward compatible with earlier executables. No actual nuclear processes added. OSV build dependency findings remain unresolved.

## Alpha 0.15 — commercial transport and urban expansion

26 buildable facilities, 27 SVG building/city models, 28 research technologies and 23 missions. Adds port (coastal placement required), cargo airport, shopping center and general robotics laboratory. Virtual sea and air exports use distinct bounded tariffs, arrival times, capacity and facility requirements; existing land exports and prior saves remain compatible. Trade is restricted to the existing abstract general goods. Weather overlays contain at most 36 static rain strokes and are disabled in eco profile. Ship and aircraft shapes are decorative elements of the facilities, not autonomous vehicles or a physical maritime/air routing simulation. New 2D assets use SVG; native C++/Rust/ARM64 retained. OSV dependency advisories remain open.

## Alpha 0.16 — detailed artwork and asset operations

29 distinct building/city sprites (28 buildable facilities); material-specific shaded prism faces, roof/ facade details unique to every model, projected ground shadows, cached static geometry and reduced eco variants. Adds academy and telecom center, four research items, two missions, discounted training and general maintenance. Asset registry with condition filters, map condition markers and direct location buttons. New maritime/air shipments record origin facility ID and departure day; old shipments still load, and tracked shipments show progress bars and origin markers. Markers do not represent actual ship/aircraft routes. New save fields are optional for older v6 saves. Current SVG interface remains separate from native C++/Rust/ARM64; no Unity or Godot. Device rendering and outstanding OSV advisories remain open.

## Alpha 0.17 — visual motion, corporate expansion, scenario tools and native 2D

All ten requested areas receive an initial implementation: decorative machinery motion and procedural geometric material markings; lighting-dependent stylized shadows; bounded local departure animations for tracked air/sea exports (not complete routes); three growing cities with persistent population and demand effect; opt-in group with three subsidiary businesses, fictional 12% tax, capped service-property insurance reimbursements and scheduled debt instalments; sandbox scenario and row blueprint editor; native flat isometric triangle mesh drawn with existing C++ GLES2 shader and separate orthographic projection; Rust bounded generational ECS prototype with position/motion component columns. The native viewer is read-only, generic volumes rather than the full SVG artwork, and Rust ECS is not yet authoritative or connected to the JS state. All business rules are fictional game mechanics, not legal/insurance/financial guidance. Existing v6 saves load without required new fields. Native and device validation still required; open OSV build-dependency findings remain.

0.17 refinement: Rust ECS has a status component and a bounded snapshot aggregation system connected via C ABI/JNI to the asset registry. The UI accepts the native counts only if they match its reference; it does not migrate authoritative state. Procedural concrete aggregate marks, metal seams and glass highlights now also appear on prism façades. Wind rotor, crane load and mine cart animations use differentiated motion.

## Alpha 0.18 — 51 isometric models

50 buildable facilities plus city, including 22 distinct new facility types. All existing 29 models receive individually authored extra geometry; new architecture helpers use projected facade windows, silos, roof equipment, cranes, trucks and street details. Preview panel supports five states and three levels; catalog thumbnails use a lighter representation. Eleven new prerequisite technologies and five missions. General civil services have fictional daily costs, income, research and wellbeing; new solar and wind fields generate virtual renewable electricity; three freight hubs extend storage and routing. No specialized nuclear details or processes added. Existing save schema v6 retained. Full-detail SVG UI remains separate from the simplified native viewer. No claim of device frame rate or visually realistic textures.

## Alpha 0.18.1 — architectural lighting and asset maintenance

All 51 model types now support finite cached night palettes, including warm glazing and dark/inactive states; projected facade windows have sills and reflected highlights; trees, solar panels and cylindrical tanks have additional geometry. Ground surfaces differ by function, construction has scaffold details and repair states add maintenance trucks and signs. Detailed roads use dark asphalt and dashed centre markings. Asset registry supports condition/cost/name sorting, 30-row pagination and confirmed batch maintenance with exact upfront price; invalid, duplicate, unaffordable or oversized batches are rejected. The SVG gallery is regenerated. No claim of realistic lighting simulation, device performance or full native rendering. Save schema unchanged.

## Alpha 0.19 — native 2D model identities

The read-only OpenGL ES 2 viewer accepts a bounded 400-character scene containing all 51 model IDs, retaining the legacy 300-character protocol for 3D. C++ constructs 12 exterior geometry families with distinct colors, dimensions, facade windows, cranes, tanks, renewable arrays, towers and parks. All 51 meshes have distinct signatures; this is a native geometric approximation, not the complete SVG artwork or a live editable native map. Maximum detailed geometry 24,000 vertices per sector; legacy 3D remains capped at 7,200. Java and JNI validate the new protocol. Catalog now filters affordable/unlocked facilities and sorts by price. Existing saves unchanged. Physical device rendering and outstanding OSV advisories remain open.

## Alpha 0.20 — regional campaigns and optional HD content edition

Twelve curated civil regional campaigns, 36 explicit objectives, campaign-specific seeds/budgets/staff/initial technologies, time limits and one-time rewards. They are optional sandbox presets; regular saves remain compatible. The optional HD build renders 51 existing vector model identities × 3 levels × 5 condition states × 2 lighting modes = 1,530 PNG sprites at 2048×2582. The generation job rejects duplicate PNG hashes and total PNG content below 100,000,000 bytes; the HD APK is independently verified against the manifest. The compact builds do not include HD images. HD uses only one high-resolution preview at a time; the main interactive map remains vector-based and the C++ viewer remains an approximation. Higher raster resolution does not itself add geometry or photorealism. No size claim until CI has generated and verified the pack. OSV dependency advisories remain open.

HD refinement: a standalone local gallery is generated with model names, state, level, illumination and 25/50/100% inspection zoom. Android previews can zoom to native PNG size, recover to SVG on an image load failure and use a strict local asset URL allowlist. Only one image is displayed at a time.

## Alpha 0.21 — municipal service contracts and detailed traffic

Six civil service categories across three cities (18 offers per cycle). Accept at most one per municipality per 30-day cycle. Each contract requires actual staffed, funded daily operation of eligible nearby buildings, level-based capacity and a 20-day window. Successful service pays a fixed fictional reward once; expired contracts reduce reputation. Bounded history and optional save validation preserve existing v6 saves. Terrain features deterministic water ripples, rock strata and vegetation; road, railway, sea and air vehicles have distinct detailed silhouettes. This does not add physical maritime/air routing. HD generation and compact/native editions retained. Real-device tests and OSV dependency findings remain open.

## Alpha 0.22 — regional passenger transport and urban dashboard

Six possible passenger lines across three cities (bus and rail), three mobility research technologies, and three missions. Lines use the existing terrain-constrained road/rail graph, recompute routes when infrastructure changes, share capacity with other passenger lines, pay daily operating costs and use remaining paid staff. Fares and demand are fictional; no individual passengers or real-world routes. Optional save state is bounded and backward compatible. City dashboard presents population, electricity sales, passenger activity and installed civil service capacity. No additional building models; existing 51 models and HD pack retained. Freight and passenger capacity remain separate; no real-device validation yet.

## Alpha 0.23 — fictional nuclear station portfolio

Four fictional exterior architecture themes for the existing central model (Horizonte, Litoral, Campus cívico, Órbita); redesigned default art with richer facade, roof and landscaping, and three selectable alternate vector designs. Four research items, five optional nontechnical institutional projects and four missions. Central portfolio dashboard provides previews, project progress and location links; projects affect reputation only, with bounded persistent records and cancellation on closure. No new physical nuclear models, operating procedures, parameters, fuel processes, or safety-system simulation. Existing game generation logic unchanged. The HD build regenerates the default central model's existing 30 variants; alternate styles are SVG only, native viewer unchanged. Existing saves remain compatible. Full CI and device tests pending.

## Alpha 0.23.1 — security and performance review

Authenticated native saves now take precedence over unsigned browser and legacy saves. If native authenticated files exist but all are unreadable, automatic replacement is blocked until an explicit validated import. HMAC does not prevent rollback of a previously authentic checkpoint, does not encrypt saves, and key loss can prevent recovery. Freight route distances use at most six city-rooted BFS traversals instead of one BFS per depot/city/mode; shipment requests quote only the requested route. Daily building processing indexes facilities by type once, preserving iteration order. Freight list paginated to 30 rows, station lookup indexed, memory pressure disables HD and selects economy graphics. OSV reports now label dependency scopes without suppressing findings. Latest available audit scanned 125 packages; unresolved advisories remain. No measured Android FPS or device testing claimed.

## Alpha 0.23.2 — bounded UI and stricter import validation

Six formerly unbounded lists now show at most 30 rows each. Maintenance order checks use sets. Checkpoint JSON envelopes reject excessive nesting and unknown envelope fields before loading state. Dictionary shapes and daily history indices are checked; corrupted authenticated recovery blocks gameplay and autosave pending explicit import. Economy/memory-constrained profiles skip duplicate native asset aggregation. Dependency inventory now triggers on development-branch pushes; unresolved build-tool advisories are not waived. APK/device validation remains outstanding.
