'use client'

import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useTransition, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { createFamily } from '@/lib/actions';
import { useToast } from '@/hooks/use-toast';

const familySchema = z.object({
  name: z.string().min(3, { message: "El nombre de la familia debe tener al menos 3 caracteres." }),
});

type FamilyFormData = z.infer<typeof familySchema>;

export default function CreateFamilyForm() {
    const [isPending, startTransition] = useTransition();
    const { toast } = useToast();
    const formRef = useRef<HTMLFormElement>(null);
    const router = useRouter();
    
    const form = useForm<FamilyFormData>({
        resolver: zodResolver(familySchema),
        defaultValues: { name: '' },
    });

    const onSubmit = (data: FamilyFormData) => {
        const formData = new FormData();
        formData.append('name', data.name);
        
        startTransition(async () => {
            const result = await createFamily(formData);
            if (result.success) {
                toast({ title: "Familia Creada", description: `La familia ${data.name} ha sido añadida.` });
                form.reset();
                router.refresh();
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
                            <FormLabel>Nombre de la Familia</FormLabel>
                            <FormControl>
                                <Input placeholder="p. ej., La Familia Pérez" {...field} />
                            </FormControl>
                            <FormMessage />
                        </FormItem>
                    )}
                />
                <Button type="submit" disabled={isPending} className="w-full">
                    {isPending ? 'Creando...' : 'Crear Familia'}
                </Button>
            </form>
        </Form>
    )
}
