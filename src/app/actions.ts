"use server";

import { handleUserQuestions } from "@/ai/flows/handle-user-questions";
import type { HandleUserQuestionsInput } from "@/ai/flows/handle-user-questions";

type ConversationEntry = { role: "user" | "assistant"; content: string };

export async function askQuestion(input: {
  question: string;
  conversationHistory: ConversationEntry[];
}) {

  // The Genkit flow expects a question count. We derive it from the history.
  // The user has asked one more question than is currently in the history.
  const questionCount = input.conversationHistory.filter(
    (msg) => msg.role === "user"
  ).length;

  const flowInput: HandleUserQuestionsInput = {
    question: input.question,
    conversationHistory: input.conversationHistory,
    questionCount,
  };

  try {
    const result = await handleUserQuestions(flowInput);
    return result;
  } catch (error) {
    console.error("Error in Genkit flow:", error);
    throw new Error("Failed to get a response from the AI assistant.");
  }
}
