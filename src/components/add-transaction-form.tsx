'use client';

import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useTransition, useEffect } from 'react';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';
import { CalendarIcon, DollarSign, PenSquare } from 'lucide-react';

import { Button } from '@/components/ui/button';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Calendar } from '@/components/ui/calendar';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { useToast } from '@/hooks/use-toast';
import { createTransaction } from '@/lib/actions';
import { cn } from '@/lib/utils';
import { transactionTypes, transactionCategories, type Church } from '@/lib/definitions';

const formSchema = z.object({
  description: z.string().min(3, 'La descripción debe tener al menos 3 caracteres.'),
  amount: z.coerce.number().positive('El monto debe ser un número positivo.'),
  type: z.enum(transactionTypes, { required_error: 'Debes seleccionar un tipo.' }),
  category: z.enum(transactionCategories, { required_error: 'Debes seleccionar una categoría.' }),
  date: z.date({ required_error: 'La fecha es obligatoria.' }),
});

type TransactionFormData = z.infer<typeof formSchema>;

interface AddTransactionFormProps {
  church: Church;
  onFinished: () => void;
}

export default function AddTransactionForm({ church, onFinished }: AddTransactionFormProps) {
  const [isPending, startTransition] = useTransition();
  const { toast } = useToast();

  const form = useForm<TransactionFormData>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      description: '',
      amount: '' as any,
      type: 'Ingreso',
    },
  });

  useEffect(() => {
    // Set default values once the component has mounted on the client
    form.reset({
      description: '',
      amount: '' as any,
      type: 'Ingreso',
      date: new Date(),
    });
  }, [form]);

  const onSubmit = (data: TransactionFormData) => {
    const formData = new FormData();
    formData.append('description', data.description);
    formData.append('amount', String(data.amount));
    formData.append('type', data.type);
    formData.append('category', data.category);
    formData.append('date', data.date.toISOString());
    
    startTransition(async () => {
      const result = await createTransaction(church.id, formData);

      if (result.success) {
        toast({
          title: 'Transacción Creada',
          description: result.message,
        });
        form.reset();
        onFinished(); // Close dialog
      } else {
        toast({
          variant: 'destructive',
          title: 'Ocurrió un error',
          description: result.message,
        });
      }
    });
  };

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
        <FormField
          control={form.control}
          name="type"
          render={({ field }) => (
            <FormItem className="space-y-3">
              <FormLabel>Tipo de Transacción</FormLabel>
              <FormControl>
                <RadioGroup
                  onValueChange={field.onChange}
                  defaultValue={field.value}
                  className="flex space-x-4"
                >
                  <FormItem className="flex items-center space-x-2 space-y-0">
                    <FormControl>
                      <RadioGroupItem value="Ingreso" />
                    </FormControl>
                    <FormLabel className="font-normal">Ingreso</FormLabel>
                  </FormItem>
                  <FormItem className="flex items-center space-x-2 space-y-0">
                    <FormControl>
                      <RadioGroupItem value="Egreso" />
                    </FormControl>
                    <FormLabel className="font-normal">Egreso</FormLabel>
                  </FormItem>
                </RadioGroup>
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <FormField
                control={form.control}
                name="amount"
                render={({ field }) => (
                <FormItem>
                    <FormLabel>Monto</FormLabel>
                    <FormControl>
                        <div className="relative">
                            <DollarSign className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                            <Input type="number" step="0.01" placeholder="0.00" className="pl-8" {...field} />
                        </div>
                    </FormControl>
                    <FormMessage />
                </FormItem>
                )}
            />
            <FormField
                control={form.control}
                name="date"
                render={({ field }) => (
                  <FormItem className="flex flex-col">
                    <FormLabel>Fecha</FormLabel>
                    <Popover>
                      <PopoverTrigger asChild>
                        <FormControl>
                          <Button
                            variant={'outline'}
                            className={cn('pl-3 text-left font-normal', !field.value && 'text-muted-foreground')}
                          >
                            {field.value ? format(field.value, 'PPP', { locale: es }) : <span>Elige una fecha</span>}
                            <CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
                          </Button>
                        </FormControl>
                      </PopoverTrigger>
                      <PopoverContent className="w-auto p-0" align="start">
                        <Calendar
                          locale={es}
                          mode="single"
                          selected={field.value}
                          onSelect={field.onChange}
                          disabled={(date) => date > new Date()}
                          initialFocus
                        />
                      </PopoverContent>
                    </Popover>
                    <FormMessage />
                  </FormItem>
                )}
              />
        </div>
        <FormField
          control={form.control}
          name="category"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Categoría</FormLabel>
              <Select onValueChange={field.onChange} defaultValue={field.value}>
                <FormControl>
                  <SelectTrigger>
                    <SelectValue placeholder="Selecciona una categoría" />
                  </SelectTrigger>
                </FormControl>
                <SelectContent>
                  {transactionCategories.map((category) => (
                    <SelectItem key={category} value={category}>
                      {category}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="description"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Descripción</FormLabel>
              <FormControl>
                <div className="relative">
                    <PenSquare className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                    <Input placeholder="p. ej., Ofrenda dominical, pago de luz, etc." className="pl-8" {...field} />
                </div>
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <div className="flex flex-col-reverse gap-2 pt-4 sm:flex-row sm:justify-end">
            <Button type="button" variant="outline" onClick={onFinished}>
                Cancelar
            </Button>
            <Button type="submit" disabled={isPending}>
                {isPending ? 'Guardando...' : 'Guardar Transacción'}
            </Button>
        </div>
      </form>
    </Form>
  );
}
