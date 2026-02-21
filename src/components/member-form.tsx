'use client';

import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useTransition, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { CalendarIcon } from 'lucide-react';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';

import { Button } from '@/components/ui/button';
import { Form, FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Calendar } from '@/components/ui/calendar';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { useToast } from '@/hooks/use-toast';
import { createMember, updateMember } from '@/lib/actions';
import { cn } from '@/lib/utils';
import { memberStatuses, type Member, type Church } from '@/lib/definitions';

const formSchema = z.object({
  name: z.string().min(2, 'El nombre debe tener al menos 2 caracteres.'),
  email: z.string().email('Por favor, introduce un email válido.'),
  phone: z.string().min(5, 'Por favor, introduce un número de teléfono válido.'),
  address: z.string().min(5, 'Por favor, introduce una dirección válida.'),
  joinDate: z.date({ required_error: 'La fecha de ingreso es obligatoria.' }),
  birthDate: z.date({ required_error: 'La fecha de nacimiento es obligatoria.' }),
  churchId: z.string({ required_error: "La iglesia es obligatoria." }).min(1, "Debes seleccionar una iglesia."),
  status: z.enum(memberStatuses, { required_error: 'El estatus es obligatorio.' }),
  contactPersonName: z.string().optional(),
  contactPersonEmail: z.string().email({ message: 'Por favor, introduce un email de contacto válido.' }).optional().or(z.literal('')),
});

type MemberFormData = z.infer<typeof formSchema>;

interface MemberFormProps {
  member?: Member;
  churches: Church[];
}

export default function MemberForm({ member, churches }: MemberFormProps) {
  const [isPending, startTransition] = useTransition();
  const router = useRouter();
  const { toast } = useToast();

  const form = useForm<MemberFormData>({
    resolver: zodResolver(formSchema),
    defaultValues: member
      ? { ...member, joinDate: new Date(member.joinDate), birthDate: new Date(member.birthDate), contactPersonName: member.contactPersonName ?? '', contactPersonEmail: member.contactPersonEmail ?? '' }
      : {
          name: '',
          email: '',
          phone: '',
          address: '',
          churchId: '',
          status: 'Nuevo Creyente',
          contactPersonName: '',
          contactPersonEmail: '',
        },
  });

  useEffect(() => {
    if (!member) {
      form.reset({
        name: '',
        email: '',
        phone: '',
        address: '',
        joinDate: new Date(),
        birthDate: new Date(),
        churchId: '',
        status: 'Nuevo Creyente',
        contactPersonName: '',
        contactPersonEmail: '',
      });
    }
  }, [form, member]);

  const onSubmit = (data: MemberFormData) => {
    const formData = new FormData();
    formData.append('name', data.name);
    formData.append('email', data.email);
    formData.append('phone', data.phone);
    formData.append('address', data.address);
    formData.append('joinDate', data.joinDate.toISOString());
    formData.append('birthDate', data.birthDate.toISOString());
    if (data.contactPersonName) {
        formData.append('contactPersonName', data.contactPersonName);
    }
    if (data.contactPersonEmail) {
        formData.append('contactPersonEmail', data.contactPersonEmail);
    }
    formData.append('churchId', data.churchId);
    formData.append('status', data.status);
    
    startTransition(async () => {
      const action = member ? updateMember(member.id, formData) : createMember(formData);
      const result = await action;

      if (result.success) {
        toast({
          title: member ? 'Perfil Actualizado' : 'Miembro Creado',
          description: result.message,
        });
        router.push('/');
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
      <form onSubmit={form.handleSubmit(onSubmit)}>
        <Card>
            <CardHeader>
                <CardTitle>Información del Miembro</CardTitle>
                <CardDescription>Introduce los datos personales y de contacto del miembro.</CardDescription>
            </CardHeader>
          <CardContent className="space-y-6">
            <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
              <FormField
                control={form.control}
                name="name"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Nombre Completo</FormLabel>
                    <FormControl>
                      <Input placeholder="Juan Pérez" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="email"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Dirección de Email</FormLabel>
                    <FormControl>
                      <Input placeholder="juan.perez@ejemplo.com" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
            <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
              <FormField
                control={form.control}
                name="phone"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Número de Teléfono</FormLabel>
                    <FormControl>
                      <Input placeholder="555-123-4567" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="address"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Dirección</FormLabel>
                    <FormControl>
                      <Input placeholder="Calle Principal 123, Cualquierpueblo, USA" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
             <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
                <FormField
                    control={form.control}
                    name="contactPersonName"
                    render={({ field }) => (
                    <FormItem>
                        <FormLabel>Nombre de Persona de Contacto</FormLabel>
                        <FormControl>
                        <Input placeholder="Jane Doe" {...field} />
                        </FormControl>
                        <FormMessage />
                    </FormItem>
                    )}
                />
                <FormField
                    control={form.control}
                    name="contactPersonEmail"
                    render={({ field }) => (
                    <FormItem>
                        <FormLabel>Email de Persona de Contacto</FormLabel>
                        <FormControl>
                        <Input placeholder="jane.doe@ejemplo.com" {...field} />
                        </FormControl>
                        <FormMessage />
                    </FormItem>
                    )}
                />
            </div>
            <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
              <FormField
                control={form.control}
                name="birthDate"
                render={({ field }) => (
                  <FormItem className="flex flex-col">
                    <FormLabel>Fecha de Nacimiento</FormLabel>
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
                          disabled={(date) => date > new Date() || date < new Date('1900-01-01')}
                          initialFocus
                        />
                      </PopoverContent>
                    </Popover>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="joinDate"
                render={({ field }) => (
                  <FormItem className="flex flex-col">
                    <FormLabel>Fecha de Ingreso</FormLabel>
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
                          disabled={(date) => date > new Date() || date < new Date('1900-01-01')}
                          initialFocus
                        />
                      </PopoverContent>
                    </Popover>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
            <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
              <FormField
                control={form.control}
                name="churchId"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Iglesia</FormLabel>
                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Asignar a una iglesia" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {churches.map((church) => (
                          <SelectItem key={church.id} value={church.id}>
                            {church.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormDescription>La iglesia a la que pertenece el miembro.</FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="status"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Estatus</FormLabel>
                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Selecciona un estatus" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {memberStatuses.map((status) => (
                          <SelectItem key={status} value={status}>
                            {status}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormDescription>El rol o estatus actual del miembro en el centro.</FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
            <div className="flex flex-col-reverse gap-2 pt-4 sm:flex-row sm:justify-end">
              <Button type="button" variant="outline" onClick={() => router.back()}>
                Cancelar
              </Button>
              <Button type="submit" disabled={isPending}>
                {isPending ? (member ? 'Guardando...' : 'Creando...') : member ? 'Guardar Cambios' : 'Crear Miembro'}
              </Button>
            </div>
          </CardContent>
        </Card>
      </form>
    </Form>
  );
}
