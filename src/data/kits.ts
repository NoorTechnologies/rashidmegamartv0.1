export interface GroceryKit {
  id: string;
  name: string;
  subtitle: string;
  category: string;
  image: string;
  price: number;
  oldPrice?: number;
  discount?: string;
  items: string[];
  itemDetails?: Array<{ name: string; quantity: string | null; unitPrice: number | null }>;
  description: string;
  isFeatured?: boolean;
  isAvailable: boolean;
}
