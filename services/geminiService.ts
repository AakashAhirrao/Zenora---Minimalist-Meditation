
import { GoogleGenAI, Type, Modality } from "@google/genai";
import { MeditationFocus, MeditationSession } from "../types";

const API_KEY = process.env.API_KEY || '';

export const generateMeditationContent = async (focus: MeditationFocus, duration: number): Promise<Partial<MeditationSession>> => {
  const ai = new GoogleGenAI({ apiKey: API_KEY });
  
  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: `Generate a guided meditation script for "${focus}" with a duration of ${duration} minutes. 
               The tone should be soothing and minimalistic. 
               Also, provide a short, descriptive prompt for an image generation model that captures the zen mood of this meditation.
               Return the response in JSON format.`,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          title: { type: Type.STRING },
          script: { type: Type.STRING, description: "A script around 150-300 words suitable for a short guided session." },
          imagePrompt: { type: Type.STRING, description: "A highly descriptive, artistic prompt for a zen wallpaper." }
        },
        required: ["title", "script", "imagePrompt"]
      }
    }
  });

  const content = JSON.parse(response.text);
  return {
    title: content.title,
    script: content.script,
    imagePrompt: content.imagePrompt,
    focus,
    durationMinutes: duration
  };
};

export const generateMeditationVisual = async (prompt: string): Promise<string> => {
  const ai = new GoogleGenAI({ apiKey: API_KEY });
  const response = await ai.models.generateContent({
    model: 'gemini-2.5-flash-image',
    contents: {
      parts: [
        { text: `Minimalist, high resolution, soft lighting, ethereal zen art: ${prompt}. No text, no people, abstract and calm.` }
      ]
    },
    config: {
      imageConfig: {
        aspectRatio: "16:9"
      }
    }
  });

  let imageUrl = '';
  for (const part of response.candidates?.[0]?.content?.parts || []) {
    if (part.inlineData) {
      imageUrl = `data:image/png;base64,${part.inlineData.data}`;
      break;
    }
  }
  return imageUrl;
};

export const generateMeditationAudio = async (script: string): Promise<string> => {
  const ai = new GoogleGenAI({ apiKey: API_KEY });
  const response = await ai.models.generateContent({
    model: "gemini-2.5-flash-preview-tts",
    contents: [{ parts: [{ text: `Read this meditation script slowly and calmly: ${script}` }] }],
    config: {
      responseModalities: [Modality.AUDIO],
      speechConfig: {
        voiceConfig: {
          prebuiltVoiceConfig: { voiceName: 'Kore' },
        },
      },
    },
  });

  const base64Audio = response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
  if (!base64Audio) throw new Error("Failed to generate audio content");
  return base64Audio;
};
