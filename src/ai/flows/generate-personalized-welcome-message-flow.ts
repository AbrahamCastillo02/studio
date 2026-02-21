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
  memberName: z.string().describe("El nombre completo del nuevo miembro de la iglesia."),
  joinDate: z.string().describe("La fecha en que el miembro se unió a la iglesia, p. ej., '15 de enero de 2024'."),
  churchName: z.string().describe("El nombre de la iglesia."),
  customMessageElements: z.string().optional().describe("Cualquier detalle personalizado adicional o elementos a incluir en el mensaje."),
  templateStyle: z.enum(['cálido', 'formal', 'breve']).describe("El tono y estilo deseado para el mensaje de bienvenida.")
});
export type GenerateWelcomeMessageInput = z.infer<typeof GenerateWelcomeMessageInputSchema>;

// Output Schema
const GenerateWelcomeMessageOutputSchema = z.object({
  welcomeMessage: z.string().describe("El mensaje de bienvenida personalizado generado.")
});
export type GenerateWelcomeMessageOutput = z.infer<typeof GenerateWelcomeMessageOutputSchema>;

// Prompt definition
const generateWelcomeMessagePrompt = ai.definePrompt({
  name: 'generateWelcomeMessagePrompt',
  input: {schema: GenerateWelcomeMessageInputSchema},
  output: {schema: GenerateWelcomeMessageOutputSchema},
  prompt: `Eres un asistente de IA diseñado para ayudar a los administradores de la iglesia a generar mensajes de bienvenida cálidos y personalizados para los nuevos miembros.
Tu objetivo es crear un mensaje amigable, acogedor y consistente que refleje el espíritu de bienvenida de {{churchName}}.

Genera un mensaje de bienvenida para un nuevo miembro llamado {{{memberName}}} que se unió a la iglesia el {{{joinDate}}}.

Considera los siguientes detalles para la personalización:
{{#if customMessageElements}}
Detalles adicionales: {{{customMessageElements}}}
{{/if}}

El mensaje debe adoptar un tono {{{templateStyle}}}.

Comienza el mensaje con un cálido saludo y dales la bienvenida oficialmente a la familia de la iglesia.
Menciona el nombre de la iglesia.
Anímalos a involucrarse y a sentirse como en casa.
Termina con una cálida despedida.
El mensaje debe ser profesional pero sincero.
Formatea la salida como un objeto JSON con una única clave 'welcomeMessage' que contenga el texto generado.`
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
      throw new Error('No se pudo generar el mensaje de bienvenida.');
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
