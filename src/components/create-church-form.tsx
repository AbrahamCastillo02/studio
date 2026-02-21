'use client'

import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useTransition, useRef } from 'react';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { createChurch } from '@/lib/actions';
import { useToast } from '@/hooks/use-toast';

const churchSchema = z.object({
  name: z.string().min(3, { message: "El nombre de la iglesia debe tener al menos 3 caracteres." }),
});

type ChurchFormData = z.infer<typeof churchSchema>;

interface CreateChurchFormProps {
  onFinished?: () => void;
}

export default function CreateChurchForm({ onFinished }: CreateChurchFormProps) {
    const [isPending, startTransition] = useTransition();
    const { toast } = useToast();
    const formRef = useRef<HTMLFormElement>(null);
    
    const form = useForm<ChurchFormData>({
        resolver: zodResolver(churchSchema),
        defaultValues: { name: '' },
    });

    const onSubmit = (data: ChurchFormData) => {
        const formData = new FormData();
        formData.append('name', data.name);
        
        startTransition(async () => {
            const result = await createChurch(formData);
            if (result.success) {
                toast({ title: "Iglesia Creada", description: `La iglesia ${data.name} ha sido añadida.` });
                form.reset();
                onFinished?.();
            } else {
                toast({ variant: 'destructive', title: "Error", description: result.message });
            }
        });
    }

    return (
        <Form {...form}>
            <form ref={formRef} onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                <FormField
                    control={form.control}
                    name="name"
                    render={({ field }) => (
                        <FormItem>
                            <FormLabel>Nombre de la Iglesia</FormLabel>
                            <FormControl>
                                <Input placeholder="p. ej., Bolivar, Venezuela" {...field} />
                            </FormControl>
                            <FormMessage />
                        </FormItem>
                    )}
                />
                <Button type="submit" disabled={isPending} className="w-full">
                    {isPending ? 'Creando...' : 'Crear Iglesia'}
                </Button>
            </form>
        </Form>
    )
}
