"use server";

import { handleUserQuestions } from "@/ai/flows/handle-user-questions";
import type { HandleUserQuestionsInput } from "@/ai/flows/handle-user-questions";

type ConversationEntry = { role: "user" | "assistant"; content: string };

export async function askQuestion(input: {
  question: string;
  conversationHistory: ConversationEntry[];
  questionCount: number;
}) {
  if (input.questionCount >= 3) {
    return {
      answer: "You have reached the 3-question limit.",
      isQuestionLimitReached: true,
    };
  }

  const flowInput: HandleUserQuestionsInput = {
    question: input.question,
    conversationHistory: input.conversationHistory,
  };

  try {
    const result = await handleUserQuestions(flowInput);
    const isLimitReached = (input.questionCount + 1) >= 3;
    return {
      ...result,
      isQuestionLimitReached: isLimitReached,
    };
  } catch (error) {
    console.error("Error in Genkit flow:", error);
    throw new Error("Failed to get a response from the AI assistant.");
  }
}
