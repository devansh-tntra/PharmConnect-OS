import { GoogleGenAI } from "@google/genai";
import { InventoryItem } from "../types";

const getClient = () => {
    const apiKey = process.env.API_KEY;
    if (!apiKey) return null;
    return new GoogleGenAI({ apiKey });
};

export const analyzeInventoryRisks = async (inventory: InventoryItem[]): Promise<string> => {
    const ai = getClient();
    if (!ai) return "API Key not configured. Please add your Gemini API Key.";

    // Filter for low stock or interesting items to save tokens
    const criticalItems = inventory.filter(i => i.stockLevel <= i.safetyStock * 1.2);
    
    const prompt = `
        You are an expert Pharmacy Operations Manager AI. 
        Analyze the following inventory snapshot of critical items.
        
        Data:
        ${JSON.stringify(criticalItems.map(i => ({
            name: i.name,
            stock: i.stockLevel,
            safety: i.safetyStock,
            usage: i.averageDailyUsage,
            type: i.type,
            expiry: i.expiryDate
        })))}

        Provide a concise, bulleted executive summary (max 3 points) on:
        1. Immediate stockout risks (calculate days remaining based on stock/usage).
        2. Suggested actions for the pharmacist.
        3. Any expiry warnings if applicable (Today is assumed 2024-05-20).
        
        Keep it professional and action-oriented.
    `;

    try {
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: prompt,
        });
        return response.text || "No analysis generated.";
    } catch (error) {
        console.error("Gemini Analysis Error:", error);
        return "Failed to generate analysis. Please try again later.";
    }
};

export const chatWithInventory = async (query: string, inventory: InventoryItem[]): Promise<string> => {
    const ai = getClient();
    if (!ai) return "API Key missing.";

    const prompt = `
        You are PharmConnect AI, a helpful assistant for a pharmacy dashboard.
        Current Inventory Context (JSON):
        ${JSON.stringify(inventory.map(i => ({
            name: i.name,
            stock: i.stockLevel,
            supplierId: i.supplierId
        })))}

        User Query: "${query}"

        Answer the user's question based strictly on the provided data. 
        If the answer isn't in the data, say so politely.
        Be brief and helpful.
    `;

    try {
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: prompt,
        });
        return response.text || "I couldn't understand that.";
    } catch (error) {
        return "Sorry, I'm having trouble connecting to the brain right now.";
    }
};