'use server';

/**
 * @fileOverview Manages the question count within a session.
 *
 * - manageQuestionCount - A function to manage and retrieve the question count.
 * - ManageQuestionCountOutput - The return type for the manageQuestionCount function, indicating the number of questions asked.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const ManageQuestionCountOutputSchema = z.object({
  questionCount: z.number().describe('The number of questions asked in the current session.'),
});
export type ManageQuestionCountOutput = z.infer<typeof ManageQuestionCountOutputSchema>;

let currentQuestionCount = 0;

export async function manageQuestionCount(): Promise<ManageQuestionCountOutput> {
  return manageQuestionCountFlow();
}

const manageQuestionCountFlow = ai.defineFlow({
    name: 'manageQuestionCountFlow',
    inputSchema: z.void(),
    outputSchema: ManageQuestionCountOutputSchema,
  },
  async () => {
    currentQuestionCount++;
    return {
      questionCount: currentQuestionCount,
    };
  }
);
