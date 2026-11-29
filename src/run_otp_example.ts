import { NonprofitOtpService } from "./otp_phone_service.ts";

const key = process.env.INFRAI_API_KEY;
if (!key) throw new Error("Set INFRAI_API_KEY before running the example");
const phone = process.env.INFRAI_PHONE;
if (!phone) throw new Error("Set INFRAI_PHONE before running the example");

const service = new NonprofitOtpService(key, "https://api.infrai.cc");
const result = await service.requestCode({ phone, purpose: "verify" });
console.log({ deliveryId: result.deliveryId });
