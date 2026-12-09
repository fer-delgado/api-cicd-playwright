import { APIRequestContext, APIResponse } from '@playwright/test';

export interface BookingPayload {
  firstname: string;
  lastname: string;
  totalprice: number;
  depositpaid: boolean;
  bookingdates: {
    checkin: string;
    checkout: string;
  };
  additionalneeds?: string;
}

export class BookerClient {
  constructor(private request: APIRequestContext) {}

  async createToken(username: string, password: string): Promise<string> {
    const response = await this.request.post('/auth', {
      data: { username, password },
    });
    if (!response.ok()) {
      throw new Error(`Auth failed with status ${response.status()}`);
    }
    const body = await response.json();
    if (!body.token) {
      throw new Error(`Token missing in auth response: ${JSON.stringify(body)}`);
    }
    return body.token;
  }

  async getBookings(): Promise<APIResponse> {
    return this.request.get('/booking');
  }

  async createBooking(payload: BookingPayload): Promise<APIResponse> {
    return this.request.post('/booking', { data: payload });
  }

  async getBookingById(id: number): Promise<APIResponse> {
    return this.request.get(`/booking/${id}`);
  }

  async updateBooking(id: number, payload: BookingPayload, token: string): Promise<APIResponse> {
    return this.request.put(`/booking/${id}`, {
      headers: {
        Cookie: `token=${token}`,
      },
      data: payload,
    });
  }

  async deleteBooking(id: number, token: string): Promise<APIResponse> {
    return this.request.delete(`/booking/${id}`, {
      headers: {
        Cookie: `token=${token}`,
      },
    });
  }
}