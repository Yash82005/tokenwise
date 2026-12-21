
import { NextResponse } from "next/server";
import { GoogleGenAI } from "@google/genai";
import { z } from "zod";
import { workloadIntakeSchema } from "@/lib/workload-schema";

const requestSchema = z.object({
  description: z.string().trim().min(10).max(5000),
});

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
});

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsedRequest = requestSchema.safeParse(body);

    if (!parsedRequest.success) {
      return NextResponse.json(
        { error: "Description must contain 10 to 5000 characters." },
        { status: 400 }
      );
    }

    if (!process.env.GEMINI_API_KEY) {
      return NextResponse.json(
        { error: "Gemini API key is not configured." },
        { status: 503 }
      );
    }

    const prompt = `
You are a workload intake assistant for an LLM cost optimizer.

Extract workload details from this description:
${parsedRequest.data.description}

Return ONLY valid JSON with these fields:
{
  "name": "short workload name",
  "provider": "OpenAI, Anthropic, Google Gemini, Mistral, DeepSeek, or Groq",
  "modelName": "model name",
  "requestsPerMonth": 10000,
  "inputTokens": 1000,
  "outputTokens": 300,
  "task": "chat",
  "minimumQuality": 1,
  "repeatedPrefixShare": 0,
  "batchEligibleShare": 0,
  "easyRequestShare": 0
}

Allowed task values: chat, classification, summarisation, code, rag, agentic.
Quality must be 1, 2, or 3.
Shares must be numbers between 0 and 1.
If a value is missing, use a conservative estimate and mention the assumptions in a separate "assumptions" array.
Do not invent precise facts. Clearly mark estimates.
`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash-lite",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
      },
    });

    const rawText = response.text;

    if (!rawText) {
      return NextResponse.json(
        { error: "Gemini returned an empty response." },
        { status: 502 }
      );
    }

    let extracted: unknown;

    try {
      extracted = JSON.parse(rawText);
    } catch {
      return NextResponse.json(
        { error: "Gemini returned invalid JSON. Please try again." },
        { status: 502 }
      );
    }

    const validated = workloadIntakeSchema.safeParse(extracted);

    if (!validated.success) {
      return NextResponse.json(
        {
          error: "Extracted workload data failed validation.",
          details: validated.error.flatten(),
        },
        { status: 422 }
      );
    }

    return NextResponse.json({
      success: true,
      data: validated.data,
      assumptions:
        extracted &&
        typeof extracted === "object" &&
        "assumptions" in extracted &&
        Array.isArray(extracted.assumptions)
          ? extracted.assumptions
          : [],
    });
  } catch (error) {
    console.error("Workload intake error:", error);

    return NextResponse.json(
      { error: "Unable to process workload description right now." },
      { status: 500 }
    );
  }
}
