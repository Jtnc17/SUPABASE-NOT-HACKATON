# Redemocrate the AI

Guía interactiva para personas que **ya usan IA todos los días pero se quedaron en el chat
básico**. Eliges un tema en un mapa radial sobre lienzo infinito, sigues una ruta corta de
pasos, y cada paso termina con un ejercicio que aplicas en tu propia herramienta. El avance
queda guardado.

No es un curso. Es una ruta de aplicación.

→ **Esquema completo del producto: [`docs/ESQUEMA.md`](docs/ESQUEMA.md)**

---

## El problema

La brecha de IA ya no es de acceso: es de **aplicación**. Hay millones de personas en nivel
1-2 que preguntan, reciben una respuesta y cierran la pestaña. Las guías que existen están
escritas para programadores, y el segmento adulto no técnico las abandona en la primera
pantalla.

## Cómo funciona

```
Portada (2 preguntas)  →  Mapa radial (6 ramas)  →  Ruta vertical (pasos)  →  Inspector
     escribe profiles        lee topics              lee steps              escribe step_progress
```

1. **Portada** — dos preguntas: cómo usas IA hoy y dónde quieres aplicarla.
2. **Mapa radial** — seis ramas sobre un lienzo que se arrastra y acerca libremente.
3. **Ruta** — al elegir una rama, su roadmap se despliega como eje vertical: hitos en el
   centro, variantes y advertencias colgando a los costados.
4. **Inspector** — al abrir un paso: la lección, el ejercicio para hacer ahora, y una
   comprobación de 3 opciones. Marcas *Lo aprendí* y queda guardado.

## Features de Supabase en uso real

| Feature | Uso |
|---|---|
| **Postgres** | Todo el currículo vive en la base. El front no trae contenido embebido: si la base está vacía, no hay mapa |
| **Auth — anónima** | Identidad sin fricción. Entra y su progreso ya es suyo, sin correo ni contraseña |
| **RLS** | Catálogo de lectura pública; `profiles` y `step_progress` aislados estrictamente por `auth.uid()` |

Las cinco tablas tienen RLS habilitada. El navegador nunca puede escribir el catálogo.

## Ejecutar en local

```bash
npm install
cp .env.example .env.local   # completa las dos variables
npm run dev
```

Variables requeridas (ambas son **públicas**, protegidas por RLS):

| Variable | Qué es |
|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | URL del proyecto Supabase |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Clave publishable del proyecto |

> El proyecto Supabase necesita **Anonymous sign-ins habilitado**
> (Authentication → Sign In / Providers). Sin eso la guía se navega igual, pero avisa
> en pantalla que el progreso no se está guardando.

## Esquema de la base

```
topics ──1:N──▶ steps ──1:N──▶ step_checks
                  │
                  └──N:M──▶ step_progress ◀──N:1── auth.users ──1:1──▶ profiles
```

Las migraciones viven en `supabase/migrations/`. El contenido se carga con
`scripts/seed-curriculum.mjs` a partir de `content/curriculum.json`.

## Stack

Next.js 15 (App Router) · React 19 · Tailwind v4 · React Flow (`@xyflow/react`) ·
Supabase (Postgres + Auth + RLS) · deploy en Vercel.

## Limitaciones actuales

- **Rama 01 completa**; ramas 02 a 06 están en el mapa como esqueleto con sus títulos y
  resúmenes, sin lección aún. Es intencional: la persona ve la ruta completa desde el
  primer minuto.
- La identidad es anónima por diseño: el progreso vive en ese navegador. Vincular un correo
  para recuperarlo en otro dispositivo queda pendiente.
- La comprobación de cada paso no se guarda; solo el paso marcado como aprendido.
