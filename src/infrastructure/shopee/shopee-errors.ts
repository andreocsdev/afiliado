export class ShopeeApiError extends Error {
  constructor(
    message: string,
    readonly status: number,
    readonly code: string,
    readonly details?: unknown,
  ) {
    super(message);
    this.name = "ShopeeApiError";
  }
}

export function statusFromGraphQlErrors(errors: unknown): number {
  const text = JSON.stringify(errors || []);
  if (/Invalid Credential|Invalid Signature/i.test(text)) return 401;
  if (/No API Access|Forbidden|Unauthorized/i.test(text)) return 403;
  if (/Rate Limit|10030/i.test(text)) return 429;
  if (/Cannot query field|Unknown argument|Parse Error|Params Error/i.test(text)) return 400;
  return 502;
}
