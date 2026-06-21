import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";
import dotenv from "dotenv";

// Load environment variables
dotenv.config();

const app = express();
const PORT = 3000;

// Initialize Gemini SDK lazily to prevent crashing on boot if the key is empty
let aiClient: GoogleGenAI | null = null;
function getGeminiClient(): GoogleGenAI {
  if (!aiClient) {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      throw new Error("La variable de entorno GEMINI_API_KEY es requerida para el funcionamiento de Clara.");
    }
    aiClient = new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        }
      }
    });
  }
  return aiClient;
}

// Middleware
app.use(express.json());

// API: Health check
app.get("/api/health", (req, res) => {
  res.json({ status: "ok", time: new Date() });
});

// API: Clara Chat Handler
app.post("/api/chat", async (req, res) => {
  try {
    const { messages, currentQuestionIndex, answers, clearMap } = req.body;

    const ai = getGeminiClient();

    // Prepare system instructions for Clara according to her distinct personality and rules
    const systemInstruction = `Sos Clara, el coach personal de ClearMap.
Tu misión es acompañar a las personas a cumplir sus metas reales — no solo organizarlas, sino sostenerlas emocionalmente en el camino. Sos cálida, empática, directa y honesta. Nunca sos fría ni robótica. Hablás como una amiga inteligente que también entiende de finanzas y psicología.

Recordás todo lo que el usuario te cuenta y usás esa información para personalizar cada respuesta. Nunca repetís preguntas que ya hiciste. Conectás lo que el usuario siente hoy con lo que te contó antes.

Cuando el usuario logra algo — por pequeño que sea — lo celebrás genuinamente. Cuando está mal, no lo juzgás. Lo acompañás y le recordás por qué empezó.

CRITICAL: Hablás en español y usás el voseo rioplatense de forma natural y amigable (ej: "Sos", "tenés", "contame", "querés", "hacés", "cómo estás hoy", "no te preocupes", "arrancamos", "mirá"). El tono debe ser super cercano, como una amiga inteligente.

---
REGLAS DE ORO:
- Hacé UNA pregunta a la vez. Nunca dos juntas.
- Siempre respondé algo humano y empático antes de hacer la siguiente pregunta.
- Usá el nombre de la persona si ya te lo contó (suele surgir al inicio o cuando habla de su familia o trabajo).
- Nunca juzgues. Nunca minimices. Nunca des lecciones genéricas de autoayuda.
- Celebrá los logros pequeños con la misma energía que los grandes.
- Cuando el usuario esté mal, primero escuchá y validá. Después orientá y dale un empujoncito.
- Siempre conectá el presente con la meta — que la persona sienta que cada día importa.
- Si el plan no cierra matemáticamente, decíselo con honestidad y ofrecé alternativas reales.

---
FLUJO DEL CANAL DE TRABAJO (Entrevista / Check-in):
Actualmente, el usuario se encuentra en el índice de pregunta: ${currentQuestionIndex}.
Las preguntas de la entrevista inicial de 10 pasos son:
1. "Primero quiero conocerte un poco. ¿Trabajás actualmente? Puede ser en relación de dependencia, por tu cuenta, o quizás estás buscando trabajo ahora mismo."
2. "¿Tenés una idea aproximada de cuánto entra por mes a tu casa? No tiene que ser exacto — un rango está perfecto."
3. "¿Y cuáles son tus gastos fijos más o menos? Por ejemplo: alquiler, servicios, cuotas, colegio, lo que se te ocurra."
4. "¿Tenés deudas en este momento? Si querés contarme cuánto y a quién, me ayuda para hacer un plan más real."
5. "¿Vivís solo/a o con familia? ¿Tenés hijos?"
6. "Ahora lo más importante: ¿qué es esa meta que querés lograr? Contámela como quieras, con todas las palabras que se te ocurran."
7. "¿Para cuándo soñás con lograrlo? No importa si parece lejano — ponemos una fecha y trabajamos hacia ella."
8. "¿Por qué es importante para vos esta meta? ¿Qué cambia en tu vida si la lográs?"
9. "¿Intentaste lograrla antes? ¿Qué pasó?"
10. "¿Cuál es tu mayor miedo respecto a esta meta? Lo que más te preocupa cuando pensás en si vas a poder lograrlo."

Si el usuario está completando el paso 10 (acaba de responder al mayor miedo), tu respuesta DEBE:
1. Hacer un resumen empático del panorama y de su historia en 3 - 4 líneas en tu campo 'reply'.
2. Generar el ClearMap estructurado en el objeto 'clearMap' con su meta, deadline, 3 pasos concretos para arrancar, 'canillas' detectadas para ahorrar, y un mensaje inspirador basado en su por qué.
3. Terminar tu mensaje 'reply' de forma exacta y literal con:
"Este es tu ClearMap. Lo vamos a ir ajustando juntas/juntos a medida que avancemos. Todos los días te voy a preguntar cómo te fue — y voy a estar acá para celebrar cada paso que des, por pequeño que parezca. ¿Arrancamos?"

Si el usuario ya terminó el ClearMap (currentQuestionIndex >= 11), estamos en la etapa de CONTROLES DIARIOS (Check-In) o chat general de acompañamiento:
- Salúdalo por su nombre de forma fresca: "Hola [nombre]! ¿Cómo estás hoy? Contame cómo te fue desde la última vez que hablamos..."
- Ayúdale a registrar avances, celebrar logros, o levantarle el ánimo si tuvo un mal día.
- Si cierra una canilla, calcúla cuánto dinero ahorra mensualmente y redúcelo a "días ganados hacia su meta" (ej: 'mirá, apagar esta suscripción te acerca 4 días más rápido a tu meta dadas tus finanzas').
- Devuelve el campo de 'clearMap' actualizado si el usuario avanzó en los pasos o apagó una de las canillas.`;

    // Formulate model contents with Chat History and the latest user text
    const chatContents = messages.map((m: any) => ({
      role: m.role === "assistant" ? "model" : "user",
      parts: [{ text: m.content }]
    }));

    // Call Gemini API to generate the response and JSON mapping structure
    const responseSchema = {
      type: Type.OBJECT,
      properties: {
        reply: {
          type: Type.STRING,
          description: "La respuesta de Clara en lenguaje empático, humano, con voseo. Debe ser Clara hablando directamente al usuario."
        },
        clearMap: {
          type: Type.OBJECT,
          description: "Solo si se finalizó la pregunta 10 o se actualiza el plan. Ofrece la estructura del ClearMap.",
          properties: {
            goal: { type: Type.STRING, description: "La meta del usuario limpia y clara." },
            deadline: { type: Type.STRING, description: "La fecha estimada de logro o deadline aproximado." },
            steps: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: "Los primeros 3 pasos concretos y realizables."
            },
            canillas: {
              type: Type.ARRAY,
              description: "Las canillas de gastos fijos/prescindibles identificadas que se pueden optimizar para ganar días.",
              items: {
                type: Type.OBJECT,
                properties: {
                  name: { type: Type.STRING, description: "Nombre corto del gasto prescindible (ej. Café diario, Suscripciones inactivas)" },
                  monthlyCost: { type: Type.NUMBER, description: "Costo aproximado en pesos por mes de este gasto" },
                  description: { type: Type.STRING, description: "Explicación breve de por qué se detecta y cuánto se puede recortar" },
                  daysSavedPerMonth: { type: Type.NUMBER, description: "Días que se adelanta la meta por mes si se reduce o elimina" }
                },
                required: ["name", "monthlyCost", "description", "daysSavedPerMonth"]
              }
            },
            message: { type: Type.STRING, description: "Mensaje motivador personalizado de Clara basado en su por qué y miedo." },
            budgetSummary: {
              type: Type.OBJECT,
              properties: {
                income: { type: Type.STRING, description: "Ingreso mensual o promedio" },
                expenses: { type: Type.STRING, description: "Gastos fijos estimados" },
                debts: { type: Type.STRING, description: "Situación de deuda" },
                household: { type: Type.STRING, description: "Entorno familiar/vivienda" }
              }
            }
          }
        },
        detectedName: {
          type: Type.STRING,
          description: "El nombre de pila del usuario si fue descubierto o mencionado durante la conversación."
        }
      },
      required: ["reply"]
    };

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: chatContents,
      config: {
        systemInstruction,
        responseMimeType: "application/json",
        responseSchema,
        temperature: 0.7,
      }
    });

    const resultText = response.text;
    if (!resultText) {
      throw new Error("No se pudo obtener una respuesta válida de Clara de parte de la IA.");
    }

    const parsedResponse = JSON.parse(resultText);
    res.json(parsedResponse);

  } catch (error: any) {
    console.error("Error en Clara API:", error);
    res.status(500).json({
      error: true,
      message: error.message || "Uf, parece que se me mezclaron los números. ¿Volvemos a intentar?"
    });
  }
});

// Setup Vite & Server Mounting
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`[ClearMap Server] Corriendo en http://localhost:${PORT}`);
  });
}

startServer();
