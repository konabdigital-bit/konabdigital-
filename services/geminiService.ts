import { GoogleGenAI } from "@google/genai";
import { Transaction, Budget } from '../types';

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || '' });

export const getFinancialAdvice = async (
  transactions: Transaction[],
  budgets: Budget[],
  userQuery: string,
  currency: string = 'EUR'
): Promise<string> => {
  try {
    // Prepare context data
    const expenses = transactions.filter(t => t.type === 'expense');
    const income = transactions.filter(t => t.type === 'income');
    
    const totalIncome = income.reduce((acc, curr) => acc + curr.amount, 0);
    const totalExpense = expenses.reduce((acc, curr) => acc + curr.amount, 0);
    
    // Simplification for the prompt to avoid token limits with huge datasets
    const recentTransactions = transactions.slice(0, 50).map(t => 
      `${t.date}: ${t.type.toUpperCase()} - ${t.category} - ${t.amount} ${currency} (${t.description})`
    ).join('\n');

    const budgetInfo = budgets.map(b => `${b.category}: Limit ${b.limit} ${currency}`).join(', ');

    const prompt = `
      Tu es un expert financier personnel. Voici les données financières de l'utilisateur (Devise: ${currency}) :
      
      Résumé Global:
      - Revenus Totaux: ${totalIncome} ${currency}
      - Dépenses Totales: ${totalExpense} ${currency}
      - Solde: ${totalIncome - totalExpense} ${currency}
      
      Budgets définis:
      ${budgetInfo}
      
      Dernières transactions (échantillon):
      ${recentTransactions}
      
      Question de l'utilisateur: "${userQuery}"
      
      Réponds de manière concise, encourageante et pratique. Utilise le format Markdown pour la mise en forme. 
      Si l'utilisateur demande une analyse, identifie les tendances de dépenses et suggère des économies.
    `;

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
    });

    return response.text || "Désolé, je n'ai pas pu analyser vos données pour le moment.";
  } catch (error) {
    console.error("Error fetching Gemini advice:", error);
    return "Une erreur est survenue lors de la communication avec l'assistant financier. Veuillez vérifier votre clé API ou réessayer plus tard.";
  }
};