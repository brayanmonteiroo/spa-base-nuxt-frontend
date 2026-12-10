# spa-base-nuxt-frontend

Front-end admin alternativo em **Nuxt 4 + shadcn-vue + Tailwind 4**, consumindo a mesma API Laravel Sanctum do projeto SPA Base.

Base visual: [nuxt-shadcn-dashboard](https://github.com/dianprata/nuxt-shadcn-dashboard).

**Desenvolvimento só via Docker** — não rode `pnpm`/`nuxi` no host.

## Portas (dev)

| Serviço | Host |
| --- | --- |
| Nuxt (este repo) **ou** Quasar | http://localhost:9020 |
| API Laravel | http://localhost:8097 |

Suba **apenas um** front por vez na porta `9020`. O backend já espera `FRONTEND_URL=http://localhost:9020` e `SANCTUM_STATEFUL_DOMAINS=localhost:9020`.

## Pré-requisitos

- Docker + Docker Compose
- Backend Laravel rodando em `:8097` com seed (`admin@spa-base.test` / `password`)

## Setup

```bash
git clone git@github.com:brayanmonteiroo/spa-base-nuxt-frontend.git
cd spa-base-nuxt-frontend
cp .env.example .env
docker compose -f compose.dev.yaml up --build -d
```

`NUXT_PUBLIC_API_URL=http://localhost:8097` (URL vista pelo **browser**, não o nome do container da API).

Abra http://localhost:9020 — a rota `/login` é a entrada.

Com Compose Watch (sync de arquivos):

```bash
docker compose -f compose.dev.yaml watch
```

## Auth (Sanctum SPA)

1. `GET /sanctum/csrf-cookie`
2. `POST /api/login` com cookies
3. Demais rotas com `credentials: 'include'` + `X-XSRF-TOKEN`

Store Pinia: `app/stores/auth.ts`. Cliente HTTP: `app/composables/useApi.ts`.

## Rotas

| Rota | Acesso |
| --- | --- |
| `/login` | guest |
| `/forgot-password` | guest |
| `/reset-password` | guest (query `token` + `email`) |
| `/` | painel (`dashboard.view`) |
| `/users` | CRUD usuários |
| `/roles` | CRUD perfis + catálogo de permissões |
| `/audits` | auditoria (lista + detalhe) |

Menus e páginas respeitam as permissions Spatie (`dashboard.*`, `users.*`, `roles.*`, `audit.*`).

## Comandos (sempre no container)

```bash
# Logs
docker compose -f compose.dev.yaml logs -f

# Shell
docker compose -f compose.dev.yaml exec nuxt sh

# Lint / typecheck / build
docker compose -f compose.dev.yaml exec nuxt pnpm run lint:check
docker compose -f compose.dev.yaml exec nuxt pnpm run typecheck
docker compose -f compose.dev.yaml exec nuxt pnpm run build

# Gate completo (igual ao GitHub Actions)
docker compose -f compose.dev.yaml exec nuxt pnpm run ci:check

# Parar
docker compose -f compose.dev.yaml down
```

## Scripts

| Script | O que faz |
| --- | --- |
| `pnpm run dev` | Dev server em `:9020` (via Docker) |
| `pnpm run lint:check` | ESLint |
| `pnpm run typecheck` | `vue-tsc --noEmit` |
| `pnpm run build` | Build de produção |
| `pnpm run ci:check` | lint + typecheck + build |

## Skills de IA

Skills versionadas em `.agents/skills/` (lock em `skills-lock.json`), via [`antfu/skills`](https://github.com/antfu/skills) (`vue`, `nuxt`, `pinia`, `vite`, `vitest`, …).

## Estrutura Docker

```text
compose.dev.yaml
.dockerignore
docker/development/Dockerfile
```

## Observações

- Não versionar `.env` (já no `.gitignore`).
- Demos do template (kanban, mail, tasks, components showcase, settings fictício) foram removidos; o shell do dashboard (sidebar, color-mode, shadcn) permanece.
- O middleware global exige autenticação fora das rotas guest/erro.
- Se o Quasar estiver na `:9020`, pare-o antes de subir este compose (`docker compose … down` no outro repo).
