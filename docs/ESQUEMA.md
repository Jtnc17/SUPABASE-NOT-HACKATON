# Esquema inicial del producto

> Documento de estructura. Define **qué es**, **para quién**, **cómo se recorre** y
> **cómo se sostiene técnicamente**. Es la base para el primer entregable.

---

## 1. El problema, en una frase

Millones de personas ya usan IA todos los días, pero se quedaron en el **chat básico**:
preguntan, reciben una respuesta, cierran la pestaña. No hay método, no hay aplicación
y no hay progresión. La brecha no es de acceso — es de **aplicación**.

## 2. A quién apuntamos

| | Perfil |
|---|---|
| **Nivel actual** | 1 a 2 de 5 |
| **Qué ya hace** | Resuelve dudas en un chat, estudia con apoyo de IA, pide fórmulas de Excel, redacta correos |
| **Qué NO hace** | Encadenar tareas, trabajar con sus propios documentos, verificar lo que recibe, reutilizar lo que funcionó |
| **Perfil humano** | Adulto trabajador o estudiante. No es técnico. Varios se sienten alcanzados por la tecnología |
| **Qué lo frena** | No sabe que existe un siguiente escalón, y las guías que encuentra están escritas para programadores |

**Decisión de diseño que se deriva de esto:** la interfaz no puede verse hostil.
Nada de terminal, nada de jerga en inglés, nada de "configura tu API key".

## 3. La promesa

> Una persona entra, **elige un tema** del mapa, **sigue una ruta corta de pasos**, y en cada
> paso recibe documentación aplicable + un ejercicio que hace en su propia herramienta de IA.
> Su avance **queda guardado**. Sube de nivel aplicando, no leyendo.

## 4. Estructura de la experiencia

```
                            ┌──────────────────────┐
                            │  PORTADA / ONBOARD   │
                            │  ¿Cómo la usas hoy?  │
                            │  ¿Dónde aplicarla?   │
                            └──────────┬───────────┘
                                       │  escribe en  profiles
                                       ▼
   ╔════════════════════════ LIENZO INFINITO ════════════════════════╗
   ║                                                                 ║
   ║        ┌───────────┐                   ┌───────────┐            ║
   ║        │ Rama 06   │                   │ Rama 01   │            ║
   ║        │ Límites   │◀──┐           ┌──▶│ Pedir con │            ║
   ║        └───────────┘   │           │   │ contexto  │  ← COMPLETA║
   ║                        │           │   └───────────┘            ║
   ║   ┌───────────┐     ┌──┴───────────┴──┐    ┌───────────┐        ║
   ║   │ Rama 05   │◀───▶│   TU MAPA DE    │◀──▶│ Rama 02   │        ║
   ║   │ Rutinas   │     │   USO DE IA     │    │ Verificar │        ║
   ║   └───────────┘     │   (centro)      │    └───────────┘        ║
   ║                     └──┬───────────┬──┘                         ║
   ║        ┌───────────┐   │           │   ┌───────────┐            ║
   ║        │ Rama 04   │◀──┘           └──▶│ Rama 03   │            ║
   ║        │ Documentos│                   │ Planillas │            ║
   ║        └───────────┘                   └───────────┘            ║
   ╚═════════════════════════════════════════════════════════════════╝
                                       │ clic en una rama
                                       ▼
   ╔═══════════════════ RUTA (eje vertical) ═════════════════════════╗
   ║                                                                 ║
   ║                     ┏━━━━━━━━━━━━━━━┓                           ║
   ║                     ┃  Paso 01      ┃  ← hito, fondo amarillo   ║
   ║                     ┗━━━━━━━┳━━━━━━━┛                           ║
   ║    ┌ ─ ─ ─ ─ ─ ┐           │                                    ║
   ║    │ Variante  │╌╌╌╌╌╌╌╌╌╌╌┤           línea punteada lateral   ║
   ║    └ ─ ─ ─ ─ ─ ┘           │                                    ║
   ║                     ┏━━━━━━┻━━━━━━━━┓                           ║
   ║                     ┃  Paso 02      ┃                           ║
   ║                     ┗━━━━━━━┳━━━━━━━┛                           ║
   ║                            ...                                  ║
   ╚═════════════════════════════════════════════════════════════════╝
                                       │ clic en un paso
                                       ▼
                  ┌──────────────────────────────────────┐
                  │  INSPECTOR (panel lateral derecho)   │
                  │  ── Lección (markdown)               │
                  │  ── "Hazlo ahora" (ejercicio real)   │
                  │  ── Comprobación rápida (3 opciones) │
                  │  ── [ Lo aprendí ]  → step_progress  │
                  └──────────────────────────────────────┘
```

Barra flotante inferior, siempre visible: volver al mapa · progreso · encuadrar ·
estado de guardado.

## 5. Las seis ramas

| # | Rama | Qué desbloquea | Estado |
|---|---|---|---|
| 01 | **Pedir con contexto** | Del "hazme un resumen" al encargo que sí sirve | ✅ completa (7 pasos) |
| 02 | **Verificar lo que responde** | Detectar cuándo la IA está inventando | ⬜ esqueleto |
| 03 | **Planillas y datos** | Excel y CSV: del dato suelto al análisis guiado | ⬜ esqueleto |
| 04 | **Tus propios documentos** | Que trabaje con tus archivos, no con internet | ⬜ esqueleto |
| 05 | **Rutinas que repites** | Convertir lo semanal en un encargo reutilizable | ⬜ esqueleto |
| 06 | **Límites y cuidado** | Qué no entregar, qué no delegar y por qué | ⬜ esqueleto |

Las ramas en esqueleto **sí aparecen en el mapa**: la persona ve hacia dónde va la ruta
completa desde el primer minuto. Eso es intencional, no una carencia disimulada.

## 6. Anatomía de un paso

Cada paso de una ruta es una fila en `steps` y lleva cuatro piezas:

| Pieza | Campo | Para qué |
|---|---|---|
| Etiqueta del nodo | `title` + `summary` | Que se entienda sin abrir nada |
| Lección | `body_md` | 180-280 palabras, con un ejemplo mal escrito y su corrección |
| Aplicación | `practice_md` | Ejercicio que hace **ahora** en su propia herramienta |
| Comprobación | `step_checks` | 1 pregunta, 3 opciones, explicación que enseña |

Tipos de nodo: `milestone` (hito del eje central), `branch` (variante lateral),
`note` (advertencia o error típico).

## 7. Arquitectura técnica

```
  Navegador                      Vercel                         Supabase
┌─────────────┐          ┌────────────────────┐          ┌──────────────────────┐
│ Lienzo      │  SSR     │ Next.js 15 (App)   │  lectura │ Postgres             │
│ React Flow  │◀────────▶│ app/page.tsx       │─────────▶│  topics              │
│             │          │ (server component) │  pública │  steps               │
│             │          └────────────────────┘          │  step_checks         │
│ Inspector   │                                          │                      │
│ Progreso    │──── auth anónima + escritura ───────────▶│  profiles      (RLS) │
└─────────────┘         directo desde el cliente         │  step_progress (RLS) │
                                                         └──────────────────────┘
```

**Features de Supabase en uso real:**

| Feature | Uso concreto |
|---|---|
| **Postgres** | Todo el currículo vive en la base: el front no trae contenido embebido |
| **Auth (anónima)** | Identidad sin fricción: entra y su progreso ya es suyo. Sin correo, sin contraseña |
| **RLS** | Catálogo de lectura pública; `profiles` y `step_progress` aislados por `auth.uid()` |

**Por qué auth anónima y no email:** pedir registro a una persona que se siente alcanzada
por la tecnología es perder al usuario en la primera pantalla. La identidad se crea sola;
vincular un correo queda como paso opcional posterior.

## 8. Modelo de datos

```
topics ──1:N──▶ steps ──1:N──▶ step_checks
                  │
                  └──N:M──▶ step_progress ◀──N:1── auth.users
                                                      │
                                              1:1 ──▶ profiles
```

| Tabla | RLS | Política |
|---|---|---|
| `topics` | ✅ | `select` abierto a `anon` y `authenticated` |
| `steps` | ✅ | `select` abierto |
| `step_checks` | ✅ | `select` abierto |
| `profiles` | ✅ | `select/insert/update` solo si `auth.uid() = id` |
| `step_progress` | ✅ | `select/insert/update/delete` solo si `auth.uid() = user_id` |

Ninguna tabla permite escritura del catálogo desde el navegador: el contenido se carga
por migración.

## 9. Lenguaje visual

Estándar **Technical Node-Flow** sobre lienzo claro. La referencia no es un dashboard SaaS:
es un **cuaderno técnico**.

| Elemento | Decisión |
|---|---|
| Lienzo | `#F4F3EE` con retícula de puntos |
| Tinta | `#1B1A17` — negro entintado, nunca `#000` |
| Hitos | Rectángulo, borde `2px` tinta, fondo amarillo marcador `#F6D445` |
| Sub-nodos | Caja crema `#FAF6E9`, borde punteado |
| Notas | Tarjeta blanca de borde fino |
| Conectores | Línea sólida en el eje; punteada hacia los costados |
| Sombra | Desplazada y dura (`3px 3px 0`), como impresión — no difusa |
| Tipografía | Instrument Serif (títulos) · Work Sans (texto) · JetBrains Mono (solo ejemplos literales) |
| Movimiento | Entrada escalonada una sola vez; `prefers-reduced-motion` respetado |

Lo que **no** se usa, por decisión: gradientes, vidrio esmerilado, modo oscuro con brillos,
texto con degradado, tarjetas idénticas en grilla, modales.

## 10. Qué define el primer entregable

| Criterio | Cómo se comprueba |
|---|---|
| El mapa radial carga desde Supabase | Las 6 ramas vienen de `topics`, no del código |
| Una ruta es navegable de punta a punta | Rama 01, 7 pasos, con lección + ejercicio + comprobación |
| El progreso persiste de verdad | Marcar un paso → recargar → sigue marcado |
| El aislamiento funciona | Otra sesión no ve el progreso de la primera |
| Está publicado | URL pública en Vercel, ligada al repositorio |
