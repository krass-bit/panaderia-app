import { Product, AppConfig } from "./types";

export const DEFAULT_CONFIG: AppConfig = {
  bakeryName: "Panadería La Estrella",
  whatsappToken: "",
  whatsappPhoneId: "",
  password: "123",
};

export const DEFAULT_PRODUCTS: Product[] = [
  { id: "p1", name: "Medialunas Manteca", price: 600, unit: "u", category: "factureria" },
  { id: "p2", name: "Medialunas Grasa", price: 500, unit: "u", category: "factureria" },
  { id: "p3", name: "Facturas Surtidas", price: 600, unit: "u", category: "factureria" },
  { id: "p4", name: "Pan Francés", price: 2200, unit: "kg", category: "panaderia" },
  { id: "p5", name: "Criollos", price: 3500, unit: "kg", category: "panaderia" },
  { id: "p6", name: "Tortitas Negras", price: 600, unit: "u", category: "factureria" },
  { id: "p7", name: "Pan de Miga", price: 4500, unit: "kg", category: "panaderia" },
  { id: "p8", name: "Chipá", price: 8000, unit: "kg", category: "pasteleria" },
];

export const MOCK_CLIENTS = [
  { id: "c1", name: "Juan Pérez", phone: "5491112345678" },
  { id: "c2", name: "Café Martínez", phone: "5491187654321" },
];
