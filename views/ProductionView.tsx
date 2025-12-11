import React, { useEffect, useState } from "react";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import { StorageService } from "../services/storageService";
import { DailyOrder } from "../types";
import { BigButton } from "../components/BigButton";
import { ArrowLeft, FileText, Printer, CheckCircle } from "lucide-react";

interface Props {
  onBack: () => void;
}

export const ProductionView: React.FC<Props> = ({ onBack }) => {
  const [orders, setOrders] = useState<DailyOrder[]>([]);
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    setOrders(StorageService.getOrders());
  }, []);

  const generateBakerPDF = () => {
    const doc = new jsPDF();
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    const dateStr = tomorrow.toLocaleDateString("es-AR", { weekday: "long", year: "numeric", month: "long", day: "numeric" });
    
    doc.setFontSize(20);
    doc.text(`PLANILLA DE PRODUCCIÓN`, 105, 15, { align: "center" });
    doc.setFontSize(14);
    doc.text(`Para entregar el: ${dateStr.toUpperCase()}`, 105, 23, { align: "center" });
    
    doc.setFontSize(12);
    doc.setTextColor(200, 100, 0);
    doc.text("1. TOTALES A PRODUCIR (Resumen)", 14, 35);
    doc.setTextColor(0, 0, 0);

    const totals: Record<string, { name: string, qty: number, unit: string }> = {};
    const products = StorageService.getProducts();

    orders.forEach(order => {
      order.items.forEach(item => {
        if (!totals[item.productId]) {
          const prod = products.find(p => p.id === item.productId);
          totals[item.productId] = { 
            name: item.productName, 
            qty: 0, 
            unit: prod?.unit || "u" 
          };
        }
        totals[item.productId].qty += item.quantity;
      });
    });

    const totalsData = Object.values(totals).map(t => [
      t.name,
      `${t.qty} ${t.unit}`
    ]);

    autoTable(doc, {
      startY: 40,
      head: [["PRODUCTO", "CANTIDAD TOTAL"]],
      body: totalsData,
      theme: "grid",
      headStyles: { fillColor: [50, 50, 50] },
    });

    const finalY = (doc as any).lastAutoTable.finalY + 15;

    doc.setFontSize(12);
    doc.setTextColor(200, 100, 0);
    doc.text("2. DETALLE DE REPARTO POR CLIENTE", 14, finalY);
    doc.setTextColor(0, 0, 0);

    const clientRows: any[] = [];
    orders.forEach(order => {
        clientRows.push([{ content: order.clientName.toUpperCase(), colSpan: 2, styles: { fillColor: [255, 240, 200], fontStyle: "bold" } }]);
        order.items.forEach(item => {
            const prod = products.find(p => p.id === item.productId);
            clientRows.push([
                item.productName,
                `${item.quantity} ${prod?.unit || "u"}`
            ]);
        });
    });

    autoTable(doc, {
      startY: finalY + 5,
      head: [["CLIENTE / PRODUCTO", "CANTIDAD"]],
      body: clientRows,
      theme: "grid",
      headStyles: { fillColor: [234, 88, 12] },
    });

    doc.save(`Produccion_${tomorrow.toLocaleDateString("es-AR").replace(/\//g, "-")}.pdf`);
  };

  const generateFacturaScriptsTXT = () => {
    let content = "";
    orders.forEach(order => {
      const itemsStr = order.items.map(i => `${i.quantity} ${i.productName}`).join(" - ");
      const line = `${order.clientName} -- ${itemsStr} -- Total $${order.total}`;
      content += line + "\n";
    });

    const blob = new Blob([content], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "Para_FacturaScripts.txt";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleGenerateAll = () => {
    generateBakerPDF();
    setTimeout(generateFacturaScriptsTXT, 1000); 
    setSuccess(true);
  };

  if (success) {
    return (
      <div className="flex flex-col items-center justify-center h-full p-8 bg-green-50">
        <CheckCircle size={80} className="text-green-600 mb-6" />
        <h1 className="text-3xl font-bold text-center mb-4 text-green-900">¡Archivos Listos!</h1>
        <p className="text-xl text-center mb-8">
            Se descargó la lista detallada para mañana y el archivo para facturar.
        </p>
        <BigButton text="VOLVER AL INICIO" onClick={onBack} color="secondary" />
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full bg-white p-6">
      <button onClick={onBack} className="mb-4 text-gray-500 flex items-center gap-2">
        <ArrowLeft /> Volver
      </button>

      <h1 className="text-2xl font-bold mb-2">Generar Archivos</h1>
      <p className="text-gray-500 mb-8">
        Pedidos confirmados: <span className="font-bold text-black">{orders.length}</span>
      </p>

      <div className="flex-1 flex flex-col justify-center gap-6">
        <div className="bg-orange-50 p-6 rounded-2xl border-2 border-orange-100 text-center">
          <Printer className="mx-auto text-orange-400 mb-2" size={40}/>
          <h3 className="font-bold text-lg">PDF para Panadería</h3>
          <p className="text-sm text-gray-500">Detallado por cliente y totales</p>
          <p className="text-xs text-orange-600 font-bold mt-2">Incluye fecha de mañana</p>
        </div>

        <div className="bg-blue-50 p-6 rounded-2xl border-2 border-blue-100 text-center">
          <FileText className="mx-auto text-blue-400 mb-2" size={40}/>
          <h3 className="font-bold text-lg">TXT para FacturaScripts</h3>
          <p className="text-sm text-gray-500">Formato línea por línea</p>
        </div>
      </div>

      <div className="mt-8">
        <BigButton 
          text="GENERAR E IMPRIMIR" 
          onClick={handleGenerateAll} 
          color="primary"
          icon={<FileText />}
        />
      </div>
    </div>
  );
};
