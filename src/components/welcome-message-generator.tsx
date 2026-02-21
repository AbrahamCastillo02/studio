"use client";

import { useState, useTransition } from 'react';
import { Copy, Sparkles, Wand2 } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';

import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/hooks/use-toast';
import { generatePersonalizedWelcomeMessage } from '@/ai/flows/generate-personalized-welcome-message-flow';
import type { Member } from '@/lib/definitions';
import { Skeleton } from './ui/skeleton';

interface WelcomeMessageGeneratorProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  member: Member;
}

const formSchema = z.object({
  templateStyle: z.enum(['cálido', 'formal', 'breve']),
  customMessageElements: z.string().optional(),
});

type FormData = z.infer<typeof formSchema>;

export function WelcomeMessageGenerator({ open, onOpenChange, member }: WelcomeMessageGeneratorProps) {
  const [generatedMessage, setGeneratedMessage] = useState<string>('');
  const [isPending, startTransition] = useTransition();
  const { toast } = useToast();

  const form = useForm<FormData>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      templateStyle: 'cálido',
      customMessageElements: '',
    },
  });

  const handleGenerateMessage = (data: FormData) => {
    setGeneratedMessage('');
    startTransition(async () => {
      try {
        const result = await generatePersonalizedWelcomeMessage({
          memberName: member.name,
          joinDate: format(new Date(member.joinDate), 'd MMMM, yyyy', { locale: es }),
          churchName: 'Centro de Restauracion Puerta del Cielo',
          templateStyle: data.templateStyle,
          customMessageElements: data.customMessageElements,
        });
        setGeneratedMessage(result.welcomeMessage);
      } catch (error) {
        console.error('Failed to generate welcome message:', error);
        toast({
          variant: 'destructive',
          title: 'Falló la Generación',
          description: 'No se pudo generar un mensaje de bienvenida. Por favor, inténtalo de nuevo.',
        });
      }
    });
  };
  
  const handleCopyToClipboard = () => {
    navigator.clipboard.writeText(generatedMessage);
    toast({
      title: 'Copiado al Portapapeles',
      description: 'El mensaje de bienvenida ha sido copiado.',
    });
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[600px]">
        <DialogHeader>
          <DialogTitle className="font-headline flex items-center gap-2 text-2xl">
            <Sparkles className="h-6 w-6 text-primary" />
            Generador de Mensajes de Bienvenida con IA
          </DialogTitle>
          <DialogDescription>
            Crea un mensaje de bienvenida personalizado para {member.name}.
          </DialogDescription>
        </DialogHeader>
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          <Form {...form}>
            <form onSubmit={form.handleSubmit(handleGenerateMessage)} className="space-y-6">
              <FormField
                control={form.control}
                name="templateStyle"
                render={({ field }) => (
                  <FormItem className="space-y-3">
                    <FormLabel>Tono del Mensaje</FormLabel>
                    <FormControl>
                      <RadioGroup
                        onValueChange={field.onChange}
                        defaultValue={field.value}
                        className="flex flex-col space-y-1"
                      >
                        <FormItem className="flex items-center space-x-3 space-y-0">
                          <FormControl>
                            <RadioGroupItem value="cálido" />
                          </FormControl>
                          <FormLabel className="font-normal">Cálido y Amigable</FormLabel>
                        </FormItem>
                        <FormItem className="flex items-center space-x-3 space-y-0">
                          <FormControl>
                            <RadioGroupItem value="formal" />
                          </FormControl>
                          <FormLabel className="font-normal">Formal y Oficial</FormLabel>
                        </FormItem>
                        <FormItem className="flex items-center space-x-3 space-y-0">
                          <FormControl>
                            <RadioGroupItem value="breve" />
                          </FormControl>
                          <FormLabel className="font-normal">Breve y Conciso</FormLabel>
                        </FormItem>
                      </RadioGroup>
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="customMessageElements"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Detalles Adicionales</FormLabel>
                    <FormControl>
                      <Textarea
                        placeholder="p. ej., Mencionar su interés en el grupo de jóvenes..."
                        className="resize-none"
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <Button type="submit" disabled={isPending} className="w-full">
                {isPending ? 'Generando...' : <><Wand2 className="mr-2 h-4 w-4" /> Generar Mensaje</>}
              </Button>
            </form>
          </Form>

          <div className="space-y-4">
            <FormLabel>Mensaje Generado</FormLabel>
            <div className="relative">
              <Textarea
                readOnly
                value={generatedMessage}
                placeholder="Tu mensaje de bienvenida generado aparecerá aquí..."
                className="h-[260px] resize-none pr-10"
              />
              {generatedMessage && (
                 <Button variant="ghost" size="icon" className="absolute right-1 top-1 h-8 w-8 text-muted-foreground" onClick={handleCopyToClipboard}>
                    <Copy className="h-4 w-4" />
                 </Button>
              )}
              {isPending && (
                <div className="absolute inset-0 space-y-2 rounded-md bg-background/80 p-4 backdrop-blur-sm">
                    <Skeleton className="h-4 w-5/6"/>
                    <Skeleton className="h-4 w-full"/>
                    <Skeleton className="h-4 w-4/5"/>
                    <Skeleton className="h-4 w-full"/>
                    <Skeleton className="h-4 w-2/3"/>
                </div>
              )}
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
