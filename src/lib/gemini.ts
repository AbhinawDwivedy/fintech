// This module is intended for server-side usage only.
// Avoid importing `@google/generative-ai` at bundle time so the client build doesn't fail.

const API_KEY = import.meta.env.VITE_GEMINI_API_KEY;

export const startNewChat = async (history: any[] = []) => {
    if (typeof window !== 'undefined') {
        throw new Error('startNewChat can only be used in a server environment');
    }

    const { GoogleGenerativeAI } = await import('@google/generative-ai');
    const genAI = new GoogleGenerativeAI(API_KEY);

    const model = genAI.getGenerativeModel({
        model: 'gemini-2.5-flash',
        systemInstruction: 'You are a helpful AI assistant built with React and Shadcn UI. Keep answers concise.'
    });

    return model.startChat({
        history,
        generationConfig: { maxOutputTokens: 1000 }
    });
};
