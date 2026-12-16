# 🚀 Restful-Booker API Automation Framework (Playwright + TypeScript + GitHub Actions)

[![CI - PR Smoke Gate](https://github.com/fer-delgado/api-cicd-playwright/actions/workflows/ci-pr-smoke.yml/badge.svg)](https://github.com/TU_USUARIO/TU_REPO/actions/workflows/ci-pr-smoke.yml)
[![CD - Full API Regression Pipeline](https://github.com/fer-delgado/api-cicd-playwright/actions/workflows/cd-regression-pipeline.yml/badge.svg)](https://github.com/TU_USUARIO/TU_REPO/actions/workflows/cd-regression-pipeline.yml)
![Playwright](https://img.shields.io/badge/Playwright-API%20Testing-2EAD33?logo=playwright&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-5.x-3178C6?logo=typescript&logoColor=white)


Framework profesional de automatización de pruebas de API construido con **Playwright (`APIRequestContext`)** y **TypeScript**, aplicando el patrón **API Client** y un pipeline real de **CI/CD en GitHub Actions** contra la API pública [Restful-Booker](https://restful-booker.herokuapp.com).

---

## 🎯 Qué demuestra este proyecto

- **Arquitectura desacoplada (API Client Pattern):** Separación entre la capa HTTP (`BookerClient.ts`), tipado estricto (`BookingPayload`) y las aserciones de negocio (`*.spec.ts`).
- **Ciclo de vida E2E completo con Teardown:** Autenticación por token, creación, consulta, actualización, eliminación y limpieza automática (`afterEach`) en caso de fallos.
- **Pruebas positivas y negativas:** Validación de contratos/respuestas exitosas y manejo de autorización inválida (`403 Forbidden`).
- **CI/CD Gatekeeper para Pull Requests:** Ejecución rápida de `@smoke` tests en cada PR con reporte directo en la revisión de código (`github` reporter) y cancelación de ejecuciones obsoletas (`concurrency`).
- **Pipeline encadenado y paralelo:** Regresión nocturna y bajo demanda (`workflow_dispatch`) con *Health Gate* (`needs`) y paralelización distribuida en múltiples runners (`matrix` + `--shard`).
- **Optimización de runners:** Al usar `APIRequestContext` puro, el pipeline **no instala navegadores**, reduciendo drásticamente el tiempo de ejecución en CI.

---

## 🏗️ Estructura del Proyecto

```text
├── .github/workflows/
│   ├── ci-pr-smoke.yml               # Gate rápido para Pull Requests y push a main
│   └── cd-regression-pipeline.yml    # Pipeline multi-etapa (schedule + manual + sharding)
├── src/
│   └── api/
│       └── BookerClient.ts           # Capa cliente HTTP tipada con TypeScript
├── tests/
│   ├── smoke/
│   │   └── health-auth.spec.ts       # Pruebas críticas @smoke (health + auth)
│   └── regression/
│       └── booking-crud.spec.ts      # Flujo CRUD completo y casos negativos @regression
├── .env.example                      # Plantilla de variables de entorno
├── playwright.config.ts              # Configuración adaptada a local y CI
└── package.json
```

---

## ⚡ Flujo de CI/CD

```mermaid
flowchart LR
    PR["Pull Request / Push a main"] --> Smoke["CI: @smoke Gate"]
    Smoke -->|"Falla ❌"| Block["Bloquea Merge + Reporte HTML"]
    Smoke -->|"Pasa ✅"| Merge["Listo para Merge"]

    Cron["Schedule Nocturno / Manual"] --> Gate["Stage 1: Smoke Gate"]
    Gate -->|"needs: smoke-gate"| Shard1["Stage 2: Regression Shard 1/2"]
    Gate -->|"needs: smoke-gate"| Shard2["Stage 2: Regression Shard 2/2"]
```

---

## 🛠️ Cómo ejecutarlo en local (Quick Start)

### Prerrequisitos
- Node.js 20 o superior
- npm

### Pasos

1. **Clona el repositorio e instala las dependencias:**
   ```bash
   git clone https://github.com/TU_USUARIO/TU_REPO.git
   cd TU_REPO
   npm ci
   ```

2. **Configura tus variables de entorno locales:**
   ```bash
   cp .env.example .env
   ```
   Edita el archivo `.env` con las credenciales públicas de prueba de Restful-Booker:
   ```env
   BASE_URL=https://restful-booker.herokuapp.com
   BOOKER_USERNAME=admin
   BOOKER_PASSWORD=password123
   ```

3. **Ejecuta las suites de pruebas:**
   ```bash
   # Solo Smoke Tests (rápido)
   npm run test:smoke

   # Solo Regression Tests
   npm run test:regression

   # Toda la suite
   npm test

   # Abrir el último reporte HTML generado
   npm run report
   ```

---

## 🍴 Cómo ejecutarlo en tu propio Fork (GitHub Actions)

Si haces **Fork** de este repositorio, GitHub **no copia los Secrets ni Variables** por seguridad. Para activar los workflows en tu cuenta:

1. Ve a la pestaña **Actions** de tu fork y habilita los workflows.
2. Ve a **Settings → Secrets and variables → Actions**:
   - En **Secrets**, crea:
     - `BOOKER_USERNAME`: `admin`
     - `BOOKER_PASSWORD`: `password123`
   - En **Variables**, crea:
     - `BASE_URL`: `https://restful-booker.herokuapp.com`
3. Lanza manualmente el workflow **`CD - Full API Regression Pipeline`** desde la pestaña **Actions → Run workflow**.

---

## 📊 Reportes y Evidencias en CI

Cada ejecución en GitHub Actions genera:
- **Anotaciones inline en Pull Requests** (reporter `github`).
- **Resumen Markdown** en `$GITHUB_STEP_SUMMARY`.
- **Artefactos descargables** (`smoke-playwright-report` y `regression-report-shard-*`) conservados incluso cuando falla algún test (`if: always()`).

---

## 👤 Autor

**[Tu Nombre]** — QA Automation Engineer  
[LinkedIn](https://www.linkedin.com/in/fernando-delgado-12681224a/) | [GitHub](https://github.com/fer-delgado/)
