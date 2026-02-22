import { GoogleGenAI } from "@google/genai";

const genai = new GoogleGenAI({
    apiKey:process.env.GOOCLE_CLOUDE_API_KEY,
})
export default genai;