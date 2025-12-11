import React, { useEffect, useState } from "react";
import { Client, AppConfig } from "../types";
import { StorageService } from "../services/storageService";
import { sendWhatsAppReminder } from "../services/whatsappService";
import { BigButton } from "../components/BigButton";
import { MessageCircle, ShoppingBag, LogOut, Settings, Send, X } from "lucide-react";

interface Props {
  onSelectClient: (client: Client) => void;
  onGenerate: () => void;
  onLogout: () => void;
  onSettings: () => void;
}

export const DashboardView: React.FC<Props> = ({ onSelectClient, onGenerate, onLogout, onSettings }) => {
  const [clients, setClients] = useState<Client[]>([]);
  const [config, setConfig] = useState<AppConfig>(StorageService.getConfig());
  const [bulkMode, setBulkMode] = useState(false);
  const [bulkIndex, setBulkIndex] = useState(0);

  useEffect(() => {
    setClients(StorageService.getClients());
    setConfig(StorageService.getConfig());
  }, []);

  const handleSendReminder = async (client: Client) => {
    await sendWhatsAppReminder(client.phone, client.name, config);
  };

  const startBulkReminders = () => {
    if (clients.length === 0) return;
    setBulkMode(true);
    setBulkIndex(0);
  };

  const processNextBulk = async () => {
    if (bulkIndex >= clients.length) {
        setBulkMode(false);
        return;
    }
    const client = clients[bulkIndex];
    await handleSendReminder(client);
    setBulkIndex(prev => prev + 1);
  };

  return (
    <div className="flex flex-col h-full bg-gray-50 relative">
      <header className="bg-orange-500 text-white p-4 flex justify-between items-center shadow-md z-10">
        <h2 className="text-xl font-bold truncate">Clientes ({clients.length})</h2>
        <div className="flex gap-2">
            <button onClick={onSettings} className="p-2 bg-orange-600 rounded-lg"><Settings /></button>
            <button onClick={onLogout} className="p-2 bg-orange-600 rounded-lg"><LogOut /></button>
        </div>
      </header>

      <main className="flex-1 overflow-y-auto p-4 pb-32">
        {clients.length === 0 ? (
           <div className="text-center mt-20 text-gray-400">
             <p className="text-xl mb-4">No hay clientes.</p>
             <p>Agregá uno en Configuración.</p>
           </div>
        ) : (
          clients.map(client => (
            <div key={client.id} className="bg-white p-4 rounded-xl shadow-sm mb-4 border-l-8 border-orange-400">
              <div className="flex justify-between items-start mb-3">
                <div>
                  <h3 className="text-2xl font-bold text-gray-800">{client.name}</h3>
                  <p className="text-gray-500">{client.phone}</p>
                </div>
              </div>
              
              <div className="grid grid-cols-2 gap-3">
                <button 
                  onClick={() => handleSendReminder(client)}
                  className="bg-green-100 text-green-800 py-3 px-2 rounded-lg font-bold flex flex-col items-center justify-center active:bg-green-200"
                >
                  <MessageCircle className="mb-1" />
                  Recordar
                </button>
                
                <button 
                  onClick={() => onSelectClient(client)}
                  className="bg-orange-100 text-orange-900 py-3 px-2 rounded-lg font-bold flex flex-col items-center justify-center active:bg-orange-200"
                >
                  <ShoppingBag className="mb-1" />
                  Cargar Pedido
                </button>
              </div>
            </div>
          ))
        )}
      </main>

      {bulkMode && bulkIndex < clients.length && (
          <div className="absolute inset-0 bg-black/80 z-50 flex flex-col items-center justify-center p-6">
              <div className="bg-white p-6 rounded-2xl w-full text-center">
                  <h3 className="text-xl font-bold mb-4">Enviando Recordatorios</h3>
                  <div className="mb-4">
                      <p className="text-gray-500">Cliente {bulkIndex + 1} de {clients.length}</p>
                      <p className="text-3xl font-bold text-orange-600">{clients[bulkIndex].name}</p>
                  </div>
                  
                  <BigButton 
                    text="ENVIAR MENSAJE" 
                    onClick={processNextBulk} 
                    color="success" 
                    icon={<Send />}
                    className="mb-4"
                  />
                  
                  <button onClick={() => setBulkMode(false)} className="text-gray-500 font-bold flex items-center justify-center w-full gap-2">
                      <X /> Cancelar envío masivo
                  </button>
              </div>
          </div>
      )}

      <div className="absolute bottom-0 w-full max-w-md p-4 bg-white border-t border-gray-200 flex flex-col gap-2">
        <BigButton 
          text="RECORDAR A TODOS" 
          onClick={startBulkReminders}
          color="secondary"
          className="h-14 text-lg mb-0"
          icon={<MessageCircle />}
        />
        <BigButton 
          text="GENERAR TODO PARA MAÑANA" 
          onClick={onGenerate}
          color="primary"
          className="h-14 text-lg mb-0"
        />
      </div>
    </div>
  );
};
