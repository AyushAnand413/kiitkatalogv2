import { createGoogleGenerativeAI } from '@ai-sdk/google';

const googleApiKey = process.env.GOOGLE_GENERATIVE_AI_API_KEY;

if (!googleApiKey) {
  console.warn("Google Generative AI API key is not configured.");
}

export const google = createGoogleGenerativeAI({
  apiKey: googleApiKey || '',
});
