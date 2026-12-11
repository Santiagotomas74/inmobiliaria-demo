import "server-only";

import { timingSafeEqual } from "node:crypto";

/* ========================================= */
/* AUTHORIZE PUSH REQUEST                    */
/* ========================================= */

export function authorizePushRequest(request: Request): boolean {
  const expectedSecret = process.env.PUSH_SUBSCRIPTION_SECRET?.trim();

  if (!expectedSecret) {
    return false;
  }

  const authorization = request.headers.get("authorization");

  if (!authorization || !authorization.startsWith("Bearer ")) {
    return false;
  }

  const providedSecret = authorization.slice(7).trim();

  if (!providedSecret) {
    return false;
  }

  const expectedBuffer = Buffer.from(expectedSecret, "utf8");

  const providedBuffer = Buffer.from(providedSecret, "utf8");

  if (expectedBuffer.length !== providedBuffer.length) {
    return false;
  }

  return timingSafeEqual(expectedBuffer, providedBuffer);
}
