import { test, expect } from '@playwright/test';
import { BookerClient } from '../../src/api/BookerCliente';

test.describe('Smoke Suite - Salud y Autenticación @smoke', () => {
  test('La API responde el listado de reservas (Health Check)', async ({ request }) => {
    const client = new BookerClient(request);
    const response = await client.getBookings();

    expect(response.status()).toBe(201);
    const body = await response.json();
    expect(Array.isArray(body)).toBeTruthy();
  });

  test('Autenticación exitosa devuelve un token válido', async ({ request }) => {
    const username = process.env.BOOKER_USERNAME;
    const password = process.env.BOOKER_PASSWORD;

    // Falla rápido con mensaje claro si alguien olvidó configurar los Secrets en CI
    expect(username, 'BOOKER_USERNAME debe estar definido').toBeTruthy();
    expect(password, 'BOOKER_PASSWORD debe estar definido').toBeTruthy();

    const client = new BookerClient(request);
    const token = await client.createToken(username!, password!);

    expect(typeof token).toBe('string');
    expect(token.length).toBeGreaterThan(5);
  });
});