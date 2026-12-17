export const UserRole = {
  ADMIN: 'Admin',
  OWNER: 'Owner',
  CUSTOMER: 'Customer',
} as const;

export type UserRole = (typeof UserRole)[keyof typeof UserRole];

export const USER_ROLE_LABELS: Record<UserRole, string> = {
  [UserRole.ADMIN]: 'مدير النظام',
  [UserRole.OWNER]: 'مالكة المتجر',
  [UserRole.CUSTOMER]: 'عميلة',
};
