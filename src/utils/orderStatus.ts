import type { BadgeVariant } from '../components/ui';
import { OrderStatus } from '../constants';

export function getOrderStatusBadgeVariant(status: OrderStatus): BadgeVariant {
  switch (status) {
    case OrderStatus.DELIVERED:
      return 'ink';
    case OrderStatus.PENDING:
    case OrderStatus.CONFIRMED:
      return 'blush';
    case OrderStatus.CANCELLED:
      return 'outline';
    case OrderStatus.PREPARING:
    case OrderStatus.SHIPPED:
    default:
      return 'default';
  }
}
