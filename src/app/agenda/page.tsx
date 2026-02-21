'use client';

import { useState, useEffect, useMemo, useTransition } from 'react';
import { format, parseISO } from 'date-fns';
import { es } from 'date-fns/locale';
import { Calendar as CalendarIcon, PlusCircle, Building, MoreHorizontal } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Calendar } from '@/components/ui/calendar';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuTrigger,
  DropdownMenuSeparator,
} from '@/components/ui/dropdown-menu';
import { Skeleton } from '@/components/ui/skeleton';
import { getChurches, getEvents } from '@/lib/data';
import { deleteEvent } from '@/lib/actions';
import type { Church, Event } from '@/lib/definitions';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import CreateChurchForm from '@/components/create-church-form';
import AddEventForm from '@/components/add-event-form';
import EditEventForm from '@/components/edit-event-form';
import { useToast } from '@/hooks/use-toast';

export default function AgendaPage() {
  const [churches, setChurches] = useState<Church[]>([]);
  const [events, setEvents] = useState<Event[]>([]);
  const [selectedChurch, setSelectedChurch] = useState<Church | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedDate, setSelectedDate] = useState<Date | undefined>(new Date());
  const [dataVersion, setDataVersion] = useState(0);

  const [isAddChurchOpen, setIsAddChurchOpen] = useState(false);
  const [isAddEventOpen, setIsAddEventOpen] = useState(false);
  const [isEditEventOpen, setIsEditEventOpen] = useState(false);
  const [eventToEdit, setEventToEdit] = useState<Event | null>(null);
  const [isDeleteAlertOpen, setIsDeleteAlertOpen] = useState(false);
  const [eventToDelete, setEventToDelete] = useState<Event | null>(null);

  const [isDeletePending, startDeleteTransition] = useTransition();
  const { toast } = useToast();

  useEffect(() => {
    async function fetchData() {
      setIsLoading(true);
      try {
        const [churchData, eventData] = await Promise.all([getChurches(), getEvents()]);
        setChurches(churchData);
        setEvents(eventData);

        if (selectedChurch) {
          if (!churchData.some(c => c.id === selectedChurch.id)) {
            setSelectedChurch(churchData.length > 0 ? churchData[0] : null);
          }
        } else if (churchData.length > 0) {
          setSelectedChurch(churchData[0]);
        }
      } catch (error) {
        console.error('Failed to fetch data:', error);
      } finally {
        setIsLoading(false);
      }
    }
    fetchData();
  }, [dataVersion]);

  const refreshData = () => setDataVersion(v => v + 1);

  const handleChurchAdded = () => {
    setIsAddChurchOpen(false);
    refreshData();
  };

  const handleEventAdded = () => {
    setIsAddEventOpen(false);
    refreshData();
  };

  const handleEventEdited = () => {
    setIsEditEventOpen(false);
    setEventToEdit(null);
    refreshData();
  };

  const openEditDialog = (event: Event) => {
    setEventToEdit(event);
    setIsEditEventOpen(true);
  };

  const openDeleteAlert = (event: Event) => {
    setEventToDelete(event);
    setIsDeleteAlertOpen(true);
  };

  const handleDeleteEvent = () => {
    if (!eventToDelete) return;

    startDeleteTransition(async () => {
      const result = await deleteEvent(eventToDelete.id);
      if (result.success) {
        toast({
          title: 'Evento Eliminado',
          description: result.message,
        });
        refreshData();
        setIsDeleteAlertOpen(false);
        setEventToDelete(null);
      } else {
        toast({
          variant: 'destructive',
          title: 'Ocurrió un error',
          description: result.message,
        });
      }
    });
  };

  const churchEvents = useMemo(() => {
    if (!selectedChurch) return [];
    return events
      .filter(e => e.churchId === selectedChurch.id)
      .sort((a, b) => parseISO(a.date).getTime() - parseISO(b.date).getTime());
  }, [events, selectedChurch]);

  const eventDays = useMemo(() => churchEvents.map(event => parseISO(event.date)), [churchEvents]);

  const upcomingEvents = useMemo(() => {
    const today = new Date();
    today.setHours(0, 0, 0, 0); // Start of today
    return churchEvents.filter(event => parseISO(event.date) >= today);
  }, [churchEvents]);

  if (isLoading) {
    return (
      <div className="flex flex-1 flex-col gap-4 p-4 md:gap-8 md:p-6">
        <div className="flex items-center">
          <div>
            <Skeleton className="h-9 w-48" />
            <Skeleton className="mt-2 h-5 w-72" />
          </div>
          <div className="ml-auto flex items-center gap-2">
            <Skeleton className="h-10 w-44" />
          </div>
        </div>
        <Card>
          <CardHeader>
            <Skeleton className="h-6 w-1/4" />
            <Skeleton className="h-4 w-2/5" />
          </CardHeader>
          <CardContent>
            <Skeleton className="h-64 w-full" />
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <>
      <div className="flex flex-1 flex-col gap-6 p-4 md:gap-8 md:p-6">
        <div className="flex flex-col items-start gap-4 md:flex-row md:items-center md:justify-between">
          <div>
            <h1 className="font-headline text-3xl font-semibold tracking-tight">Agenda y Eventos</h1>
            <p className="text-muted-foreground">Calendario de actividades y eventos de la iglesia.</p>
          </div>
          <div className="flex items-center gap-2">
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="outline" className="w-full md:w-[280px] justify-between">
                  <span>{selectedChurch ? `${selectedChurch.name}` : 'Selecciona la Iglesia'}</span>
                  <Building className="ml-2 h-4 w-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-[280px]">
                <DropdownMenuLabel>Ubicaciones de la Iglesia</DropdownMenuLabel>
                <DropdownMenuSeparator />
                {churches.map(church => (
                  <DropdownMenuItem key={church.id} onSelect={() => setSelectedChurch(church)}>
                    {church.name}
                  </DropdownMenuItem>
                ))}
                <DropdownMenuSeparator />
                <DropdownMenuItem onSelect={() => setIsAddChurchOpen(true)}>
                  <PlusCircle className="mr-2 h-4 w-4" />
                  Añadir Iglesia
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
            {selectedChurch && (
              <Button onClick={() => setIsAddEventOpen(true)}>
                <PlusCircle className="mr-2 h-4 w-4" />
                Añadir Evento
              </Button>
            )}
          </div>
        </div>

        {selectedChurch ? (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            <Card className="lg:col-span-2">
              <CardHeader>
                <CardTitle>Calendario de Eventos</CardTitle>
                <CardDescription>Eventos programados para {selectedChurch.name}.</CardDescription>
              </CardHeader>
              <CardContent className="flex justify-center">
                <Calendar
                  mode="single"
                  selected={selectedDate}
                  onSelect={setSelectedDate}
                  modifiers={{ events: eventDays }}
                  modifiersClassNames={{
                    events: 'bg-primary/20 text-primary-foreground rounded-full',
                  }}
                  className="rounded-md border"
                  locale={es}
                />
              </CardContent>
            </Card>

            <Card className="lg:col-span-1">
              <CardHeader>
                <CardTitle>Próximos Eventos</CardTitle>
                <CardDescription>Lo que viene en las próximas semanas.</CardDescription>
              </CardHeader>
              <CardContent>
                {upcomingEvents.length > 0 ? (
                  <ul className="space-y-4">
                    {upcomingEvents.slice(0, 5).map(event => (
                      <li key={event.id} className="group flex items-start gap-4">
                        <div className="flex-shrink-0 text-center">
                          <div className="text-sm font-bold uppercase text-primary">
                            {format(parseISO(event.date), 'MMM', { locale: es })}
                          </div>
                          <div className="text-2xl font-bold">{format(parseISO(event.date), 'dd')}</div>
                        </div>
                        <div className="flex-1">
                          <h4 className="font-semibold">{event.title}</h4>
                          <p className="text-sm text-muted-foreground">{event.description}</p>
                        </div>
                        <div className="opacity-0 transition-opacity group-hover:opacity-100">
                          <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                              <Button size="icon" variant="ghost">
                                <MoreHorizontal className="h-4 w-4" />
                                <span className="sr-only">Abrir menú</span>
                              </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end">
                              <DropdownMenuLabel>Acciones</DropdownMenuLabel>
                              <DropdownMenuItem onSelect={() => openEditDialog(event)}>Editar</DropdownMenuItem>
                              <DropdownMenuItem
                                onSelect={() => openDeleteAlert(event)}
                                className="text-destructive focus:text-destructive"
                              >
                                Eliminar
                              </DropdownMenuItem>
                            </DropdownMenuContent>
                          </DropdownMenu>
                        </div>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <div className="flex h-full flex-col items-center justify-center text-center text-muted-foreground">
                    <p>No hay eventos próximos para esta iglesia.</p>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        ) : (
          <div className="flex flex-1 items-center justify-center rounded-lg border border-dashed shadow-sm p-12">
            <div className="flex flex-col items-center gap-1 text-center">
              <h3 className="text-2xl font-bold tracking-tight">Selecciona una iglesia</h3>
              <p className="text-sm text-muted-foreground">Elige una iglesia del menú para ver su agenda.</p>
            </div>
          </div>
        )}
      </div>

      {/* Dialogs */}
      <Dialog open={isAddChurchOpen} onOpenChange={setIsAddChurchOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Añadir Nueva Iglesia</DialogTitle>
            <DialogDescription>Añade una nueva ubicación de iglesia al directorio.</DialogDescription>
          </DialogHeader>
          <CreateChurchForm onFinished={handleChurchAdded} />
        </DialogContent>
      </Dialog>

      {selectedChurch && (
        <Dialog open={isAddEventOpen} onOpenChange={setIsAddEventOpen}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Añadir Nuevo Evento a {selectedChurch.name}</DialogTitle>
              <DialogDescription>Completa los detalles para programar un nuevo evento.</DialogDescription>
            </DialogHeader>
            <AddEventForm church={selectedChurch} onFinished={handleEventAdded} />
          </DialogContent>
        </Dialog>
      )}

      {eventToEdit && (
        <Dialog open={isEditEventOpen} onOpenChange={setIsEditEventOpen}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Editar Evento</DialogTitle>
              <DialogDescription>Actualiza los detalles del evento.</DialogDescription>
            </DialogHeader>
            <EditEventForm event={eventToEdit} onFinished={handleEventEdited} />
          </DialogContent>
        </Dialog>
      )}

      <AlertDialog open={isDeleteAlertOpen} onOpenChange={setIsDeleteAlertOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>¿Estás seguro?</AlertDialogTitle>
            <AlertDialogDescription>
              Esta acción no se puede deshacer. Esto eliminará permanentemente el evento:{' '}
              <strong>{eventToDelete?.title}</strong>.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            <AlertDialogAction onClick={handleDeleteEvent} disabled={isDeletePending}>
              {isDeletePending ? 'Eliminando...' : 'Eliminar'}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
