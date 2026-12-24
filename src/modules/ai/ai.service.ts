import { ApiError } from '../../utils/ApiError';

type ChatHistoryItem = {
  role: 'user' | 'model';
  text: string;
};

const SYSTEM_INSTRUCTION = [
  'You are the AI Waste Management Assistant for the Smart Waste Collection & Recycling Platform.',
  'Answer only about waste collection, waste categories, recycling, pickup requests, payments on this platform, and how to use this platform.',
  'Keep answers short, simple and helpful. Use the same language as the user when possible.',
  'Never invent collection records, payment information, prices, statistics, dates or user data.',
  'If the user asks for personal records or anything you cannot know, tell them to check their dashboard or contact support.',
  'If a question is outside waste management and this platform, politely say you can only help with waste collection and recycling topics.',
].join(' ');

const askGemini = async (message: string, history: ChatHistoryItem[] = []) => {
  const apiKey = process.env.GEMINI_API_KEY;

  if (!apiKey) {
    throw ApiError.internal('AI service is not configured. GEMINI_API_KEY is missing.');
  }

  const model = process.env.GEMINI_MODEL || 'gemini-3.5-flash-lite';
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`;

  const cleanHistory = history.filter((item, index) => !(index === 0 && item.role === 'model'));

  const contents = [
    ...cleanHistory.map((item) => ({
      role: item.role,
      parts: [{ text: item.text }],
    })),
    {
      role: 'user',
      parts: [{ text: message }],
    },
  ];

  let response: Response;

  try {
    response = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-goog-api-key': apiKey },
      body: JSON.stringify({
        systemInstruction: {
          parts: [{ text: SYSTEM_INSTRUCTION }],
        },
        contents,
        generationConfig: {
          temperature: 0.4,
          maxOutputTokens: 500,
        },
      }),
    });
  } catch (error) {
    console.error('[ai] Gemini fetch failed:', error);
    throw ApiError.internal('AI service is unreachable. Please try again later.');
  }

  if (!response.ok) {
    const errorText = await response.text();
    console.error('[ai] Gemini error:', response.status, errorText);
    throw ApiError.internal('AI service could not answer right now. Please try again later.');
  }

  const data = (await response.json()) as {
    candidates?: Array<{
      content?: { parts?: Array<{ text?: string }> };
    }>;
  };

  const reply = data.candidates?.[0]?.content?.parts
    ?.map((part) => part.text || '')
    .join('')
    .trim();

  if (!reply) {
    throw ApiError.internal('AI service returned an empty answer. Please try again.');
  }

  return { reply };
};

export const AiServices = {
  askGemini,
};