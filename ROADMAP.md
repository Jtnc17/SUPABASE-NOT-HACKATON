# Seguimiento

Fuente única de estado. Un segmento se cierra cuando su criterio se cumple,
está verificado y su commit está en el remoto.

**Presupuesto de delegaciones:** 12 · **usadas: 1** · restantes: 11
**Intentos por bloqueo:** máximo 2 (inicial + una corrección)

## Segmentos

| # | Resultado observable | Responsable | Estado | Verificación |
|---|---|---|---|---|
| S1 | Esquema + RLS aplicados en Supabase | Claude Code | ✅ validado | `apply_migration` ok; 5 tablas con RLS |
| S2 | 6 tópicos legibles desde Postgres | Claude Code | ✅ validado | `select` devuelve 6 filas |
| S3 | App compila: lienzo radial + ruta + inspector | Claude Code | ✅ validado | `npm run build` exit 0 |
| S4 | Esquema del producto documentado | Claude Code | ✅ validado | `docs/ESQUEMA.md` |
| S5 | Contenido rama 01 (7 pasos) + esqueletos 02-06 | Sonnet 5.5 (del.) | 🔄 en curso | 3 comprobaciones de estructura |
| S6 | Contenido cargado en Supabase | Claude Code | ⬜ pendiente | pasos visibles en la ruta |
| S7 | Deploy público en Vercel ligado al repo | Claude Code | 🔴 bloqueado | URL pública responde 200 |
| S8 | Recorrido verificado: marcar → recargar → persiste | Claude Code | ⬜ pendiente | prueba en vivo + acceso denegado cruzado |

## Bloqueos activos

```
BLOQUEO 1: Auth anónima deshabilitada en el proyecto Supabase.
INTENTO 1: POST /auth/v1/signup → 422 anonymous_provider_disabled.
ESTADO:    la app degrada con aviso visible; no se pierde nada.
AYUDA:     habilitar Authentication → Sign In / Providers → Anonymous sign-ins
           en el proyecto ssgxrvflqdyisxeesobh.

BLOQUEO 2: Acceso al team de Vercel no autorizado para este cliente.
INTENTO 1: GET /v10/projects → 403 forbidden (scope jtnc77-3785s-projects).
ESTADO:    build local validado, listo para desplegar.
AYUDA:     aprobar el link de autorización de team que entrega authorize_team_access.
```

## Decisiones registradas

| Decisión | Razón |
|---|---|
| Auth anónima en vez de email | Pedir registro al segmento adulto no técnico pierde al usuario en la primera pantalla |
| Catálogo en Postgres, no embebido | Supabase tiene que ser operación real del producto, no una dependencia decorativa |
| `supabase-js` directo en vez de `@supabase/ssr` | No hay sesión en el servidor: el catálogo es público y la sesión vive en el navegador |
| Markdown propio en vez de dependencia | El contenido es nuestro y acotado; evita 40 kB de parser para 5 marcas |
| Ramas 02-06 visibles aunque vacías | La persona ve la ruta completa desde el primer minuto; ocultarlas haría el mapa más pobre sin ser más honesto |
