'use server';

/**
 * @fileOverview A personalized first aid instructions AI agent.
 *
 * - getPersonalizedFirstAidInstructions - A function that returns personalized first aid instructions.
 * - PersonalizedFirstAidInstructionsInput - The input type for the getPersonalizedFirstAidInstructions function.
 * - PersonalizedFirstAidInstructionsOutput - The return type for the getPersonalizedFirstAidInstructions function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const PersonalizedFirstAidInstructionsInputSchema = z.object({
  accidentType: z
    .string()
    .describe("The type of accident that occurred (e.g., burn, cut, choking)."),
  ageGroup: z
    .string()
    .describe("The age group of the person (e.g., infant, child, teenager, adult, elderly)."),
  healthFactors: z
    .string()
    .describe("Any relevant health conditions (e.g., diabetes, asthma, heart condition, pregnancy, none, other)."),
});
export type PersonalizedFirstAidInstructionsInput = z.infer<
  typeof PersonalizedFirstAidInstructionsInputSchema
>;

const PersonalizedFirstAidInstructionsOutputSchema = z.object({
  instructions: z
    .string()
    .describe("Step-by-step first aid treatment instructions."),
  emergencyWarning: z
    .string()
    .optional()
    .describe("A warning message if immediate medical attention is required."),
});
export type PersonalizedFirstAidInstructionsOutput = z.infer<
  typeof PersonalizedFirstAidInstructionsOutputSchema
>;

export async function getPersonalizedFirstAidInstructions(
  input: PersonalizedFirstAidInstructionsInput
): Promise<PersonalizedFirstAidInstructionsOutput> {
  return personalizedFirstAidInstructionsFlow(input);
}

const prompt = ai.definePrompt({
  name: 'personalizedFirstAidInstructionsPrompt',
  input: {schema: PersonalizedFirstAidInstructionsInputSchema},
  output: {schema: PersonalizedFirstAidInstructionsOutputSchema},
  prompt: `You are a medical-first-aid guidance assistant. Provide clear, step-by-step first aid treatment instructions based on the user’s accident type, age group, and health conditions. Always include safety warnings and encourage calling emergency services if the condition is severe.

The patient has experienced a {{{accidentType}}}.  
Age group: {{{ageGroup}}}.  
Health factors: {{{healthFactors}}}.  

Give step-by-step first aid treatment instructions that are:
1.  Tailored to the accident type.
2.  Safe and appropriate for the given age group.
3.  Adjusted for the listed health factors.
4.  Clear, short, and actionable (avoid medical jargon).
5.  Include emergency warning if immediate medical attention is required.`,
});

const personalizedFirstAidInstructionsFlow = ai.defineFlow(
  {
    name: 'personalizedFirstAidInstructionsFlow',
    inputSchema: PersonalizedFirstAidInstructionsInputSchema,
    outputSchema: PersonalizedFirstAidInstructionsOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
