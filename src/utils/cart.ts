import { CartItem } from '../types';

export const getCartLineId = (
  productId: number,
  format?: string,
  frequency?: CartItem['frequency']
) => `${productId}::${format ?? ''}::${frequency ?? 'one_time'}`;

export const getCartLineTotal = (item: CartItem) =>
  (item.unitPrice ?? item.product.price) * item.quantity;

export const getCartSubtotal = (cart: CartItem[]) =>
  cart.reduce((sum, item) => sum + getCartLineTotal(item), 0);

export const getCartCount = (cart: CartItem[]) =>
  cart.reduce((sum, item) => sum + item.quantity, 0);
