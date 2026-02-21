'use server';
/**
 * @fileOverview A Genkit flow for generating personalized welcome messages for new church members.
 *
 * - generatePersonalizedWelcomeMessage - A function that handles the message generation process.
 * - GenerateWelcomeMessageInput - The input type for the generatePersonalizedWelcomeMessage function.
 * - GenerateWelcomeMessageOutput - The return type for the generatePersonalizedWelcomeMessage function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

// Input Schema
const GenerateWelcomeMessageInputSchema = z.object({
  memberName: z.string().describe("The full name of the new church member."),
  joinDate: z.string().describe("The date the member joined the church, e.g., 'January 15, 2024'."),
  churchName: z.string().describe("The name of the church."),
  customMessageElements: z.string().optional().describe("Any additional custom details or personalization elements to include in the message."),
  templateStyle: z.enum(['warm', 'formal', 'brief']).describe("The desired tone and style of the welcome message.")
});
export type GenerateWelcomeMessageInput = z.infer<typeof GenerateWelcomeMessageInputSchema>;

// Output Schema
const GenerateWelcomeMessageOutputSchema = z.object({
  welcomeMessage: z.string().describe("The generated personalized welcome message.")
});
export type GenerateWelcomeMessageOutput = z.infer<typeof GenerateWelcomeMessageOutputSchema>;

// Prompt definition
const generateWelcomeMessagePrompt = ai.definePrompt({
  name: 'generateWelcomeMessagePrompt',
  input: {schema: GenerateWelcomeMessageInputSchema},
  output: {schema: GenerateWelcomeMessageOutputSchema},
  prompt: `You are an AI assistant designed to help church administrators generate warm and personalized welcome messages for new members.
Your goal is to create a friendly, inviting, and consistent message that reflects the {{churchName}}'s welcoming spirit.

Generate a welcome message for a new member named {{{memberName}}} who joined the church on {{{joinDate}}}.

Consider the following details for personalization:
{{#if customMessageElements}}
Additional details: {{{customMessageElements}}}
{{/if}}

The message should adopt a {{{templateStyle}}} tone.

Start the message with a warm greeting and officially welcome them to the church family.
Mention the church name.
Encourage them to get involved and feel at home.
End with a warm closing.
The message should be professional yet heartfelt.
Format the output as a JSON object with a single key 'welcomeMessage' containing the generated text.`
});

// Flow definition
const generatePersonalizedWelcomeMessageFlow = ai.defineFlow(
  {
    name: 'generatePersonalizedWelcomeMessageFlow',
    inputSchema: GenerateWelcomeMessageInputSchema,
    outputSchema: GenerateWelcomeMessageOutputSchema,
  },
  async (input) => {
    const {output} = await generateWelcomeMessagePrompt(input);
    if (!output) {
      throw new Error('Failed to generate welcome message.');
    }
    return output;
  }
);

// Wrapper function
export async function generatePersonalizedWelcomeMessage(
  input: GenerateWelcomeMessageInput
): Promise<GenerateWelcomeMessageOutput> {
  return generatePersonalizedWelcomeMessageFlow(input);
}
