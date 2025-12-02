import { GoogleGenAI, Type, Schema } from "@google/genai";
import { ArgumentResponse, WordEntry, FrenchLevel, ArgumentStance, Topic } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

// Schema for Argument Generation
const argumentSchema: Schema = {
  type: Type.OBJECT,
  properties: {
    thesisFR: { type: Type.STRING, description: "The general thesis statement in French" },
    thesisCN: { type: Type.STRING, description: "Chinese translation of thesis" },
    arguments: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          pointFR: { type: Type.STRING, description: "Main argument point in French" },
          pointCN: { type: Type.STRING, description: "Main argument point in Chinese" },
          elaborationFR: { type: Type.STRING, description: "Detailed explanation/example in French" },
          elaborationCN: { type: Type.STRING, description: "Detailed explanation/example in Chinese" },
        },
        required: ["pointFR", "pointCN", "elaborationFR", "elaborationCN"],
      },
    },
  },
  required: ["thesisFR", "thesisCN", "arguments"],
};

// Schema for Dictionary/Lookup
const dictionarySchema: Schema = {
  type: Type.OBJECT,
  properties: {
    lemma: { type: Type.STRING, description: "The prototype/root form of the word (e.g. if 'suis' -> 'être')" },
    pos: { type: Type.STRING, description: "Part of speech (e.g., n.m., v.t., adj.)" },
    definitionCN: { type: Type.STRING, description: "Natural Chinese definition" },
    examples: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          fr: { type: Type.STRING },
          cn: { type: Type.STRING },
        },
        required: ["fr", "cn"],
      },
    },
    synonyms: { 
      type: Type.ARRAY, 
      items: { type: Type.STRING },
      description: "List of 2-3 common synonyms in French"
    },
    antonyms: { 
      type: Type.ARRAY, 
      items: { type: Type.STRING },
      description: "List of 2-3 common antonyms in French (if applicable)"
    },
    note: { type: Type.STRING, description: "Chatty, friendly usage note, nuances, synonyms, culture." },
  },
  required: ["lemma", "pos", "definitionCN", "examples", "note"],
};

// Schema for Topic Generation
const topicSchema: Schema = {
  type: Type.OBJECT,
  properties: {
    categories: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          id: { type: Type.STRING },
          topics: { 
            type: Type.ARRAY, 
            items: { 
              type: Type.OBJECT,
              properties: {
                fr: { type: Type.STRING },
                cn: { type: Type.STRING }
              },
              required: ["fr", "cn"]
            } 
          }
        },
        required: ["id", "topics"]
      }
    }
  },
  required: ["categories"]
};

export const generateArguments = async (
  topic: string,
  level: FrenchLevel,
  stance: ArgumentStance
): Promise<ArgumentResponse> => {
  const prompt = `
    You are a French tutor. Generate an argumentation outline for the topic: "${topic}".
    Target Level: ${level}.
    Stance: ${stance === ArgumentStance.POUR ? "Support/Pour (In favor)" : "Against/Contre (Opposed)"}.
    
    Structure:
    1. A concise thesis statement summarizing the position (${stance}).
    2. Three distinct supporting arguments.
    
    Language style should match CEFR ${level} standards.
  `;

  const response = await ai.models.generateContent({
    model: "gemini-2.5-flash",
    contents: prompt,
    config: {
      responseMimeType: "application/json",
      responseSchema: argumentSchema,
      temperature: 0.7,
    },
  });

  if (!response.text) throw new Error("No response from AI");
  return JSON.parse(response.text) as ArgumentResponse;
};

export const lookupWordOrPhrase = async (text: string, context?: string): Promise<Omit<WordEntry, 'id' | 'dateAdded' | 'original'>> => {
  const prompt = `
    Analyze the French text: "${text}".
    ${context ? `Context provided: "...${context}..."` : ''}
    
    Tasks:
    1. Identify the lemma (root form). If it is a conjugated verb, give the infinitive. If plural, give singular.
    2. Provide the Part of Speech.
    3. Give a natural Chinese definition.
    4. Provide 2 bilingual example sentences (FR/CN).
    5. List 2-3 synonyms and 2-3 antonyms (if applicable).
    6. Write a "note": A friendly, chatty explanation (not textbook style) covering usage, tone, cultural context, or easy-to-confuse words. Keep it concise.
  `;

  const response = await ai.models.generateContent({
    model: "gemini-2.5-flash",
    contents: prompt,
    config: {
      responseMimeType: "application/json",
      responseSchema: dictionarySchema,
      temperature: 0.6,
    },
  });

  if (!response.text) throw new Error("No response from AI");
  return JSON.parse(response.text);
};

export const generateStoryFromWords = async (words: string[]): Promise<string> => {
  const prompt = `
    Create a short, engaging mnemonic story in French to help memorize these words: ${words.join(", ")}.
    
    Requirements:
    1. The story should be coherent and interesting.
    2. Include a Chinese translation after each paragraph or at the end.
    3. Ensure the target words are used correctly in context.
    4. Return ONLY plain text.
  `;

  const response = await ai.models.generateContent({
    model: "gemini-2.5-flash",
    contents: prompt,
  });

  return response.text || "Could not generate story.";
};

export const generateFreshTopics = async (level: FrenchLevel): Promise<Record<string, Topic[]>> => {
  const prompt = `
    Generate 5 fresh, debatable, modern French topics specifically appropriate for **CEFR Level ${level}** exams/conversations for EACH of these 4 categories:
    1. tech (Technology & Innovation)
    2. health (Health & Well-being)
    3. env (Environment)
    4. soc (Society)
    
    **CRITICAL**: Topics MUST be concise NOUN PHRASES representing a specific subject, phenomenon, or debate (e.g., "L'obésité infantile", "Le télétravail", "La voiture électrique").
    DO NOT use full sentences or questions (e.g., DO NOT say "Pensez-vous que...", DO NOT say "Les dangers de..."). 
    Just state the topic subject directly.

    Provide both the French topic and its Chinese translation.
  `;

  const response = await ai.models.generateContent({
    model: "gemini-2.5-flash",
    contents: prompt,
    config: {
      responseMimeType: "application/json",
      responseSchema: topicSchema,
    }
  });

  const parsed = JSON.parse(response.text || '{"categories": []}');
  const result: Record<string, Topic[]> = {};
  
  if (parsed.categories) {
    parsed.categories.forEach((cat: any) => {
      result[cat.id] = cat.topics;
    });
  }
  
  return result;
}