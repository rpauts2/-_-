'use server';

/**
 * @fileOverview Provides AI-driven advice on how to handle random events in the game, 
 * considering player stats and potential outcomes.
 *
 * - adviseOnRandomEvent - A function that generates advice for a random event.
 * - AdviseOnRandomEventInput - The input type for the adviseOnRandomEvent function.
 * - AdviseOnRandomEventOutput - The return type for the adviseOnRandomEvent function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const AdviseOnRandomEventInputSchema = z.object({
  eventDescription: z.string().describe('The description of the random event.'),
  playerHealth: z.number().describe('The player character health (0-100).'),
  playerHunger: z.number().describe('The player character hunger level (0-100).'),
  playerHygiene: z.number().describe('The player character hygiene level (0-100).'),
  playerMoney: z.number().describe('The player character money.'),
  optionA: z.string().describe('The description of option A.'),
  optionB: z.string().describe('The description of option B.'),
});
export type AdviseOnRandomEventInput = z.infer<typeof AdviseOnRandomEventInputSchema>;

const AdviseOnRandomEventOutputSchema = z.object({
  advice: z.string().describe('AI-driven advice on the best course of action, considering player stats and potential outcomes.'),
  reasoning: z.string().describe('The reasoning behind the advice, explaining why the suggested option is better.'),
});
export type AdviseOnRandomEventOutput = z.infer<typeof AdviseOnRandomEventOutputSchema>;

export async function adviseOnRandomEvent(input: AdviseOnRandomEventInput): Promise<AdviseOnRandomEventOutput> {
  return adviseOnRandomEventFlow(input);
}

const prompt = ai.definePrompt({
  name: 'adviseOnRandomEventPrompt',
  input: {schema: AdviseOnRandomEventInputSchema},
  output: {schema: AdviseOnRandomEventOutputSchema},
  prompt: `You are an AI advisor in a text-based simulation game called "Street to Success". A player is facing a random event and needs your advice on the best course of action.

  Here's the situation:
  Event: {{{eventDescription}}}

  The player's current stats are:
  - Health: {{{playerHealth}}}
  - Hunger: {{{playerHunger}}}
  - Hygiene: {{{playerHygiene}}}
  - Money: {{{playerMoney}}}

  The player has two options:
  A: {{{optionA}}}
  B: {{{optionB}}}

  Analyze the situation and provide advice on which option is better, considering the player's stats and the potential outcomes of each option. Explain your reasoning.
  Consider these principles:
  - Prioritize survival: If the player's health or hunger is low, prioritize options that improve those stats, even if it means sacrificing other benefits.
  - Hygiene matters: High hygiene improves success in resource gathering. Don't risk hygiene if it is high.
  - Money is important, but not everything: Only prioritize money if there is no considerable risk to hunger, health, or hygiene.
`,
});

const adviseOnRandomEventFlow = ai.defineFlow(
  {
    name: 'adviseOnRandomEventFlow',
    inputSchema: AdviseOnRandomEventInputSchema,
    outputSchema: AdviseOnRandomEventOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
