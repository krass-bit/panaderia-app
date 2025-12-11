import React, { useState } from "react";
import { LoginView } from "./views/LoginView";
import { DashboardView } from "./views/DashboardView";
import { OrderProcessingView } from "./views/OrderProcessingView";
import { ProductionView } from "./views/ProductionView";
import { SettingsView } from "./views/SettingsView";
import { Client } from "./types";

type View = "login" | "dashboard" | "order" | "production" | "settings";

const App: React.FC = () => {
  const [currentView, setCurrentView] = useState<View>("login");
  const [selectedClient, setSelectedClient] = useState<Client | null>(null);

  const handleLogin = () => setCurrentView("dashboard");
  
  const handleSelectClient = (client: Client) => {
    setSelectedClient(client);
    setCurrentView("order");
  };

  const handleOrderSaved = () => {
    setSelectedClient(null);
    setCurrentView("dashboard");
  };

  return (
    <div className="h-full w-full">
      {currentView === "login" && <LoginView onLogin={handleLogin} />}
      
      {currentView === "dashboard" && (
        <DashboardView 
          onSelectClient={handleSelectClient}
          onGenerate={() => setCurrentView("production")}
          onLogout={() => setCurrentView("login")}
          onSettings={() => setCurrentView("settings")}
        />
      )}

      {currentView === "order" && selectedClient && (
        <OrderProcessingView 
          client={selectedClient} 
          onBack={() => setCurrentView("dashboard")}
          onSave={handleOrderSaved}
        />
      )}

      {currentView === "production" && (
        <ProductionView onBack={() => setCurrentView("dashboard")} />
      )}

      {currentView === "settings" && (
        <SettingsView onBack={() => setCurrentView("dashboard")} />
      )}
    </div>
  );
};

export default App;
