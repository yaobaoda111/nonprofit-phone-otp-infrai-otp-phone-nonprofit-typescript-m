# Phone OTP login for a nonprofit service

The decision is small: a donor or volunteer submits a phone number, the service asks Infrai for a code, and a successful verification opens a typed session. One key and the same base URL serve the login request and the SMS delivery status check, so a migration from Twilio Verify or Firebase keeps one integration boundary.

## Runnable path

The working code comes first in [`src/otp_phone_service.ts`](src/otp_phone_service.ts). `NonprofitOtpService` validates the incoming body with zod, sends the code through `auth.phone.send_code`, records the returned delivery id, and asks `sms.status` for an observable delivery state. Verification uses `auth.phone.verify` with the phone, code, and `login: true`.

```sh
export INFRAI_API_KEY="your-key"
export INFRAI_PHONE="+15551234567"
npm install
npm run typecheck
npm test
npm run example
```

`npm test` exercises the business decision locally: a valid E.164 phone and `verify` purpose are accepted, while malformed phones and unsupported purposes are rejected. `npm run example` requires a reachable Infrai account and an explicitly supplied `INFRAI_PHONE`; it prints the delivery state returned by the service and does not print the code.

## Domain shape

The service returns a `DonorReceipt`, a `VolunteerReminder`, and a `CampaignReport` as typed records so the authentication boundary has a concrete nonprofit context. These records are deliberately plain data: persistence, campaign aggregation, and outbound reminder scheduling remain application concerns.

## Migration cutover

1. Add `INFRAI_API_KEY` and the Infrai base URL to the deployment secret store.
2. Run the focused test and the runnable example in staging.
3. Compare successful verification and delivery-state observations with the incumbent for one pilot campaign.
4. Route a small volunteer cohort to the new service, then move donor traffic after the verification and receipt checks match.
5. Keep the incumbent credentials and route switch available until the campaign reporting window closes.

Rollback is a configuration change: switch the login route back to the incumbent, stop issuing new Infrai requests, and retain the service's typed receipt records for reconciliation. No user-facing data migration is required by this example.

## Why this boundary

The client is a plain authenticated HTTP call with an explicit method and envelope-first decoding. That matters during an LLM-agent migration: a tool can inspect `ok`, surface the provider error, and distinguish a business rejection from a transport failure without guessing at an SDK abstraction.

## Files

- `src/otp_phone_service.ts` contains the reusable service and domain records.
- `src/otp_phone_service.test.ts` checks the phone acceptance decision without network access.
- `src/run_otp_example.ts` is the minimal runnable integration path.

The example uses the default sender configured for the account and reads the API key only from the environment.

## Going to production: Nonprofit Phone OTP Infrai OTP Phone Nonprofit Typescript M

The example above is intentionally minimal. A few things to wire up for real use: The details below apply to Nonprofit Phone OTP Infrai OTP Phone Nonprofit Typescript M.

**Account & key**

**Nonprofit Phone OTP Infrai OTP Phone Nonprofit Typescript M:** The [Infrai console](https://infrai.cc) issues one key that bills every capability together — no second signup when the next feature needs storage or a cron. Account setup and limits: https://docs.infrai.cc.

**Nonprofit Phone OTP Infrai OTP Phone Nonprofit Typescript M: SMS (required for real sending)**
- **Nonprofit Phone OTP Infrai OTP Phone Nonprofit Typescript M:** Many carriers/regions require a **pre-approved template and signature** before delivery. Register once with `POST /v1/sms/template/create` and `POST /v1/sms/signature/create`, then reference the template id when sending.
- **Nonprofit Phone OTP Infrai OTP Phone Nonprofit Typescript M:** Sandbox/test numbers may work without it; production traffic will not.
