import OpenAI from "openai";
import { NextResponse } from "next/server";

// Pricing per 1M tokens (as of 2024)
const PRICING = {
  "gpt-4o-mini": { input: 0.15, output: 0.60 },
};

export async function POST(req: Request) {
  try {
    const apiKey = process.env.OPENAI_API_KEY;
    
    if (!apiKey) {
      return NextResponse.json(
        { error: "OpenAI API key is not configured" },
        { status: 500 }
      );
    }

    const openai = new OpenAI({ apiKey });
    const { message } = await req.json();

    if (!message) {
      return NextResponse.json(
        { error: "Message is required" },
        { status: 400 }
      );
    }

    const completion = await openai.chat.completions.create({
      model: "gpt-4o-mini",
      max_tokens: 500, // Limit response length to save tokens
      messages: [
        {
          role: "system",
          content: "You are a helpful assistant. Be concise.",
        },
        {
          role: "user",
          content: message,
        },
      ],
    });

    // Calculate cost
    const usage = completion.usage;
    const pricing = PRICING["gpt-4o-mini"];
    const inputCost = ((usage?.prompt_tokens || 0) / 1_000_000) * pricing.input;
    const outputCost = ((usage?.completion_tokens || 0) / 1_000_000) * pricing.output;
    const totalCost = inputCost + outputCost;

    return NextResponse.json({
      reply: completion.choices[0].message.content,
      usage: {
        promptTokens: usage?.prompt_tokens || 0,
        completionTokens: usage?.completion_tokens || 0,
        totalTokens: usage?.total_tokens || 0,
        cost: totalCost.toFixed(6),
      },
    });
  } catch (error) {
    console.error("Chat API error:", error);
    return NextResponse.json(
      { error: "Failed to get response from AI" },
      { status: 500 }
    );
  }
}
