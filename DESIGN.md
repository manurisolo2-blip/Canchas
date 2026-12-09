# DESIGN.md — Identidad "Estadio Nocturno" & Reglas de Ingeniería

## 1. Dirección Estética

- **Concepto:** "Estadio Nocturno". Sensación de pisar una cancha de césped sintético de noche con reflectores LED encendidos. Enérgico, táctil, deportivo y ultra veloz para reservar en celular.
- **Idioma, Moneda y Horario:** Español argentino natural y directo. Moneda: ARS (`$ 42.000`). Formato horario 24h (`20:00`, `21:00`).
- **Prohibido:** Negro puro (`#000000`), degradados violetas genéricos de SaaS IA, formularios extensos, registro obligatorio antes de ver horarios o pagar la seña.

## 2. Paleta de Color (Tokens Semánticos WCAG 2.2 AA/AAA + Daltonismo Seguro)

- `--bg-canvas`: `#070B0E` (fondo base)
- `--bg-surface`: `#0E151B` (tarjetas, paneles, navbar)
- `--bg-elevated`: `#16212B` (modales, bottom sheets, inputs, hover)
- `--border-subtle`: `#233240` (divisores decorativos)
- `--border-ui`: `#5B748C` (bordes interactivos >= 3:1)
- `--focus-ring`: `#38BDF8` (anillo de foco por teclado)
- `--text-primary`: `#F3F7FA` (titulares y texto principal)
- `--text-secondary`: `#A7B8C8` (descripciones y subtítulos)
- `--text-muted`: `#8298AC` (metadatos)
- `--accent-sport`: `#22E56B` (Fútbol CTA principal; hover `#3CF080`; texto encima SIEMPRE `#04160A`)
- `--accent-emerald`: `#10B954` (glows sutiles y detalles de césped)

### Estados de Turno (SIEMPRE combinar Color + Ícono/Trama + Texto)

- **Libre:** bg `#0D2618`, text `#4DF38B`, border `#1E8E49` + punto sólido + `"Libre"`
- **Elegido:** bg `#22E56B`, text `#04160A` + ícono `Check` + `"Elegido"`
- **Reservando / Hora Pico:** bg `#2A1E08`, text `#FBBF24`, border `#B47B09` + ícono `Clock`/`Zap` + `"Pico"` / `"Reservando"`
- **Turno Fijo:** bg `#0E2238`, text `#38BDF8`, border `#1D76A8` + ícono `Repeat` + `"Fijo"`
- **Ocupado:** bg `#12181E`, text `#7B8E9F` + patrón rayado diagonal sutil + hora tachada + `"Ocupado"`
- **Lluvia / Alerta / Error:** bg `#2D1216`, text `#FF7584`, border `#E05263` + ícono `CloudRain`/`AlertTriangle` + texto descriptivo

### Acentos Multideporte (para escalado futuro)

- **Fútbol:** `#22E56B`
- **Pádel:** `#38BDF8`
- **Tenis:** `#FB923C`
- **Básquet:** `#FBBF24`
- **Vóley:** `#B794F4`

## 3. Tipografía (Google Fonts)

- **Display / H1 / H2 / Nombres de Cancha:** `"Barlow Condensed"`, weights `600`, `700`, `800` (`uppercase` en títulos de impacto).
- **UI / Cuerpo / Formularios:** `"Plus Jakarta Sans"`, weights `400`, `500`, `600`, `700`.
- **Horarios, precios, contadores y códigos:** aplicar obligatoriamente `font-variant-numeric: tabular-nums` en TODOS los números y temporizadores (opcional: `"IBM Plex Mono"` únicamente para códigos de comprobante tipo `#FUT-4821`).

## 4. Reglas Técnicas de 3D y Animación

- **Motion:** Instalar `"motion"` e importar SIEMPRE desde `"motion/react"` (NO `"framer-motion"`). Envolver la app en `<MotionConfig reducedMotion="user">`.
- **Three.js / React Three Fiber:** Verificar la versión de React instalada. Si es React 19 usar `@react-three/fiber@9` y `@react-three/drei@10` (tipos: `ThreeElements['mesh']`); si es React 18 usar `@react-three/fiber@8` y `@react-three/drei@9`. No usar APIs removidas (`THREE.Geometry`, `outputEncoding`, `THREE.Clock`).
- **Cero modelos `.glb` externos en Fase 1:** construir la escena 3D proceduralmente con geometrías limpias de Three.js para evitar errores 404.
- **Rendimiento 3D:** Canvas con `dpr={[1, 2]}`, altura CSS explícita (`min-h-[340px]`), iluminación física suficiente (`hemisphereLight` intensity >= 1 + `directionalLight` intensity >= 2), nunca llamar `setState` dentro de `useFrame` (usar solo `useRef`), pausar render fuera del viewport y mostrar fallback estático limpio si WebGL no está disponible o `reducedMotion` está activo.
- **Mobile-First:** Objetivos táctiles `>= 44x44 px`, CTA principal fijo en la zona inferior del pulgar en móvil, usar chips tocables en lugar de dropdowns.
