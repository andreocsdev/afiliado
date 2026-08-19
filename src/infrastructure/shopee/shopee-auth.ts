import crypto from "node:crypto";

export function createShopeeAuthorization(appId: string, secret: string, payload: string, now = Date.now()): string {
  const timestamp = Math.floor(now / 1000).toString();
  const signature = crypto
    .createHash("sha256")
    .update(`${appId}${timestamp}${payload}${secret}`, "utf8")
    .digest("hex");

  return `SHA256 Credential=${appId}, Timestamp=${timestamp}, Signature=${signature}`;
}
