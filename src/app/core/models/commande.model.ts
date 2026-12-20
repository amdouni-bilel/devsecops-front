/** Statuts possibles d'une commande (OrderStatus côté order-service). */
export type OrderStatus = 'PENDING' | 'CONFIRMED' | 'REJECTED';

/** Miroir de l'entité Order exposée par order-service (GET /api/orders). */
export interface Order {
  id: number;
  productId: number;
  quantity: number;
  customerName: string;
  status: OrderStatus;
  createdAt: string;
}

/** Corps envoyé en POST /api/orders (CreateOrderRequest). */
export interface CreateOrderRequest {
  productId: number;
  quantity: number;
  customerName: string;
}
