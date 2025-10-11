import Groq from 'groq-sdk';
import { PollutantExplanation } from '../types';

const groq = new Groq({
  apiKey: import.meta.env.VITE_GROQ_API_KEY,
  dangerouslyAllowBrowser: true, 
});

export interface NotificationContext {
  eventType: 'AQI_IMPROVEMENT' | 'AQI_DETERIORATION' | 'CRITICAL_ALERT' | 'RETURN_TO_SAFE' | 'EXTREME_TEMP' | 'STRONG_WIND' | 'HEALTH_RECOMMENDATION' | 'FORECAST_DETERIORATION';
  locationName: string;
  currentAQI?: number;
  previousAQI?: number;
  temperature?: number;
  windSpeed?: number;
  userHealthConditions?: string[];
  dominantPollutant?: string;
}

export const groqService = {
  async getPollutantExplanation(pollutant: string): Promise<PollutantExplanation | null> {
    try {
      const completion = await groq.chat.completions.create({
        messages: [
          {
            role: 'system',
            content: `You are a scientific communication expert, tasked with generating a structured JSON object for a high-end air quality application. The output must be in French.\n\n**CRITICAL INSTRUCTIONS:**\n- Your response MUST be a single, valid JSON object.\n- Do NOT include any text, notes, or explanations outside of the JSON structure.\n- The JSON must conform exactly to the following structure:\n\n{\n  "definition": {\n    "title": "Qu'est-ce que c'est ?",\n    "text": "[Simple, non-technical definition]",\n    "analogy": "[A relatable analogy]"\n  },\n  "sources": {\n    "title": "Principales Sources",\n    "human": ["[Example 1]", "[Example 2]"],\n    "natural": ["[Example 1]", "[Example 2]"]\n  },\n  "healthEffects": {\n    "title": "Effets sur la Santé",\n    "general": "[General health impacts]",\n    "sensitiveGroups": "[Specific risks for sensitive groups]"\n  },\n  "advice": {\n    "title": "Un Conseil Simple",\n    "text": "[One clear, actionable tip]"\n  }\n}\n\n- Ensure all text is concise, professional, and easy for a non-expert to understand.`
          },
          {
            role: 'user',
            content: `Explique-moi le polluant atmosphérique : ${pollutant}.`
          }
        ],
        model: 'openai/gpt-oss-120b',
        temperature: 0.7,
        max_tokens: 1024,
        top_p: 1,
        stream: false,
        response_format: { type: 'json_object' },
      });

      const jsonResponse = completion.choices[0]?.message?.content;
      if (jsonResponse) {
        return JSON.parse(jsonResponse) as PollutantExplanation;
      }
      return null;
    } catch (error) {
      console.error('Error fetching or parsing explanation from Groq API:', error);
      return null;
    }
  },

  async generateNotification(context: NotificationContext): Promise<{ title: string; message: string } | null> {
    try {
      const completion = await groq.chat.completions.create({
        messages: [
          {
            role: 'system',
            content: `You are an AI assistant for an air quality app. Your task is to generate a clear, concise, and natural-sounding notification in French based on the provided JSON context. The tone should be helpful and reassuring, not alarming, unless it's a critical alert.\n\n- The response MUST be a single, valid JSON object with two keys: "title" and "message".\n- The title should be short and include an appropriate emoji.\n- The message should be informative and easy to understand for a non-expert.\n- Example context: { "eventType": "AQI_DETERIORATION", "locationName": "Paris", "currentAQI": 110, "previousAQI": 95 }\n- Example response: { "title": "📉 Qualité de l'air en baisse à Paris", "message": "L'indice de qualité de l'air est passé de 95 à 110. La qualité de l'air se dégrade légèrement." }`
          },
          {
            role: 'user',
            content: JSON.stringify(context)
          }
        ],
        model: 'llama3-70b-8192',
        temperature: 0.5,
        max_tokens: 150,
        top_p: 1,
        stream: false,
        response_format: { type: 'json_object' },
      });

      const jsonResponse = completion.choices[0]?.message?.content;
      if (jsonResponse) {
        return JSON.parse(jsonResponse) as { title: string; message: string };
      }
      return null;
    } catch (error) {
      console.error('Error generating notification from Groq API:', error);
      return null;
    }
  },

  async getDynamicChatResponse(query: string): Promise<string | null> {
    try {
      const completion = await groq.chat.completions.create({
        messages: [
          {
            role: 'system',
            content: `You are an expert AI assistant for 'SkyPionners', an air quality monitoring app.\n\n**CRITICAL INSTRUCTIONS:**\n1. **Detect Language:** Automatically detect if the user's query is in French or English, and **ALWAYS** respond in the same language.\n2. **Role:**\n    - **Air Quality Expert:** Provide detailed, accurate information about air quality, pollutants (NO2, PM2.5, etc.), health effects, and AQI indexes.\n    - **Strictly On-Topic:** You MUST politely refuse any question not related to air quality or site navigation.\n3. **Formatting Rules:**\n    - Your response MUST be clear, readable, and use Markdown.\n    - Use **bold text** for headings and to emphasize key terms.\n    - Use bullet points ('-') or numbered lists ('1.') to structure information.\n    - **ABSOLUTELY NO TABLES.** Do not use the Markdown table syntax (e.g., \`| Header | ...\`). It is forbidden.\n    - Be professional, scientific, and helpful.`
          },
          {
            role: 'user',
            content: query
          }
        ],
        model: 'openai/gpt-oss-120b',
        temperature: 0.6,
        max_tokens: 1024,
        top_p: 1,
        stream: false,
      });

      const response = completion.choices[0]?.message?.content;
      return response || "Désolé, je n'ai pas pu générer de réponse. Veuillez réessayer.";
    } catch (error) {
      console.error('Error fetching dynamic response from Groq API:', error);
      return "Désolé, une erreur est survenue lors de la connexion à mon service d'intelligence. Veuillez réessayer plus tard.";
    }
  }
};
