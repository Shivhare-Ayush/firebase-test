'use server';

/**
 * @fileOverview This file defines a Genkit flow for handling user questions related to Pi device activation, limiting the conversation to 3 questions.
 *
 * - handleUserQuestions - The main function to process user questions and provide answers.
 * - HandleUserQuestionsInput - The input type for the handleUserQuestions function.
 * - HandleUserQuestionsOutput - The return type for the handleUserQuestions function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const HandleUserQuestionsInputSchema = z.object({
  question: z.string().describe('The user question regarding Pi device activation.'),
  conversationHistory: z.array(z.object({
    role: z.enum(['user', 'assistant']),
    content: z.string(),
  })).optional().describe('The history of the conversation.'),
  questionCount: z.number().optional().default(0).describe('The number of questions asked so far.'),
});
export type HandleUserQuestionsInput = z.infer<typeof HandleUserQuestionsInputSchema>;

const HandleUserQuestionsOutputSchema = z.object({
  answer: z.string().describe('The answer to the user question.'),
  updatedConversationHistory: z.array(z.object({
    role: z.enum(['user', 'assistant']),
    content: z.string(),
  })).describe('The updated history of the conversation.'),
  updatedQuestionCount: z.number().describe('The updated number of questions asked.'),
  isQuestionLimitReached: z.boolean().describe('Indicates if the question limit has been reached.'),
});
export type HandleUserQuestionsOutput = z.infer<typeof HandleUserQuestionsOutputSchema>;

const MaxQuestions = 3;

export async function handleUserQuestions(input: HandleUserQuestionsInput): Promise<HandleUserQuestionsOutput> {
  return handleUserQuestionsFlow(input);
}

const handleUserQuestionsPrompt = ai.definePrompt({
  name: 'handleUserQuestionsPrompt',
  input: {schema: HandleUserQuestionsInputSchema},
  output: {schema: HandleUserQuestionsOutputSchema},
  prompt: `You are an expert assistant helping users activate their Pi device.  Answer their questions clearly and concisely.

  The user has asked {{{questionCount}}} questions so far.

  {% if conversationHistory %}
  Here is the current conversation history:
  {{#each conversationHistory}}
  {{role}}: {{content}}
  {{/each}}
  {% endif %}

  User question: {{{question}}}

  If the question count is greater than or equal to ${MaxQuestions}, respond that you have already answered the maximum number of questions and cannot answer any more, setting isQuestionLimitReached to true and copying the existing answer.
  Otherwise, answer the question, increment the question count, set isQuestionLimitReached to false, and update the conversation history.

  Ensure your response includes the updated conversation history, the updated question count, and a boolean indicating if the question limit has been reached.
`,
});

const handleUserQuestionsFlow = ai.defineFlow(
  {
    name: 'handleUserQuestionsFlow',
    inputSchema: HandleUserQuestionsInputSchema,
    outputSchema: HandleUserQuestionsOutputSchema,
  },
  async input => {
    let questionCount = input.questionCount ?? 0;
    const conversationHistory = input.conversationHistory ?? [];

    if (questionCount >= MaxQuestions) {
      return {
        answer: 'I have already answered the maximum number of questions.',
        updatedConversationHistory: conversationHistory,
        updatedQuestionCount: questionCount,
        isQuestionLimitReached: true,
      };
    }

    const {output} = await handleUserQuestionsPrompt({
      ...input,
      questionCount: questionCount,
      conversationHistory: conversationHistory,
    });

    // Update conversation history with the user's question
    const updatedConversationHistory = [...conversationHistory, {role: 'user', content: input.question}];

    // Update question count
    questionCount++;

    // Get the LLM answer
    const llmAnswer = output?.answer ?? 'Sorry, I cannot answer that question.';

    // Update conversation history with the assistant's answer
    updatedConversationHistory.push({role: 'assistant', content: llmAnswer});

    return {
      answer: llmAnswer,
      updatedConversationHistory: updatedConversationHistory,
      updatedQuestionCount: questionCount,
      isQuestionLimitReached: questionCount >= MaxQuestions,
    };
  }
);
