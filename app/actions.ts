"use server";

import { handleUserQuestions } from "@/ai/flows/handle-user-questions";
import type { HandleUserQuestionsInput } from "@/ai/flows/handle-user-questions";

type ConversationEntry = { role: "user" | "assistant"; content: string };

const MAX_QUESTIONS = 3;

export async function askQuestion(input: {
  question: string;
  conversationHistory: ConversationEntry[];
}) {
  const userQuestionsCount = input.conversationHistory.filter(
    (msg) => msg.role === "user"
  ).length;

  if (userQuestionsCount >= MAX_QUESTIONS) {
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
    const isLimitReached = (userQuestionsCount + 1) >= MAX_QUESTIONS;
    return {
      ...result,
      isQuestionLimitReached: isLimitReached,
    };
  } catch (error) {
    console.error("Error in Genkit flow:", error);
    throw new Error("Failed to get a response from the AI assistant.");
  }
}
