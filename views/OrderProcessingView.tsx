import React, { useState, useEffect } from "react";
import { Client, Product, OrderItem, DailyOrder } from "../types";
import { StorageService } from "../services/storageService";
import { parseOrderWithGemini } from "../services/geminiService";
import { BigButton } from "../components/BigButton";
import { ArrowLeft, Save, Sparkles, PlusCircle, MinusCircle } from "lucide-react";

interface Props {
  client: Client;
  onBack: () => void;
  onSave: () => void;
}

export const OrderProcessingView: React.FC<Props> = ({ client, onBack, onSave }) => {
  const [step, setStep] = useState<"input" | "review">("input");
  const [text, setText] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [items, setItems] = useState<OrderItem[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setProducts(StorageService.getProducts());
  }, []);

  const handleProcess = async () => {
    if (!text.trim()) return;
    setIsLoading(true);
    setError(null);
    try {
      const rawItems = await parseOrderWithGemini(text, products);
      const processedItems: OrderItem[] = rawItems.map(raw => {
        const prod = products.find(p => p.id === raw.productId);
        if (!prod) return null;
        return {
          productId: prod.id,
          productName: prod.name,
          quantity: raw.quantity,
          subtotal: raw.quantity * prod.price
        };
      }).filter((i): i is OrderItem => i !== null);

      setItems(processedItems);
      setStep("review");
    } catch (e: any) {
      setError(e.message || "Error al procesar");
    } finally {
      setIsLoading(false);
    }
  };

  const updateQuantity = (index: number, delta: number) => {
    const newItems = [...items];
    const item = newItems[index];
    const product = products.find(p => p.id === item.productId);
    const step = product?.unit === "kg" ? 0.5 : 1;
    item.quantity = Math.max(0, item.quantity + (delta * step));
    item.subtotal = item.quantity * (product?.price || 0);
    if (item.quantity === 0) {
      newItems.splice(index, 1);
    }
    setItems(newItems);
  };

  const handleSave = () => {
    const total = items.reduce((acc, curr) => acc + curr.subtotal, 0);
    const order: DailyOrder = {
      id: Date.now().toString(),
      clientId: client.id,
      clientName: client.name,
      items: items,
      total: total,
      rawText: text,
      timestamp: Date.now(),
      status: "confirmed"
    };
    StorageService.saveOrder(order);
    onSave();
  };

  if (step === "input") {
    return (
      <div className="flex flex-col h-full bg-white">
        <div className="p-4 border-b flex items-center gap-4 bg-gray-50">
          <button onClick={onBack}><ArrowLeft size={32} /></button>
          <h2 className="text-xl font-bold">Pedido de {client.name}</h2>
        </div>
        
        <div className="p-4 flex-1 flex flex-col">
          <label className="text-lg font-bold mb-2 block">Pega el WhatsApp aquí:</label>
          <textarea
            className="w-full flex-1 border-2 border-gray-300 rounded-xl p-4 text-lg mb-4 focus:border-orange-500 outline-none resize-none"
            placeholder="Ej: Hola! Para mañana quiero 2 docenas de facturas y 1 kilo de pan."
            value={text}
            onChange={(e) => setText(e.target.value)}
          />
          {error && <div className="bg-red-100 text-red-700 p-4 rounded-lg mb-4 font-bold">{error}</div>}
          <BigButton 
            text={isLoading ? "PENSANDO..." : "PROCESAR TEXTO"} 
            onClick={handleProcess} 
            color="primary" 
            icon={<Sparkles />}
            disabled={isLoading || !text}
          />
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full bg-gray-50">
       <div className="p-4 border-b flex items-center gap-4 bg-white shadow-sm">
          <button onClick={() => setStep("input")}><ArrowLeft size={32} /></button>
          <h2 className="text-xl font-bold">Revisar Pedido</h2>
        </div>

        <div className="flex-1 overflow-y-auto p-4">
          {items.length === 0 ? (
            <div className="text-center p-8 text-gray-500">No se entendieron productos. Vuelve atrás e intenta escribir más claro.</div>
          ) : (
            items.map((item, idx) => (
              <div key={idx} className="bg-white p-4 rounded-xl shadow-sm mb-4 flex justify-between items-center">
                <div className="flex-1">
                  <h3 className="text-xl font-bold text-gray-900">{item.productName}</h3>
                  <p className="text-gray-500 font-bold text-lg">
                    ${item.subtotal.toLocaleString("es-AR")}
                  </p>
                </div>
                
                <div className="flex items-center gap-4 bg-gray-100 rounded-lg p-2">
                  <button onClick={() => updateQuantity(idx, -1)} className="text-red-500 p-2"><MinusCircle size={32} /></button>
                  <span className="text-2xl font-bold w-16 text-center">
                    {item.quantity}
                    <span className="text-sm text-gray-400 block font-normal">
                       {products.find(p => p.id === item.productId)?.unit}
                    </span>
                  </span>
                  <button onClick={() => updateQuantity(idx, 1)} className="text-green-600 p-2"><PlusCircle size={32} /></button>
                </div>
              </div>
            ))
          )}
          
          <div className="mt-8 p-4 bg-orange-100 rounded-xl">
             <div className="flex justify-between text-2xl font-bold text-orange-900">
               <span>TOTAL:</span>
               <span>${items.reduce((a, b) => a + b.subtotal, 0).toLocaleString("es-AR")}</span>
             </div>
          </div>
        </div>

        <div className="p-4 bg-white border-t">
          <BigButton 
            text="GUARDAR PEDIDO" 
            onClick={handleSave} 
            color="success" 
            icon={<Save />}
          />
        </div>
    </div>
  );
};
