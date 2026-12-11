# Seguimiento

Fuente única de estado. Un segmento se cierra cuando su criterio se cumple,
está verificado y su commit está en el remoto.

**Presupuesto de delegaciones:** 12 · **usadas: 1** · restantes: 11
**Carga de contenido:** `content/curriculum.json` → extensión `http` de Postgres lee el
raw de GitHub y expande las filas. La extensión se elimina al terminar la carga.
**Intentos por bloqueo:** máximo 2 (inicial + una corrección)

## Segmentos

| # | Resultado observable | Responsable | Estado | Verificación |
|---|---|---|---|---|
| S1 | Esquema + RLS aplicados en Supabase | Claude Code | ✅ validado | `apply_migration` ok; 5 tablas con RLS |
| S2 | 6 tópicos legibles desde Postgres | Claude Code | ✅ validado | `select` devuelve 6 filas |
| S3 | App compila: lienzo radial + ruta + inspector | Claude Code | ✅ validado | `npm run build` exit 0 |
| S4 | Esquema del producto documentado | Claude Code | ✅ validado | `docs/ESQUEMA.md` |
| S5 | Contenido rama 01 (7 pasos) + esqueletos 02-06 | Sonnet 5.5 (del.) | ✅ validado | 6 tópicos · 27 pasos · estructura verificada |
| S6 | Contenido cargado en Supabase | Claude Code | ✅ validado | 6/27/7 filas; carga vía extensión `http` desde el repo |
| S7 | Deploy público en Vercel ligado al repo | Claude Code | ✅ validado | https://supaproyect.vercel.app responde 200 sin muro de login |
| S8 | Lectura pública + aislamiento verificados en vivo | Claude Code | ✅ validado | `select` anon ok · `insert` anon → 42501 · `step_progress` anon → `[]` |
| S9 | Recorrido completo con progreso persistente | Claude Code | 🔴 bloqueado | requiere Anonymous sign-ins habilitado |

## Bloqueos activos

```
BLOQUEO 1: Auth anónima deshabilitada en el proyecto Supabase. SIGUE ABIERTO.
INTENTO 1: POST /auth/v1/signup → 422 anonymous_provider_disabled (local).
INTENTO 2: mismo 422 en producción; la barra inferior muestra «sin guardar».
ESTADO:    la guía se navega completa; solo no persiste el progreso.
           No se ejecuta un tercer intento: es un permiso del panel, no código.
AYUDA:     habilitar Authentication → Sign In / Providers → Anonymous sign-ins
           en el proyecto ssgxrvflqdyisxeesobh. Sin cambios de código después.

BLOQUEO 2: RESUELTO. Team de Vercel autorizado por el usuario.
           Proyecto prj_2wjh7Cjc8B08knH9xiUREkPyVK4h, SSO protection desactivada.
```

## Evidencia verificada en vivo

| Comprobación | Resultado |
|---|---|
| `GET /rest/v1/topics` como anon | 6 filas ✅ |
| `POST /rest/v1/topics` como anon | `42501 new row violates row-level security policy` ✅ |
| `GET /rest/v1/step_progress` sin sesión | `[]` ✅ |
| `https://supaproyect.vercel.app` | HTTP 200, sin muro de autenticación ✅ |
| Mapa radial en producción | 6 ramas servidas desde Postgres ✅ |
| Ruta de la rama 01 | eje vertical, 4 hitos + 2 variantes + 1 nota ✅ |
| `POST /auth/v1/signup` anónimo | `422 anonymous_provider_disabled` 🔴 |

## Decisiones registradas

| Decisión | Razón |
|---|---|
| Auth anónima en vez de email | Pedir registro al segmento adulto no técnico pierde al usuario en la primera pantalla |
| Catálogo en Postgres, no embebido | Supabase tiene que ser operación real del producto, no una dependencia decorativa |
| `supabase-js` directo en vez de `@supabase/ssr` | No hay sesión en el servidor: el catálogo es público y la sesión vive en el navegador |
| Nombre del producto: «Redemocrate the AI» | Definido por el usuario |
| Markdown propio en vez de dependencia | El contenido es nuestro y acotado; evita 40 kB de parser para 5 marcas |
| Ramas 02-06 visibles aunque vacías | La persona ve la ruta completa desde el primer minuto; ocultarlas haría el mapa más pobre sin ser más honesto |
