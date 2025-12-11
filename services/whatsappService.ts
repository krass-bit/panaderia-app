import { AppConfig } from "../types";

export const sendWhatsAppReminder = async (
  phone: string, 
  name: string, 
  config: AppConfig
): Promise<boolean> => {
  const { whatsappToken, whatsappPhoneId, bakeryName } = config;
  const messageText = `HOLA ${name.toUpperCase()}, BUENAS TARDES, ME PODÉS ENVIAR EL PEDIDO PARA MAÑANA POR FAVOR? MUCHAS GRACIAS`;

  if (!whatsappToken || !whatsappPhoneId) {
    const url = `https://wa.me/${phone}?text=${encodeURIComponent(messageText)}`;
    window.open(url, "_blank");
    return true;
  }

  const url = `https://graph.facebook.com/v17.0/${whatsappPhoneId}/messages`;
  
  const body = {
    messaging_product: "whatsapp",
    to: phone,
    type: "text",
    text: {
        body: messageText
    }
  };

  try {
    const response = await fetch(url, {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${whatsappToken}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify(body)
    });

    if (!response.ok) {
        console.warn("API Call failed, falling back to wa.me");
        const link = `https://wa.me/${phone}?text=${encodeURIComponent(messageText)}`;
        window.open(link, "_blank");
        return false;
    }
    return true;
  } catch (e) {
    console.error(e);
    return false;
  }
};
