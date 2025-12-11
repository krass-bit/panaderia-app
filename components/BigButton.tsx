import React from "react";

interface Props {
  onClick: () => void;
  text: string;
  icon?: React.ReactNode;
  color?: "primary" | "secondary" | "success" | "danger" | "neutral";
  disabled?: boolean;
  className?: string;
}

export const BigButton: React.FC<Props> = ({ onClick, text, icon, color = "primary", disabled = false, className = "" }) => {
  const baseStyles = "w-full h-16 rounded-2xl flex items-center justify-center gap-3 text-xl font-bold shadow-md transition-transform active:scale-95 touch-manipulation mb-4";
  
  const colors = {
    primary: "bg-orange-500 text-white hover:bg-orange-600",
    secondary: "bg-amber-200 text-amber-900 hover:bg-amber-300",
    success: "bg-green-600 text-white hover:bg-green-700",
    danger: "bg-red-100 text-red-600 hover:bg-red-200",
    neutral: "bg-gray-100 text-gray-600 hover:bg-gray-200"
  };

  return (
    <button 
      onClick={onClick}
      disabled={disabled}
      className={`${baseStyles} ${colors[color]} ${disabled ? "opacity-50 grayscale" : ""} ${className}`}
    >
      {icon}
      <span>{text}</span>
    </button>
  );
};
