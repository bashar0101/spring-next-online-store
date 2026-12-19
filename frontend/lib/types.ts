// Same shapes as the DTO records in the backend

export type Page<T> = {
  content: T[];
  page: number;
  size: number;
  totalElements: number;
  totalPages: number;
};

export type ProductImage = { id: number; url: string };

export type Audience = "WOMEN" | "MEN" | "UNISEX";
export type Concentration = "EXTRAIT" | "EAU_DE_PARFUM" | "EAU_DE_TOILETTE" | "EAU_DE_COLOGNE";

// null: products that were created before the shop had perfume fields
export type Perfume = {
  name: string;
  brand: string | null;
  audience: Audience | null;
  concentration: Concentration | null;
  sizeMl: number | null;
  topNotes: string | null;
  heartNotes: string | null;
  baseNotes: string | null;
};

export type ProductSize = { id: number; sizeMl: number; price: number; inStock: boolean };

export type Product = Perfume & {
  id: number;
  description: string | null;
  price: number;
  inStock: boolean;
  images: ProductImage[];
};

export type AdminProduct = Perfume & {
  id: number;
  description: string | null;
  price: number;
  stock: number;
  active: boolean;
  version: number;
  images: ProductImage[];
};

export type User = {
  id: number;
  email: string;
  fullName: string;
  phone: string | null;
  role: "ADMIN" | "CUSTOMER";
};

export type CartItem = {
  productId: number;
  name: string;
  brand: string | null;
  sizeMl: number | null;
  price: number;
  imageUrl: string | null;
  quantity: number;
  stock: number;
  available: boolean;
};

export type Cart = { items: CartItem[]; itemsTotal: number };

export type ShippingRate = { id: number; country: string; city: string | null; price: number };

export type OrderStatus = "PENDING" | "CONFIRMED" | "SHIPPED" | "DELIVERED" | "CANCELLED";

export type Order = {
  id: number;
  status: OrderStatus;
  itemsTotal: number;
  shippingCost: number;
  total: number;
  recipientName: string;
  phone: string;
  country: string;
  city: string;
  addressLine: string;
  createdAt: string;
  items: { productId: number; productName: string; unitPrice: number; quantity: number }[];
};

export type AdminOrder = { order: Order; customerEmail: string; nextStatuses: OrderStatus[] };

export type Customer = {
  id: number;
  fullName: string;
  email: string;
  phone: string | null;
  emailVerified: boolean;
  createdAt: string;
  orders: number;
  totalSpent: number;
  lastOrderAt: string | null;
};

export type Period = "TODAY" | "WEEK" | "MONTH";
export type Totals = { sales: number; orders: number; averageOrder: number };
export type SalesPoint = { start: string; sales: number | null; previousSales: number };

export type Dashboard = {
  current: Totals;
  previous: Totals;
  points: SalesPoint[];
  topProducts: { id: number; name: string; sizeMl: number | null; imageUrl: string | null; quantity: number; sales: number }[];
  runningOut: { id: number; name: string; stock: number; daysLeft: number } | null;
  ordersToConfirm: number;
  ordersToShip: number;
  lowStock: number;
  outOfStock: number;
};
