'use client';

import { useState, useEffect, useMemo, useTransition } from 'react';
import { format, parseISO } from 'date-fns';
import { es } from 'date-fns/locale';
import { Calendar as CalendarIcon, PlusCircle, Building, MoreHorizontal } from 'lucide-react';
import { Button } from '@/components/ui/button';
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
  
  const eventsByDate = useMemo(() => {
    const groups: { [key: string]: Event[] } = {};
    churchEvents.forEach(event => {
        const dateKey = format(parseISO(event.date), 'yyyy-MM-dd');
        if (!groups[dateKey]) {
            groups[dateKey] = [];
        }
        groups[dateKey].push(event);
    });
    return Object.entries(groups).map(([date, events]) => ({ date, events }));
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
            <p className="text-muted-foreground">Lista de actividades y eventos de la iglesia.</p>
          </div>
          <div className="flex w-full flex-col items-center gap-2 sm:w-auto sm:flex-row">
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="outline" className="w-full justify-between md:w-[280px]">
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
          <Card>
            <CardHeader>
              <CardTitle>Próximos Eventos en {selectedChurch.name}</CardTitle>
              <CardDescription>Esta es la lista de eventos programados.</CardDescription>
            </CardHeader>
            <CardContent>
                <div className="space-y-8">
                {eventsByDate.length > 0 ? (
                    eventsByDate.map(({ date, events }) => (
                        <div key={date}>
                            <h3 className="mb-4 text-lg font-semibold tracking-tight">
                                {format(parseISO(date), "EEEE, d 'de' MMMM", { locale: es })}
                            </h3>
                            <ul className="space-y-4">
                            {events.map(event => (
                                <li key={event.id} className="group flex items-start gap-4 rounded-md border p-4 transition-colors hover:bg-muted/50">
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
                        </div>
                    ))
                ) : (
                    <div className="flex flex-col items-center justify-center rounded-md border border-dashed py-12 text-center text-muted-foreground">
                        <CalendarIcon className="mb-2 h-10 w-10" />
                        <p>No hay eventos programados para esta iglesia.</p>
                    </div>
                )}
                </div>
            </CardContent>
          </Card>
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
