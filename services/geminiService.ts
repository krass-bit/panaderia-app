import { GoogleGenAI, Type } from "@google/genai";
import { Product } from "../types";

const SYSTEM_INSTRUCTION = `
Eres un asistente experto en panaderías argentinas. Tu trabajo es interpretar pedidos de texto libre (WhatsApp) y convertirlos a formato estructurado JSON.

Reglas:
1. Recibirás una lista de PRODUCTOS DISPONIBLES (con su nombre y ID) y un TEXTO del pedido.
2. Debes encontrar qué productos del texto coinciden con los disponibles.
3. Si el cliente dice "docena", son 12 unidades. Si dice "media docena", son 6.
4. Si el cliente dice "kilo" o "kg", la cantidad es numérica (ej: 0.5 para medio kilo).
5. Ignora saludos o texto irrelevante.
6. Devuelve un array de objetos con "productId" y "quantity".
`;

export const parseOrderWithGemini = async (
  text: string, 
  products: Product[]
): Promise<{ productId: string; quantity: number }[]> => {
  
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  const productListStr = products.map(p => `- ID: ${p.id}, Nombre: ${p.name}, Unidad: ${p.unit}`).join("\n");

  const prompt = `
  PRODUCTOS DISPONIBLES:
  ${productListStr}

  PEDIDO DEL CLIENTE:
  "${text}"

  Genera el JSON de items.
  `;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt,
      config: {
        systemInstruction: SYSTEM_INSTRUCTION,
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              productId: { type: Type.STRING },
              quantity: { type: Type.NUMBER },
            },
            required: ["productId", "quantity"]
          }
        }
      }
    });

    if (response.text) {
      return JSON.parse(response.text);
    }
    return [];
  } catch (error) {
    console.error("Gemini Error:", error);
    throw new Error("No se pudo interpretar el pedido. Intente de nuevo.");
  }
};
