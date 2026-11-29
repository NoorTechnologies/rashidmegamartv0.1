export interface Product {
  id: string;
  name: string;
  brand: string;
  category: string;
  categoryId: string;
  packSize: string;
  price: number;
  oldPrice?: number;
  image: string;
  description: string;
  isFeatured?: boolean;
  isBestSeller?: boolean;
  isAvailable: boolean;
  stock?: number;
}
