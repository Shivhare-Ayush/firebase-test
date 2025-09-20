'use server';

/**
 * @fileOverview This file defines a Genkit flow for handling user questions related to Pi device activation.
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
});
export type HandleUserQuestionsInput = z.infer<typeof HandleUserQuestionsInputSchema>;

const HandleUserQuestionsOutputSchema = z.object({
  answer: z.string().describe('The answer to the user question.'),
});
export type HandleUserQuestionsOutput = z.infer<typeof HandleUserQuestionsOutputSchema>;


export async function handleUserQuestions(input: HandleUserQuestionsInput): Promise<HandleUserQuestionsOutput> {
  return handleUserQuestionsFlow(input);
}

const handleUserQuestionsPrompt = ai.definePrompt({
  name: 'handleUserQuestionsPrompt',
  input: {schema: HandleUserQuestionsInputSchema},
  output: {schema: HandleUserQuestionsOutputSchema},
  prompt: `You are an expert assistant helping users activate their Pi device. Answer their questions clearly and concisely.

  {% if conversationHistory %}
  Here is the current conversation history:
  {{#each conversationHistory}}
  {{role}}: {{content}}
  {{/each}}
  {% endif %}

  User question: {{{question}}}

  Answer the user's question.
`,
});

const handleUserQuestionsFlow = ai.defineFlow(
  {
    name: 'handleUserQuestionsFlow',
    inputSchema: HandleUserQuestionsInputSchema,
    outputSchema: HandleUserQuestionsOutputSchema,
  },
  async (input) => {
    const {output} = await handleUserQuestionsPrompt(input);

    return {
      answer: output?.answer ?? 'Sorry, I cannot answer that question.',
    };
  }
);
