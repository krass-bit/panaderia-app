import React, { useState, useEffect } from "react";
import { StorageService } from "../services/storageService";
import { Client, Product, AppConfig } from "../types";
import { BigButton } from "../components/BigButton";
import { ArrowLeft, Trash } from "lucide-react";

interface Props {
  onBack: () => void;
}

export const SettingsView: React.FC<Props> = ({ onBack }) => {
  const [tab, setTab] = useState<"clients" | "products" | "config">("clients");
  const [clients, setClients] = useState<Client[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [config, setConfig] = useState<AppConfig>(StorageService.getConfig());

  const [newClientName, setNewClientName] = useState("");
  const [newClientPhone, setNewClientPhone] = useState("");

  useEffect(() => {
    setClients(StorageService.getClients());
    setProducts(StorageService.getProducts());
    setConfig(StorageService.getConfig());
  }, []);

  const handleAddClient = () => {
    if (!newClientName || !newClientPhone) return;
    const newClient: Client = {
      id: Date.now().toString(),
      name: newClientName,
      phone: newClientPhone
    };
    StorageService.saveClient(newClient);
    setClients(StorageService.getClients());
    setNewClientName("");
    setNewClientPhone("");
  };

  const handleDeleteClient = (id: string) => {
    if(confirm("¿Borrar cliente?")) {
        StorageService.deleteClient(id);
        setClients(StorageService.getClients());
    }
  };
  
  const handleSaveConfig = () => {
    StorageService.saveConfig(config);
    alert("Guardado");
  };

  return (
    <div className="flex flex-col h-full bg-gray-50">
       <div className="p-4 bg-white shadow-sm flex items-center gap-4">
         <button onClick={onBack}><ArrowLeft /></button>
         <h2 className="font-bold text-xl">Configuración</h2>
       </div>

       <div className="flex p-2 gap-2 bg-white">
          <button onClick={() => setTab("clients")} className={`flex-1 p-2 rounded-lg font-bold ${tab === "clients" ? "bg-orange-100 text-orange-900" : "bg-gray-100"}`}>Clientes</button>
          <button onClick={() => setTab("config")} className={`flex-1 p-2 rounded-lg font-bold ${tab === "config" ? "bg-orange-100 text-orange-900" : "bg-gray-100"}`}>Sistema</button>
       </div>

       <div className="flex-1 overflow-y-auto p-4">
          {tab === "clients" && (
            <div>
               <div className="bg-white p-4 rounded-xl shadow-sm mb-6">
                 <h3 className="font-bold mb-2">Nuevo Cliente</h3>
                 <input 
                    placeholder="Nombre (ej: Juan Pérez)" 
                    className="w-full border p-3 rounded-lg mb-2"
                    value={newClientName}
                    onChange={e => setNewClientName(e.target.value)}
                 />
                 <input 
                    placeholder="WhatsApp (549...)" 
                    className="w-full border p-3 rounded-lg mb-2"
                    value={newClientPhone}
                    onChange={e => setNewClientPhone(e.target.value)}
                    type="tel"
                 />
                 <BigButton text="AGREGAR" onClick={handleAddClient} color="success" className="h-12 text-lg mb-0" />
               </div>

               <h3 className="font-bold mb-2 text-gray-500">Lista Actual</h3>
               {clients.map(c => (
                 <div key={c.id} className="bg-white p-3 rounded-lg shadow-sm mb-2 flex justify-between items-center">
                    <div>
                        <div className="font-bold">{c.name}</div>
                        <div className="text-sm text-gray-500">{c.phone}</div>
                    </div>
                    <button onClick={() => handleDeleteClient(c.id)} className="text-red-500 p-2"><Trash /></button>
                 </div>
               ))}
            </div>
          )}

          {tab === "config" && (
              <div className="bg-white p-4 rounded-xl shadow-sm">
                  <label className="block font-bold mb-1">Nombre Panadería</label>
                  <input 
                    className="w-full border p-2 rounded mb-4" 
                    value={config.bakeryName}
                    onChange={e => setConfig({...config, bakeryName: e.target.value})}
                  />
                  <BigButton text="GUARDAR CAMBIOS" onClick={handleSaveConfig} />
                  <div className="mt-8 pt-8 border-t">
                     <button className="text-red-500 text-sm w-full text-center" onClick={() => StorageService.clearOrders()}>Borrar todos los pedidos (Reset diario)</button>
                  </div>
              </div>
          )}
       </div>
    </div>
  );
};
