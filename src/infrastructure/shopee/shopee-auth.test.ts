import crypto from "node:crypto";
import { describe, expect, it } from "vitest";
import { createShopeeAuthorization } from "./shopee-auth";

describe("createShopeeAuthorization", () => {
  it("builds the exact Shopee SHA256 authorization header", () => {
    const payload = JSON.stringify({ query: "query { productOfferV2 { nodes { itemId } } }" });
    const timestampMs = 1_704_067_200_000;
    const expectedSignature = crypto
      .createHash("sha256")
      .update(`1234561704067200${payload}secret-key`, "utf8")
      .digest("hex");

    expect(createShopeeAuthorization("123456", "secret-key", payload, timestampMs)).toBe(
      `SHA256 Credential=123456, Timestamp=1704067200, Signature=${expectedSignature}`,
    );
    expect(expectedSignature).toMatch(/^[a-f0-9]{64}$/);
  });
});
