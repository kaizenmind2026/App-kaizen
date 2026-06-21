import { Message, ClearMap } from "./types";

interface ChatPayload {
  messages: Message[];
  currentQuestionIndex: number;
  answers: { [key: number]: string };
  clearMap: ClearMap | null;
}

interface ChatResponse {
  reply: string;
  clearMap?: ClearMap;
  detectedName?: string;
  error?: boolean;
  message?: string;
}

export async function askClara(payload: ChatPayload): Promise<ChatResponse> {
  try {
    const response = await fetch("/api/chat", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(payload),
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(errorData.message || `Error del servidor (${response.status})`);
    }

    const data: ChatResponse = await response.json();
    return data;
  } catch (error: any) {
    console.error("Error calling askClara API:", error);
    return {
      reply: "Ay, disculpame. Parece que se me cortó un poco la señal o se me mezclaron las cuentas. ¿Me lo podrías volver a repetir o intentar mandar de nuevo? Estoy acá con vos.",
      error: true,
      message: error.message || "Error de red"
    };
  }
}
