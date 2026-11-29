import assert from "node:assert/strict";
import { parseOtpRequest } from "./otp_phone_service.ts";

const request = parseOtpRequest({ phone: "+14155550123", purpose: "verify" });
assert.equal(request.phone, "+14155550123");
assert.throws(() => parseOtpRequest({ phone: "4155550123", purpose: "verify" }));
assert.throws(() => parseOtpRequest({ phone: "+14155550123", purpose: "donor_receipt" }));
console.log("OTP request decision passed");
