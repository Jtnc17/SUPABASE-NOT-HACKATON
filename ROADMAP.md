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
| S8 | Aislamiento entre usuarios | Claude Code | ✅ validado | prueba con dos sesiones anónimas reales (ver evidencia) |
| S9 | Recorrido completo con progreso persistente | Claude Code | ✅ validado | portada → rama 01 → paso → quiz → «Lo aprendí» → recargar → sigue marcado |

## Bloqueos activos

Ninguno. Resueltos: acceso al team de Vercel y *Anonymous sign-ins* en Supabase,
ambos habilitados por el usuario.

## Evidencia verificada en vivo (10-12-2026)

| Comprobación | Resultado |
|---|---|
| Catálogo leído como anónimo | 6 tópicos ✅ |
| Usuario escribe el catálogo | `403 / 42501` rechazado ✅ |
| Usuario A guarda su progreso y su perfil | `201` ✅ |
| Usuario B lee progreso o perfil de A | `[]` con datos existentes de A ✅ |
| Usuario B inserta progreso a nombre de A | `403 / 42501` rechazado ✅ |
| Usuario B modifica o borra progreso de A | 0 filas afectadas; el dato de A sigue intacto ✅ |
| Marcar un paso y recargar en producción | sigue marcado, contador 1/27 ✅ |
| https://supaproyect.vercel.app | público, sin muro de autenticación ✅ |

> Corrección: una versión anterior daba por probado el aislamiento con un `[]` obtenido
> con la tabla vacía, que no demostraba nada. La prueba válida es la de arriba.

## Decisiones registradas

| Decisión | Razón |
|---|---|
| Auth anónima en vez de email | Pedir registro al segmento adulto no técnico pierde al usuario en la primera pantalla |
| Catálogo en Postgres, no embebido | Supabase tiene que ser operación real del producto, no una dependencia decorativa |
| `supabase-js` directo en vez de `@supabase/ssr` | No hay sesión en el servidor: el catálogo es público y la sesión vive en el navegador |
| Nombre del producto: «Redemocrate the AI» | Definido por el usuario |
| Markdown propio en vez de dependencia | El contenido es nuestro y acotado; evita 40 kB de parser para 5 marcas |
| Ramas 02-06 visibles aunque vacías | La persona ve la ruta completa desde el primer minuto; ocultarlas haría el mapa más pobre sin ser más honesto |
