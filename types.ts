export interface Product {
  id: string;
  name: string;
  price: number;
  unit: "u" | "kg" | "doc";
  category: "factureria" | "panaderia" | "pasteleria";
}

export interface Client {
  id: string;
  name: string;
  phone: string;
}

export interface OrderItem {
  productId: string;
  productName: string;
  quantity: number;
  subtotal: number;
}

export interface DailyOrder {
  id: string;
  clientId: string;
  clientName: string;
  items: OrderItem[];
  total: number;
  rawText: string;
  timestamp: number;
  status: "draft" | "confirmed";
}

export interface AppConfig {
  bakeryName: string;
  whatsappToken: string;
  whatsappPhoneId: string;
  password: string;
}
