import { Client, Product, DailyOrder, AppConfig } from "../types";
import { DEFAULT_CONFIG, DEFAULT_PRODUCTS, MOCK_CLIENTS } from "../constants";

const KEYS = {
  CONFIG: "panaderia_config",
  CLIENTS: "panaderia_clients",
  PRODUCTS: "panaderia_products",
  ORDERS: "panaderia_orders_v1",
};

export const StorageService = {
  getConfig: (): AppConfig => {
    const stored = localStorage.getItem(KEYS.CONFIG);
    return stored ? JSON.parse(stored) : DEFAULT_CONFIG;
  },

  saveConfig: (config: AppConfig) => {
    localStorage.setItem(KEYS.CONFIG, JSON.stringify(config));
  },

  getClients: (): Client[] => {
    const stored = localStorage.getItem(KEYS.CLIENTS);
    return stored ? JSON.parse(stored) : MOCK_CLIENTS;
  },

  saveClient: (client: Client) => {
    const clients = StorageService.getClients();
    const existingIndex = clients.findIndex(c => c.id === client.id);
    if (existingIndex >= 0) {
      clients[existingIndex] = client;
    } else {
      clients.push(client);
    }
    localStorage.setItem(KEYS.CLIENTS, JSON.stringify(clients));
  },

  deleteClient: (id: string) => {
    const clients = StorageService.getClients().filter(c => c.id !== id);
    localStorage.setItem(KEYS.CLIENTS, JSON.stringify(clients));
  },

  getProducts: (): Product[] => {
    const stored = localStorage.getItem(KEYS.PRODUCTS);
    return stored ? JSON.parse(stored) : DEFAULT_PRODUCTS;
  },

  saveProducts: (products: Product[]) => {
    localStorage.setItem(KEYS.PRODUCTS, JSON.stringify(products));
  },

  getOrders: (): DailyOrder[] => {
    const stored = localStorage.getItem(KEYS.ORDERS);
    return stored ? JSON.parse(stored) : [];
  },

  saveOrder: (order: DailyOrder) => {
    const orders = StorageService.getOrders();
    const idx = orders.findIndex(o => o.id === order.id);
    if (idx >= 0) {
      orders[idx] = order;
    } else {
      orders.push(order);
    }
    localStorage.setItem(KEYS.ORDERS, JSON.stringify(orders));
  },

  clearOrders: () => {
    localStorage.setItem(KEYS.ORDERS, JSON.stringify([]));
  }
};
