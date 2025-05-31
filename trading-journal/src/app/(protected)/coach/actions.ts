"use server";

import { createClient } from "@/app/utils/supabase/server";
import OpenAI from "openai";

// Ensure your OpenAI API key is set as an environment variable
// (e.g., in .env.local) and NOT prefixed with NEXT_PUBLIC_
const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

export async function getCoachingInsights() {
  const supabase = await createClient();

  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser();

  if (userError || !user) {
    console.error("Error fetching user:", userError);
    return { error: "User not found. Please log in again." };
  }

  const { data: trades, error: tradesError } = await supabase
    .from("trades")
    .select(
      '"Ticker", "Position", "Quantity", "EntryPrice", "ExitPrice", "NetPnL", strategy, context, emotion, created_at'
    )
    .eq("user_id", user.id)
    .order("created_at", { ascending: false }); // Fetch user's trades

  if (tradesError) {
    console.error("Error fetching trades:", tradesError);
    return { error: "Could not fetch trades data." };
  }

  if (!trades || trades.length === 0) {
    return {
      data: "No trades found. Add some trades to get coaching insights.",
    };
  }

  // Prepare a simplified representation of trades for the prompt
  const tradesSummary = trades
    .map(
      (trade) =>
        `Trade: ${trade.Ticker} (${trade.Position}), P&L: ${trade.NetPnL}, Strategy: ${trade.strategy}, Context: ${trade.context}, Emotion: ${trade.emotion}`
    )
    .join("\n");

  const prompt = `
You are a trading coach. Based on the following trades, provide actionable insights and suggestions to help improve trading performance.
Focus on patterns, emotional discipline, and adherence to strategy. Be constructive and supportive.

Trades Data:
${tradesSummary}

Your Analysis and Suggestions:
`;

  try {
    const completion = await openai.chat.completions.create({
      model: "gpt-3.5-turbo", // Or "gpt-4" if you have access and prefer it
      messages: [{ role: "user", content: prompt }],
      max_tokens: 500, // Adjust as needed
    });

    const insight = completion.choices[0]?.message?.content?.trim();
    if (insight) {
      return { data: insight };
    } else {
      return { error: "Failed to get insights from AI." };
    }
  } catch (error) {
    console.error("OpenAI API error:", error);
    let errorMessage = "An error occurred while fetching insights from the AI.";

    if (error instanceof OpenAI.APIError) {
      errorMessage = error.message; // Use the message from the APIError
      if (error.status === 401) {
        errorMessage =
          "OpenAI API authentication failed. Please check your API key setup or ensure it has enough credits.";
      }
      // You could add more specific checks for error.status if needed
    } else if (error instanceof Error) {
      errorMessage = error.message;
    }

    return { error: errorMessage };
  }
}

export async function getCoachChatResponse(
  message: string,
  chatHistory?: Array<{ role: "user" | "assistant"; content: string }>
) {
  const supabase = await createClient();

  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser();

  if (userError || !user) {
    console.error("Error fetching user:", userError);
    return { error: "User not found. Please log in again." };
  }

  // Fetch trades to provide context to the AI, similar to getCoachingInsights
  const { data: trades, error: tradesError } = await supabase
    .from("trades")
    .select(
      '"Ticker", "Position", "Quantity", "EntryPrice", "ExitPrice", "NetPnL", strategy, context, emotion, created_at'
    )
    .eq("user_id", user.id)
    .order("created_at", { ascending: false });

  if (tradesError) {
    console.error("Error fetching trades:", tradesError);
    return { error: "Could not fetch trades data for chat context." };
  }

  const tradesSummary = trades
    ? trades
        .map(
          (trade) =>
            `Trade: ${trade.Ticker} (${trade.Position}), P&L: ${trade.NetPnL}, Strategy: ${trade.strategy}, Context: ${trade.context}, Emotion: ${trade.emotion}`
        )
        .join("\n")
    : "No trades found.";

  const systemPrompt = `You are an AI Trading Coach. The user is asking a question about their trading. 
  Your knowledge cutoff is 2023. Your current date is ${new Date().toLocaleDateString()}.
  Use their provided trade history to answer their questions. If the user asks for information you cannot provide from the trade history, explain that you can only answer questions based on the data you have.
  Be concise and helpful.

  User's Trading History:
  ${tradesSummary}
  `;

  const messagesToOpenAI: Array<OpenAI.Chat.Completions.ChatCompletionMessageParam> =
    [{ role: "system", content: systemPrompt }];

  if (chatHistory) {
    messagesToOpenAI.push(...chatHistory);
  }
  messagesToOpenAI.push({ role: "user", content: message });

  try {
    const completion = await openai.chat.completions.create({
      model: "gpt-3.5-turbo",
      messages: messagesToOpenAI,
      max_tokens: 300,
    });

    const responseContent = completion.choices[0]?.message?.content?.trim();
    if (responseContent) {
      return { data: responseContent };
    } else {
      return { error: "Failed to get a response from the AI." };
    }
  } catch (error) {
    console.error("OpenAI API error during chat:", error);
    let errorMessage = "An error occurred while communicating with the AI.";
    if (error instanceof OpenAI.APIError) {
      errorMessage = error.message;
      if (error.status === 401) {
        errorMessage =
          "OpenAI API authentication failed. Please check your API key setup or ensure it has enough credits.";
      }
    } else if (error instanceof Error) {
      errorMessage = error.message;
    }
    return { error: errorMessage };
  }
}
