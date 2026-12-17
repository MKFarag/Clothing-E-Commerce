import { ROUTES, UserRole } from '../../constants';

export function getDefaultRouteForRole(role: UserRole): string {
  if (role === UserRole.ADMIN || role === UserRole.OWNER) {
    return ROUTES.DASHBOARD;
  }
  return ROUTES.HOME;
}

export function resolvePostAuthDestination(
  role: UserRole,
  rawReturnUrl: string | null
): string {
  if (rawReturnUrl && rawReturnUrl.startsWith('/') && !rawReturnUrl.startsWith('//')) {
    const isDashboardPath = rawReturnUrl.startsWith(ROUTES.DASHBOARD);
    const isAccountPath = rawReturnUrl.startsWith(ROUTES.ACCOUNT);

    if (role === UserRole.CUSTOMER && isDashboardPath) {
      return ROUTES.HOME;
    }
    if ((role === UserRole.OWNER || role === UserRole.ADMIN) && isAccountPath) {
      return ROUTES.DASHBOARD;
    }
    return rawReturnUrl;
  }

  return getDefaultRouteForRole(role);
}
