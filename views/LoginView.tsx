import React, { useState } from "react";
import { StorageService } from "../services/storageService";
import { BigButton } from "../components/BigButton";
import { Lock, Star } from "lucide-react";

interface Props {
  onLogin: () => void;
}

export const LoginView: React.FC<Props> = ({ onLogin }) => {
  const [input, setInput] = useState("");
  const [error, setError] = useState(false);
  const config = StorageService.getConfig();

  const handleLogin = () => {
    if (input === config.password) {
      onLogin();
    } else {
      setError(true);
      setTimeout(() => setError(false), 2000);
    }
  };

  return (
    <div className="flex flex-col items-center justify-center h-full p-8 bg-orange-50">
      <div className="mb-8 p-6 bg-orange-100 rounded-full border-4 border-orange-200">
        <Star size={80} className="text-red-600 fill-red-600" />
      </div>
      <h1 className="text-3xl font-bold text-orange-900 mb-8 text-center">{config.bakeryName}</h1>
      
      <input
        type="password"
        value={input}
        onChange={(e) => setInput(e.target.value)}
        placeholder="Contraseña"
        className="w-full h-16 text-center text-2xl border-2 border-orange-300 rounded-xl mb-6 focus:border-orange-500 outline-none"
        pattern="[0-9]*"
        inputMode="numeric"
      />
      
      {error && <p className="text-red-500 font-bold mb-4 text-xl">¡Contraseña incorrecta!</p>}

      <BigButton 
        text="ENTRAR" 
        onClick={handleLogin} 
        icon={<Lock size={28} />}
        color="primary"
      />
    </div>
  );
};
