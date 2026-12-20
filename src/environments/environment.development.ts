export const environment = {
  production: false,
  // En dev, ng serve redirige chaque chemin vers le bon microservice (proxy.conf.json) :
  //   /api/products -> product-service (8081)
  //   /api/orders   -> order-service   (8082)
  apiUrl: '/api',
};
