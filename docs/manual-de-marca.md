# Manual de Marca de Amoxtify / Amoxtlify

Referencia para Luis al preparar maquetas en Claude Design y para Devin al implementarlas. Describe la identidad vigente en `master` a partir de `0a7ab80` (PR #17). Para medidas o comportamientos no recogidos aquí, consulta [la hoja de estilos](../src/index.css) y el componente en uso; una maqueta histórica no sustituye a la app actual.

## 1. Identidad y propósito

**Amoxtify** es el nombre del proyecto y repositorio. **Amoxtlify** es la grafía visible: es el valor de [`STORY_BRAND`](../src/config.ts) y el nombre en [metadatos](../index.html), [manifiesto](../public/manifest.json), Bienvenida e historias. No normalizar los dos nombres sin una decisión explícita. El nombre remite a *amoxtli* («libro» en náhuatl); el símbolo es un códice plegado.

La app sirve para registrar lecturas, seguir su avance y compartir lo leído. Su personalidad es **editorial, oscura, atmosférica y móvil primero**: títulos y cifras serif, interfaz sans, azul marino granulado y luz al pie. Las portadas aportan color propio; el dorado indica dónde actuar o qué dato destaca, no decora cada elemento. Prioriza leer el título, entender el estado y encontrar la acción antes de añadir ornamento.

## 2. Sistema visual

### Paleta

| Token o rol | Valor | Uso |
| --- | --- | --- |
| `--accent` | `#6FA8FF` | Azul: foco, filetes y cifras seleccionadas. |
| `--accent-2` | `#E8B64C` | Dorado: acción primaria, selección, avance y calificación. |
| `--accent-3` | `#F7A1C4` | Rosa: acento y páginas de Evolución. |
| `--text` / `--text-strong` | `#EAF0FB` / `#F3F6FF` | Texto base / títulos y texto de mayor énfasis. |
| `--muted` | `#B4C2DC` | Metadatos, texto secundario, controles inactivos. |
| `--ink` | `#0A1226` | Tinta sobre dorado sólido. |
| `--line` | `rgba(111, 168, 255, 0.4)` | Filete azul de tarjetas, campos y chips. |
| Opinión en «Leídos» | `#B9C2D6` | Voz de quien lee, distinta del texto de interfaz. |
| Papel de reseña | Blanco al 92% en formulario, al 90% en historia; tinta `#0E1A33`, renglones `#D3D8E2`, rótulo `#5A6785` | Superficie de escritura, no un panel genérico. Placeholder de edición: `#8A94AB`. |

Sin imagen, [`covers.ts`](../src/lib/covers.ts) asigna una pareja fondo/texto a partir del identificador del libro; al generar un grupo evita repetir parejas adyacentes. No recolorear las portadas para que coincidan con el color de la interfaz.

| Fondo | Texto |
| --- | --- |
| `#C9A66B` | `#2A1A08` |
| `#A8503A` | `#F6E7D6` |
| `#BCD3E8` | `#12233F` |
| `#8A9A86` | `#0F1A12` |
| `#2A2F3A` | `#E8DDC0` |
| `#4A3A30` | `#F0E2CF` |
| `#F4F1EA` | `#9A4310` |

### Fondo, grano y cristal

- **`.bg`**: base `#05070F`; gradiente vertical `#04060E` (0%) → `#070C20` (40%) → `#0A1438` (100%). Radiales azules (entre ellos `#7C93E8`, `#4560CF`, `#3F5BCB`) y luz inferior melocotón `#FFD7A0` → rosa `#F7A1C4` → lavanda `#B9A5E8` que se disuelve. La luz mide el 30% de alto de la elipse.
- **`.bg--calm`**: gradiente vertical `#04060E` (0%) → `#070C20` (45%) → `#0B1640` (100%), radiales `#3A56C6` y luz inferior más baja (16%). Se usa en Lectura terminada y Open Graph; la app aplica el mismo fondo calmado detrás de las pantallas de libro. Reutiliza las capas CSS, no reconstruyas el gradiente a ojo. Sobre la parte brillante, conserva un panel oscuro bajo campos/acciones oscuras de contorno y coloca cifras o gráficos delicados en la zona oscura.
- **`--noise-bg`**: SVG 300 × 300, frecuencia `0.8`, tres octavas, mezcla `overlay`. **`--noise-tx`**: SVG 240 × 240, frecuencia `0.9`, dos octavas. **`.gt`** combina este segundo grano con `--fill` y recorta ambas capas con `background-clip: text, text`. Elige `.gt--light`, `.gt--gold`, `.gt--blue` o `.gt--pink`; no apliques grano por defecto a los metadatos pequeños.
- **`.glass`**: `rgba(6, 10, 28, 0.58)` y `backdrop-filter: blur(18px)`. El cristal y los filetes separan planos; no añadas sombras a todas las tarjetas.

### Tipografía y capitalización

**Sentient es la tipografía serif de Amoxtlify**: úsala en titulares, títulos de libros y cifras. [`index.html`](../index.html) carga **Sentient 400/500/700** desde Fontshare e **Inter 400–800** desde Google Fonts. `--serif: 'Sentient', 'Newsreader', serif` incluye **Newsreader solo como respaldo técnico**, no como alternativa de marca. `--sans: 'Inter', system-ui, sans-serif` se usa en interfaz y metadatos. Usa el peso definido por cada componente.

| Uso | Familia | Tamaño / peso | Interlínea explícita |
| --- | --- | --- | --- |
| Titular `.display` | Serif | 40 px / 700 | 1.05 (Bienvenida: 1.1) |
| Antetítulo `.eyebrow` / subtítulo `.subtitle` | Sans | 15 px / 700 y 15 px / normal | — |
| Título de modal o libro | Serif | 26 px / 700 | 1.1 |
| Año en «Leídos» | Serif | 26 px / 700 | 1 |
| Títulos de tarjeta «Leyendo» / «Leídos» | Serif | 23 px / 700 y 19 px / 700 | 1.1 / 1.15 |
| Avance de tarjeta / contador de modal | Serif | 44 px / 700 y 82 px / 700 (fluido para cuatro dígitos) | 1 |
| Metadatos de tarjeta | Sans | 14 px / normal | — |
| Opinión en «Leídos» / opinión en formulario | Serif | 16 px / 400 y 18 px / 500 | 1.4 / 28 px |
| Pestañas / navegación inferior | Sans | 16 px / 700 y 13 px / 700 | — |

Usa mayúscula inicial normal en rótulos de UI e historias, sin versales ni tracking decorativo. Excepción: «Empieza tu biblioteca» en Bienvenida se visualiza en mayúsculas, **13 px / 700**, `0.12em`. Usa **14 px** como referencia mínima en UI nueva: hoy existen excepciones contextuales de **13 px** (barra, ranking, nota de Bienvenida y parte del rango de la nota de sección) y texto aún menor dentro de sustitutos de portadas, no como modelo para etiquetas de controles.

### Logotipo, iconos, foco y movimiento

El original es [`public/favicon.svg`](../public/favicon.svg): códice sin relleno, trazo **1.8**, remates y uniones redondeados, tinta `#F3F6FF`, base `#090F27` y radio **8**. El fondo del icono PWA coincide con `background_color: #090F27`; el manifiesto y el HTML coinciden en `theme-color: #070C20`. Para iconos *maskable* preserva la silueta dentro del círculo central del 80%; Bienvenida usa la versión blanca de **64 × 64** y Open Graph, el [PNG transparente](../public/icons/logo.png).

Los iconos de navegación son SVG **24 × 24**, sin relleno, trazo **2**, `currentColor` y extremos redondos; lupa **18 px**, chevrón de tarjeta **20 px** y estrella de Leídos **13 px**. Reutiliza [`PlusIcon`](../src/components/PlusIcon.tsx) en huecos de favoritos. Las acciones de solo icono necesitan un nombre accesible; los SVG decorativos se ocultan a lectores de pantalla. Conserva el foco visible **2 px** azul con separación **3 px**; el papel de reseña usa anillo dorado **3 px**. Las sombras son puntuales (portada hero: `0 24px 60px rgba(0, 0, 0, 0.5)`); las transiciones de opacidad y giro duran **0.2 s**, sin animación continua en CSS.

## 3. Retícula y componentes

| Pieza | Especificación y comportamiento |
| --- | --- |
| Pantalla y navegación | `.screen`: máximo **430 px**, padding lateral **24 px**, gap **24 px**; arriba `max(72px, calc(env(safe-area-inset-top) + 40px))`; abajo `calc(40px + var(--nav-space))`. `--nav-height: 92px` es reserva, no altura visible: `--nav-space` suma el área segura inferior y `.nav-bar` mide **70 px**. Barra fija «Lecturas / Añadir / Estadísticas» en secciones principales, sin flotante; no aparece en Bienvenida ni en edición. Fondo fijo `100lvh` con respaldo `100vh` para no saltar con las barras del navegador. |
| Pantallas de libro | `.book-screen`: inicio `max(20px, calc(env(safe-area-inset-top) + 12px))` y pie `calc(32px + env(safe-area-inset-bottom))`. Compartir compacta el preview con ancho ≤739 y alto ≤720 px; desde **740 px** usa dos columnas, máximo **824 px** y gap horizontal **48 px**. |
| Botones | `.btn`: alto **54 px**, padding horizontal **20 px**, radio **999 px**, borde **1.5 px**, texto **16/700**. `.btn--solid`: dorado/tinta; `.btn--outline`: **46 px**, **15/700**, borde dorado y fondo dorado al 14%; `.btn--ghost`: filete blanco al 40%. `.btn--muted`: texto `#C6CDE0` y borde blanco al 30%; `.btn--danger`: texto `#F49A9A` y borde `rgba(240,128,128,.6)`. Ambos últimos tienen fondo `rgba(7,12,32,.72)` para contraste. `.btn-row`: gap **12 px**. |
| «Leyendo» | [`BookCard`](../src/components/BookCard.tsx): cristal, padding **18 px**, gap **16 px**, radio **28 px**, borde azul **1.5 px**. Título serif, autor secundario y cifra de avance. Barra dorada **8 px** / radio **4 px** sobre pista blanca al 16%. Botón de edición circular blanco **46 px** a la izquierda de «Actualizar progreso». |
| «Leídos» | [`ReadCard`](../src/components/ReadCard.tsx): grupos por año; tarjeta de radio **20 px**, padding `12px 14px 12px 12px`, gap **12 px**. Abierta: gap **16 px**, pie **14 px** y borde dorado al 55%. Título de hasta dos líneas, metadatos en una sola; calificación o «Sin calificar». Opinión sin rótulo: una línea con puntos suspensivos al cerrar; al abrir, texto completo y acciones «Editar» / «Compartir» de **44 px**. |
| Pestañas, chips y búsqueda | Pestaña **48 px**, **16/700**, subrayado activo dorado **3 px**. [`PeriodChips`](../src/components/PeriodChips.tsx): chips **36 px**, radio **999 px**, gap **8 px**, **14/600**, desplazamiento horizontal, activo con dorado al 14%. En Leídos, cabecera, lupa y campo de **44 px**; mantener la lupa fija y la fila de pestañas/filtros en **48 px**. Con un solo año no hay chips de filtro y permanecen las pestañas. La lupa cierra y restablece texto/año; la × del campo limpia solo el texto. Segmentados distintos de chips: botones **42 px**, **15/600**, dorado sólido al seleccionar; Autores usa **38 px**, **14 px**. |
| Campos, fechas y papel | Campos **46 px**, radio **14 px**, borde **1.5 px**, texto **16/500**, fondo blanco al 6%; selects **48 px**, **15/600**. Fechas parciales en panel oscuro al 72%, radio y padding **16 px**, gap **12 px**; solo el año de término es obligatorio. No completar fechas desconocidas. Papel de reseña con radio **16 px**, padding `16px 18px 14px`, serif **18/500** e interlínea **28 px**; máximo **120 caracteres** y contador. |
| Modal y progreso | [`Modal`](../src/components/Modal.tsx): ancho `min(382px, calc(100% - 48px))`, radio **32 px**, padding interno **28 px**, gap **22 px**, filete **1.5 px** dorado al 50%, fondo `rgba(8,13,34,.82)`, velo `rgba(3,5,14,.62)`. [`ProgressModal`](../src/components/ProgressModal.tsx) sin portada: **+2 / −1**, contador azul **82 px** (desde 1000: `clamp(40px, calc(36vw - 68px), 82px)`), slider solo con total, pista **8 px**, manija **28 px**, borde dorado **4 px**. «Historial» está dentro del mismo modal. La calificación de reseña admite medias estrellas, toque, arrastre y teclado. |
| Perfil, favoritos y vacíos | [`ProfileSection`](../src/components/ProfileSection.tsx): avatar circular **92 px**, borde dorado **3 px**; **128 px** en edición. Iniciales o icono cuando falta foto. **Cuatro** favoritos (cuadrícula **2:3**, gap **10 px**); hueco con filete discontinuo y `+`. Si no hay terminados, «Cuando añadas más libros podrás ver tus estadísticas»; para Evolución con un único año, «Aquí verás tu evolución año con año cuando tengas lecturas en más de un año». `.empty`: cristal, radio **28 px**, padding **28 px**, filete azul **1.5 px**. Bienvenida ofrece añadir, importar de Goodreads o empezar sin libros; no restaurar ahí. |

**Portadas por contexto.** [`BookCover`](../src/components/BookCover.tsx) usa `object-fit: cover`, título serif de sustitución y la paleta anterior. No forzar 2:3 a los marcos que no lo usan:

| Variante | Marco | Radio |
| --- | --- | --- |
| `thumb` | 48 × 70 px | 4 px |
| `card` | 92 × 132 px | 6 px |
| `favorite` | 2:3, ocupa la columna | 6 px |
| `story` | 160 × 228 px | 6 px |
| `feature` | 230 × 298 px | 8 px |
| `hero` | 340 × 510 px | 12 px |

Las portadas propias se recortan al centro en **2:3**, máximo **400 × 600 JPEG**; en edición de libro, no dentro del modal de progreso.

**Un formulario de reseña, tres entradas.** [`ReadForm`](../src/components/ReadForm.tsx) usa pestañas «Reseña» y «Edición» al editar (conserva el borrador); «Ya lo leí» al añadir usa dos pasos, edición y reseña, sin una segunda fila de pestañas; «Terminado» lleva a reseña antes de compartir. Compartir no incluye inputs ni repite la opinión fuera de la imagen: «Editar reseña» abre el formulario. Las ediciones se guardan con «Guardar»; confirmar la eliminación o restauración en `Modal` con acción destructiva, mantener los botones a la vista con un título largo y mostrar errores sin borrar lo escrito.

### Consistencia de espaciados: un ritmo, no una retícula fija

En [`src/index.css`](../src/index.css), el **59.5%** del espaciado de la app es múltiplo de 4 px (91/153) y el **25.5%** es múltiplo de 8 px (39/153). En las historias, el **77.3%** es múltiplo de 4 px (51/66). La medición cuenta apariciones de valores literales en píxeles distintos de cero en `padding`, `margin` y `gap`, sin radios ni números dentro de expresiones fluidas.

- **Dónde coincide:** **24 px** para la estructura de `.screen` y los laterales de `.nav-bar`; **12 px** para separar acciones y otros elementos (30 apariciones en el espaciado de la app); también se repiten **8, 16 y 20 px**.
- **Dónde varía:** **14 px** (16 apariciones; por ejemplo `.read-card-summary`), **18 px** en `.card` y `.profile`, **10 px** en `.favorites`, **6 px** en `.screen-header` y **22 px** en `.modal-body`.

Para nuevas maquetas, toma **24 / 16 / 12 / 8 px** como punto de partida, reutiliza el valor del componente existente y documenta las excepciones; no uniformes medidas por fuerza.

## 4. Historias exportables y Open Graph

[`StoryShare`](../src/components/StoryShare.tsx) comparte un lienzo **1080 × 1920 (9:16)**. `.story`: padding base **140 px vertical / 80 px lateral** y gap **44 px**. La vista previa tiene radio **24 px** y borde **1.5 px**; se escala según su ancho, no según la resolución de exportación. En las historias estadísticas el perfil es opcional (avatar **112 px**, nombre **40/700**, usuario **34/500** en la base); sin datos se omite. Solo «Ver historia» / «Ver lista» va arriba cuando hay lista; los controles opcionales van después del contenido y la acción de exportación debajo.

| Variante | Composición |
| --- | --- |
| [Resumen](../src/components/Story.tsx) | «He leído…»; libros en **azul 236/700**, páginas en **dorado 104/700**; hasta cinco portadas; autor principal y libro destacado si hay datos. Tarjetas de cristal con padding **44 px**, radio **32 px**, bordes **2 px**. Pie en pastilla **32/600**. |
| [Evolución](../src/components/TrendStory.tsx) | Título **44 px** y [gráfico](../src/components/YearChart.tsx) de **420 px** alto con franja de años en la mitad oscura; ejes claros tenues, sin panel opaco; al pie del gráfico, tarjeta de totales (números **120/700** solos, **92/700** juntos). **Aquí dorado = libros, rosa = páginas**. En «Ambos» cada serie escala a su propio máximo y los valores exactos se muestran debajo; no añadir un eje Y compartido. |
| [Autores](../src/components/AuthorStory.tsx) | Exporta hasta **5** frente a **10** en el ranking de la app. Primer lugar destacado (avatar **190 px**, **320 px** si está solo y centrado), filas de al menos **168 px**. «Mejor calificado» requiere al menos **dos libros** por autor. |
| [Lectura terminada](../src/components/FinishStory.tsx) | Fondo calmado, padding `120px 80px 140px`. «Terminé de leer» dorado **80/700**, portada hero, título **70/700**, autor **40/500** y estrellas opcionales de **80 px**. «Empecé / Terminé», duración solo con fechas completas; omitir «Empecé» si se desconoce. «Mi opinión», si existe: papel al 90%, radio **32 px**, serif **44/500**, interlínea **64 px**, hasta **cuatro líneas**. Pie literal `Amoxtlify · share my reading`. |

**PNG real.** [`exportStory.ts`](../src/lib/exportStory.ts) espera `document.fonts.ready`, rasteriza ambos granos SVG y usa `html-to-image` a escala **1×** sin la transformación del preview. Mantener `background-clip: text, text`: evita que el segundo fondo se vuelva un bloque sólido al exportar. Una imagen fallida lleva un sustituto transparente **1 × 1** y no impide exportar. La acción dice «Compartir historia» si el navegador puede compartir el archivo, «Descargar imagen» si no, y «Generando…» durante la exportación; hay aviso si falla. La vista previa por sí sola no prueba el archivo.

**Open Graph.** [`scripts/og-image.html`](../scripts/og-image.html) genera [`og-image.jpg`](../public/og-image.jpg) de **1200 × 630**: fondo calmado, logo transparente **140 × 140**, nombre serif **100/700** y descripción **28/500**: «Registra tus lecturas, sigue tu progreso y comparte tus libros en historias.» Mantén logo, nombre y descripción dentro del cuadrado central **630 × 630** (en horizontal, de x=285 a x=915); WhatsApp puede recortar ahí. Conserva la URL absoluta de la imagen en los metadatos de producción y un archivo de menos de ~300 KB.

## 5. Evolución del diseño

El [HTML original](https://github.com/LuiguiDev/Amoxtify/blob/89d3a40/Propuesta%20de%20dise%C3%B1o.html) se puede recuperar con `git show '89d3a40:Propuesta de diseño.html'`: contiene los tableros de historia, registro y modal. La carpeta local de propuestas de Perfil y Bienvenida no está en el repositorio; las decisiones documentadas para esas maquetas proceden de [`AGENTS.md`](../AGENTS.md).

| Evidencia | Adaptación y motivo |
| --- | --- |
| `6b0885f`, maqueta recuperable en `89d3a40` | Sentient/Newsreader + Inter, cristal, dos granos y paleta azul/dorado ya estaban. Los tableros móviles eran fijos de 430 × 932; el modal usaba versales de 12 px y el número principal de Resumen, 260 px. El producto conservó la estética, no el tablero fijo. |
| `a57a437`, `b215a41`, `8f64e8b`, `75c3243` | «Añadir» pasó de flotante a navegación; el modal perdió la portada, se ajustó para móviles angostos y adoptó +2/−1. Fondo con `100lvh` para evitar saltos al moverse las barras del navegador; contador fluido para cuatro dígitos. |
| `cc9dad1`, `73ba88c`, `78278c1`, `ded29bb` | Evolución separó los totales; Autores sumó historia y ranking; la maqueta de Perfil se adaptó a «Estadísticas» con cuatro favoritos, no cinco. Se quitaron versales y tracking de rótulos, el antetítulo subió 12→15 px y el pie de historia 22→32 px; el total de libros bajó 260→236 px para equilibrar la jerarquía. La exportación también requirió ajustes de fuentes e imágenes. |
| PR #2; `194e9f4`, `fb60793` | Los filtros pasaron a chips compartidos; el trabajo posterior fijó la lupa y equiparó las filas de pestañas/filtros para que buscar no mueva la lista. El icono y arranque cambiaron de azul rey a azul marino. |
| `67abfd9`; PR #4 (`ef62490`, `63ee28d`) | Bienvenida preparó el inicio con biblioteca vacía. Estadísticas usa avisos cuando faltan terminados o no hay años suficientes para un gráfico útil. |
| PR #6–#8 y #16 (`2719bcc`, `a4e3e7b`, `de2e4ea`, `a3e575b`) | Open Graph ganó una composición segura para el cuadrado de WhatsApp. Se probó quitar la descripción; se revirtió, así que la versión vigente la incluye. |
| PR #9–#12 (`7f47c3e`, `546280c`, `d85f629`, `97a452c`, `88c69b3`) | Opinión de historia limitada a cuatro líneas; en «Leídos» se quitó el rótulo y se usó `#B9C2D6` / 400 para separar la voz lectora del UI. Se quitó el margen del `h3` y se dio más espacio a la tarjeta abierta. |
| PR #13–#14 (`8b4f3bf`, `c65a239`, `a727ffb`, `f18c7ff`) | Un solo formulario, con pestañas al editar y pasos al añadir; quitar entradas de Compartir evitó saltos con el teclado y una opinión duplicada. Panel oscuro para legibilidad de fechas y ausencia de duración si las fechas son parciales. |
| PR #15 y #17 (`9d62baf`, `40fa9e9`, `a2c59e6`, `ee44fb6`) | Confirmación destructiva con título acotado y error visible al restaurar. Uniformó etiquetas, cancelación gris, huecos con `+`, ausencia de calificación y botón de exportación debajo del contenido. |

## 6. Guía para reducir correcciones: Claude Design → Devin

### Qué entregar con cada maqueta

1. **Referencias de implementación.** Nombra pantalla/ruta, clase o componente existente (por ejemplo `.btn--muted`, `ReadForm`, `PeriodChips`, `StoryShare`) y anota qué se conserva y qué cambia. No inventes una escala global de spacing/radios: hoy son medidas locales. Antes de crear una variante, compara las pantallas que ya resuelven el mismo problema.
2. **Excepciones explícitas.** `#B9C2D6` para la opinión, la tinta del papel, la base de instalación y los colores por métrica son deliberados. En cambio, `FinishStory.tsx` repite `#E8B64C` en las estrellas, el SVG del select incrusta `#B4C2DC`, el tamaño del lienzo se repite en CSS y `STORY_SIZE`, y Open Graph escribe la marca literalmente. Si tocas uno, comprueba su equivalente; no declares un nuevo token a partir de una duplicación.
3. **Estados y transiciones.** Adjunta estado normal, seleccionado, cerrado/abierto o foco según aplique; también vacío, carga, deshabilitado y error/confirmación cuando correspondan. Anota qué conserva o limpia el estado al navegar: búsqueda sin salto, cancelar o volver al paso anterior, borrador entre pestañas y reseña separada de Compartir.
4. **Contrato de copy.** Español de México (`es-MX` en [`format.ts`](../src/lib/format.ts) para cifras, plurales con sus etiquetas y fechas), trato de «tú», frases directas y mayúscula inicial normal. Usar «Añadir» (aunque la URL interna sea `/agregar`), «Atrás», «Guardar», «Cancelar» y «Sin calificar»; «Actualizar» solo para progreso o versión de la app. «Cancelar» es gris y va junto a la acción principal, después del contenido, no fijo al borde inferior. Mantén la excepción de Bienvenida y el pie en inglés de Lectura terminada en sus contextos.

### Checklist de aceptación

- [ ] Revisar el antes y después en un móvil de **390–430 px**, en un caso corto/estrecho (por ejemplo **320 × 640**) y a ambos lados de **740 px** si cambia Compartir. Comprobar área segura, barras del navegador, teclado y botones visibles; alternar la búsqueda sin que la lista salte.
- [ ] Comprobar contraste real sobre el brillo del fondo, foco por teclado, nombres accesibles y estados activos. Verificar título largo (incluida la confirmación), cuatro dígitos de progreso, reseña de 120 caracteres, fechas parciales, ausencia de calificación, portada rota y perfil sin datos, según la superficie.
- [ ] Confirmar que las reglas se mantienen en los componentes consumidores. [`src/consistency.test.tsx`](../src/consistency.test.tsx) cubre varias convenciones de copy, botones y orden de acciones por markup; no cubre contraste, desbordes ni el archivo exportado.
- [ ] Si cambia una historia, abrir el **PNG de 1080 × 1920**, no solo el preview. Si cambia infraestructura compartida, revisar las cuatro variantes; revisar fuente, grano, imágenes fallidas y texto sin cortes o bloques inesperados. Si cambia Open Graph, verificar el **1200 × 630** y su recorte central **630 × 630**. Adjuntar capturas relevantes al PR e indicar la excepción cuando la haya.

### Prompt base para Claude Design

```text
Diseña para Amoxtify, cuya marca visible es Amoxtlify. Usa docs/manual-de-marca.md
como referencia: editorial, oscura, atmosférica y móvil primero. Retícula .screen
de 430 px máx. con 24 px laterales; área segura y barra inferior ya existentes.
Reutiliza .bg/.bg--calm, .glass y .gt; no rehagas el gradiente. Sentient
(Newsreader de respaldo) para títulos/cifras e Inter para UI. Azul #6FA8FF para
foco/filetes, dorado #E8B64C para acción, rosa #F7A1C4 como acento. En Evolución
dorado = libros y rosa = páginas. Conserva contraste sobre el brillo inferior.
Nombra las clases/componentes reutilizados (.btn, PeriodChips, ReadForm,
StoryShare) y justifica excepciones. Escribe en es-MX: Añadir, Atrás, Guardar,
Cancelar gris y Sin calificar; mayúscula inicial normal. Entrega estados,
texto largo y casos sin datos/error; muestra un móvil estrecho sin saltos ni
desbordes. No pongas inputs junto al preview de Compartir. Si hay imágenes
compartibles, distingue PNG 1080 × 1920 de OG 1200 × 630 con centro de 630 × 630.
```
