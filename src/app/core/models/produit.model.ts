/** Miroir de l'entité Product exposée par product-service (GET /api/products). */
export interface Product {
  id: number;
  name: string;
  description: string | null;
  price: number;
  stock: number;
}

/** Corps envoyé en POST / PUT /api/products. */
export interface ProductRequest {
  name: string;
  description: string | null;
  price: number;
  stock: number;
}

/** Erreur normalisée affichée par l'interface. */
export interface ApiError {
  status: number;
  message: string;
  timestamp: string;
  details: Record<string, string> | null;
}
