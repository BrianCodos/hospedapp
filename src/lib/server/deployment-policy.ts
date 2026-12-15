export function permitsTestAdmin(
  env: Record<string, string | undefined> = process.env,
) {
  return (
    env.APP_ENV === "staging" && env.ALLOW_UNAUTHENTICATED_ADMIN === "true"
  );
}
export function requiresAdminBlock(
  env: Record<string, string | undefined> = process.env,
) {
  const deployed =
    env.NODE_ENV === "production" ||
    env.RENDER === "true" ||
    env.APP_ENV === "production" ||
    env.APP_ENV === "staging";
  return deployed && !permitsTestAdmin(env);
}
