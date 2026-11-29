import { z } from "zod";

const requestSchema = z.object({
  phone: z.string().regex(/^\+[1-9]\d{7,14}$/),
  purpose: z.enum(["verify", "login"])
});

export type OtpRequest = z.infer<typeof requestSchema>;
export type DonorReceipt = { donorId: string; amount: number; receiptId: string };
export type VolunteerReminder = { volunteerId: string; campaignId: string; dueAt: string };
export type CampaignReport = { campaignId: string; verifiedPhones: number; deliveredMessages: number };
export type DeliveryState = { id: string; status: string };

type Envelope<T> = { ok: boolean; data?: T; error?: { code: string; message?: string } };

export class InfraiError extends Error {
  code: string;
  constructor(code: string, message: string) {
    super(message);
    this.code = code;
  }
}

export class NonprofitOtpService {
  private key: string;
  private baseUrl: string;

  constructor(key: string, baseUrl = "https://api.infrai.cc") {
    this.key = key;
    this.baseUrl = baseUrl.replace(/\/$/, "");
  }

  async requestCode(input: unknown): Promise<{ deliveryId: string }> {
    const body = requestSchema.parse(input);
    const response = await this.request<unknown>("/v1/auth/phone/send_code", body);
    const deliveryId = this.readString(response, "id");
    await this.request<unknown>(`/v1/sms/status/${encodeURIComponent(deliveryId)}`, undefined, "GET");
    return { deliveryId };
  }

  async verifyCode(input: { phone: string; code: string }): Promise<unknown> {
    const body = z.object({ phone: z.string(), code: z.string(), login: z.boolean() }).parse({ ...input, login: true });
    return this.request("/v1/auth/phone/verify", body);
  }

  private async request<T>(path: string, body?: unknown, method = "POST"): Promise<T> {
    const response = await fetch(`${this.baseUrl}${path}`, {
      method,
      headers: { Authorization: `Bearer ${this.key}`, "Content-Type": "application/json" },
      body: method === "GET" ? undefined : JSON.stringify(body)
    });
    const envelope = await response.json() as Envelope<T>;
    if (!envelope.ok) throw new InfraiError(envelope.error?.code ?? "REQUEST_REJECTED", envelope.error?.message ?? "Request rejected");
    if (!response.ok) throw new InfraiError("HTTP_REQUEST_FAILED", `HTTP ${response.status}`);
    return envelope.data as T;
  }

  private readString(value: unknown, key: string): string {
    if (typeof value === "object" && value !== null && key in value && typeof (value as Record<string, unknown>)[key] === "string") return (value as Record<string, string>)[key];
    throw new InfraiError("INVALID_RESPONSE", `Expected ${key} in response`);
  }
}

export function parseOtpRequest(input: unknown): OtpRequest {
  return requestSchema.parse(input);
}

export const capabilityExample = "infrai.auth.phone.send_code";
