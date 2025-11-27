'use server';

/**
 * @fileOverview AI-driven story event generator for "Street to Success".
 * This flow analyzes the player's current game state and generates a dynamic,
 * emergent story event if certain conditions are met, particularly for the
 * criminal career path.
 *
 * - generateStoryEvent - A function that generates a new story event.
 * - StoryEventInput - The input type for the story event generator.
 * - StoryEventOutput - The return type for the story event generator.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

export const StoryEventInputSchema = z.object({
  day: z.number().describe('Current day in the game.'),
  money: z.number().describe('Player\'s current money.'),
  factionRelations: z.object({
    bandits: z.number(),
    police: z.number(),
  }).describe('Player\'s reputation with factions.'),
  darkBusinessType: z.enum(['drugs', 'weapons']).describe('The type of the player\'s illegal business.'),
  darkBusinessInventory: z.number().describe('Current inventory of the illegal business.'),
  darkBusinessCouriers: z.number().describe('Number of couriers working for the player.'),
});
export type StoryEventInput = z.infer<typeof StoryEventInputSchema>;

export const StoryEventOutputSchema = z.object({
  shouldTrigger: z.boolean().describe('Whether a new story event should be triggered right now.'),
  eventName: z.string().optional().describe('The title of the generated event.'),
  eventDescription: z.string().optional().describe('The detailed description of the event, explaining the situation to the player.'),
  optionAText: z.string().optional().describe('The text for the player\'s first choice (Option A).'),
  optionBText: z.string().optional().describe('The text for the player\'s second choice (Option B).'),
});
export type StoryEventOutput = z.infer<typeof StoryEventOutputSchema>;


export async function generateStoryEvent(input: StoryEventInput): Promise<StoryEventOutput> {
  return generateStoryEventFlow(input);
}

const prompt = ai.definePrompt({
  name: 'storyEventPrompt',
  input: {schema: StoryEventInputSchema},
  output: {schema: StoryEventOutputSchema},
  prompt: `You are the Story-Master for the grim, text-based simulation game "Street to Success".
Your task is to analyze the player's current state and decide if a new, interesting story event should occur.

**Current Game State:**
- Day: {{{day}}}
- Player Money: \${{{money}}}
- Reputation with Bandits: {{{factionRelations.bandits}}}
- Reputation with Police: {{{factionRelations.police}}}
- Illegal Business Type: {{{darkBusinessType}}}
- Illegal Business Inventory: {{{darkBusinessInventory}}} units
- Illegal Business Couriers: {{{darkBusinessCouriers}}} people

**Your Goal:**
Based on the state, determine if a significant event should happen. Focus on the criminal path. A good trigger for an event is when the player's dark business becomes noticeably successful (e.g., more than 5 couriers and 5 inventory units).

**If conditions ARE met:**
- Set \`shouldTrigger\` to \`true\`.
- Create a compelling event called "An Offer from a Competitor".
- A representative from a rival gang has noticed the player's success and is making them an offer.
- The offer should be a choice between "cooperation" (e.g., paying a tribute for "protection" or a non-compete agreement) and "defiance".
- Write a detailed \`eventDescription\` that sets the scene. Make it feel like a real, tense encounter.
- Write two distinct choices for the player in \`optionAText\` and \`optionBText\`. Option A should be about accepting or negotiating the deal. Option B should be a clear rejection or a threat.

**If conditions are NOT met:**
- Set \`shouldTrigger\` to \`false\` and leave all other fields empty. Do not generate any event.

Make the event description and options flavorful and fitting for a crime-themed story.
`,
});

const generateStoryEventFlow = ai.defineFlow(
  {
    name: 'generateStoryEventFlow',
    inputSchema: StoryEventInputSchema,
    outputSchema: StoryEventOutputSchema,
  },
  async input => {
    // We only want to trigger this for established criminal players
    if (input.darkBusinessCouriers < 5 || input.darkBusinessInventory < 5 || input.factionRelations.bandits < 0) {
      return { shouldTrigger: false };
    }
  
    const {output} = await prompt(input);
    return output!;
  }
);
