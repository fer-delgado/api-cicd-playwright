import { test, expect } from '@playwright/test';
import { BookerClient, BookingPayload } from '../../src/api/BookerCliente';

test.describe('Regression Suite - Ciclo de vida CRUD @regression', () => {
  let token: string;
  let createdBookingId: number | undefined;

  test.beforeAll(async ({ request }) => {
    const client = new BookerClient(request);
    token = await client.createToken(
      process.env.BOOKER_USERNAME!,
      process.env.BOOKER_PASSWORD!
    );
  });

  // Teardown: incluso si el test falla a la mitad, intentamos limpiar el dato creado
  test.afterEach(async ({ request }) => {
    if (createdBookingId) {
      const client = new BookerClient(request);
      await client.deleteBooking(createdBookingId, token);
      createdBookingId = undefined;
    }
  });

  test('Crear, consultar, actualizar y eliminar una reserva', async ({ request }) => {
    const client = new BookerClient(request);

    const newBooking: BookingPayload = {
      firstname: 'Fernando',
      lastname: 'QA-CICD',
      totalprice: 250,
      depositpaid: true,
      bookingdates: {
        checkin: '2026-12-10',
        checkout: '2026-12-15',
      },
      additionalneeds: 'Breakfast',
    };

    // 1. CREATE
    const createRes = await client.createBooking(newBooking);
    expect(createRes.status()).toBe(200);
    const createBody = await createRes.json();
    createdBookingId = createBody.bookingid;
    expect(createdBookingId).toBeDefined();
    expect(createBody.booking.firstname).toBe('Fernando');

    // 2. READ
    const getRes = await client.getBookingById(createdBookingId!);
    expect(getRes.status()).toBe(200);
    const getBody = await getRes.json();
    expect(getBody.lastname).toBe('QA-CICD');

    // 3. UPDATE
    const updatedPayload: BookingPayload = {
      ...newBooking,
      totalprice: 300,
      additionalneeds: 'Late Checkout',
    };
    const updateRes = await client.updateBooking(createdBookingId!, updatedPayload, token);
    expect(updateRes.status()).toBe(200);
    const updateBody = await updateRes.json();
    expect(updateBody.totalprice).toBe(300);

    // 4. DELETE y verificar que ya no existe
    const deleteRes = await client.deleteBooking(createdBookingId!, token);
    expect(deleteRes.status()).toBe(201); // Nota: Restful-Booker devuelve 201 al borrar

    const verifyDeletedRes = await client.getBookingById(createdBookingId!);
    expect(verifyDeletedRes.status()).toBe(404);
    createdBookingId = undefined; // Ya fue borrado manualmente
  });

  test('Prueba negativa: Actualizar sin token debe devolver 403 Forbidden', async ({ request }) => {
    const client = new BookerClient(request);
    const res = await client.updateBooking(
      1,
      {
        firstname: 'Hacker',
        lastname: 'Test',
        totalprice: 1,
        depositpaid: false,
        bookingdates: { checkin: '2026-12-10', checkout: '2026-12-11' },
      },
      'token-invalido-123'
    );

    expect(res.status()).toBe(403);
  });
});