import { defineConfig } from '@playwright/test';
import dotenv from 'dotenv';

// Carga .env en local. En GitHub Actions, las variables vendrán del workflow.
dotenv.config();

const isCI = !!process.env.CI;

export default defineConfig({
  testDir: './tests',
  timeout: 30_000,

  // En CI reintentamos 1 vez por si el servidor gratuito tiene un micro-corte o cold start
  retries: isCI ? 1 : 0,

  // En CI limitamos workers para no saturar una API pública compartida
  workers: isCI ? 2 : undefined,

  // Reporter inteligente:
  // - 'github' marca errores directo en el código del Pull Request
  // - 'html' con open: 'never' evita que CI se quede colgado intentando abrir un navegador
  reporter: isCI
    ? [['github'], ['list'], ['html', { open: 'never' }]]
    : [['list'], ['html', { open: 'never' }]],

  use: {
    baseURL: process.env.BASE_URL || 'https://restful-booker.herokuapp.com',
    extraHTTPHeaders: {
      'Accept': 'application/json',
      'Content-Type': 'application/json',
    },
  },
});