import "server-only";

/** CSRF boundary only. This does not authenticate callers or authorize a company. */
export function rejectCrossOrigin(request: Request): Response | null {
  const reject = () =>
    Response.json(
      { error: "Origen no permitido." },
      { status: 403, headers: { "Cache-Control": "no-store" } },
    );
  if (request.headers.get("sec-fetch-site") === "cross-site") return reject();
  const origin = request.headers.get("origin");
  // Non-browser clients may omit Origin. Authorization must be checked separately.
  if (origin === null) return null;
  try {
    const configured =
      process.env.PUBLIC_SITE_URL || process.env.RENDER_EXTERNAL_URL;
    const expected = new URL(configured || request.url);
    const supplied = new URL(origin);
    const loopback = new Set(["localhost", "127.0.0.1", "[::1]"]);
    const localAlias =
      !configured &&
      loopback.has(expected.hostname) &&
      loopback.has(supplied.hostname) &&
      expected.protocol === supplied.protocol &&
      expected.port === supplied.port;
    if (
      !["http:", "https:"].includes(expected.protocol) ||
      expected.username ||
      expected.password ||
      supplied.origin !== origin ||
      (supplied.origin !== expected.origin && !localAlias)
    )
      return reject();
    return null;
  } catch {
    return reject();
  }
}
