export const SUPER_ADMIN_UID =
  process.env.SUPER_ADMIN_UID ?? "6e059643-f41f-434e-a5ad-3174e9fdc00b";

export const SUPER_ADMIN_EMAIL =
  process.env.SUPER_ADMIN_EMAIL ?? "tonssproduction@gmail.com";

export function isSuperAdmin(
  user: { id?: string | null; email?: string | null } | null | undefined
): boolean {
  if (!user?.id || !user?.email) return false;
  return (
    user.id === SUPER_ADMIN_UID &&
    user.email.toLowerCase() === SUPER_ADMIN_EMAIL.toLowerCase()
  );
}
