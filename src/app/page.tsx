'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { PlusCircle, ChevronDown } from 'lucide-react';
import { Button } from '@/components/ui/button';
import MemberTable from '@/components/member-table';
import { getDirectoryData } from '@/lib/data';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import CreateChurchForm from '@/components/create-church-form';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuTrigger, DropdownMenuSeparator } from '@/components/ui/dropdown-menu';
import type { MemberWithDetails, Church } from '@/lib/definitions';
import { Skeleton } from '@/components/ui/skeleton';

export default function MembersPage() {
  const [data, setData] = useState<{ members: MemberWithDetails[], churches: Church[] } | null>(null);
  const [selectedChurch, setSelectedChurch] = useState<Church | null>(null);
  const [showAddChurch, setShowAddChurch] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [dataVersion, setDataVersion] = useState(0);

  useEffect(() => {
    async function fetchData() {
      setIsLoading(true);
      try {
        const directoryData = await getDirectoryData();
        setData(directoryData);
        if (!selectedChurch && directoryData.churches.length > 0) {
          setSelectedChurch(directoryData.churches[0]);
        }
        if (directoryData.churches.length === 0) {
          setShowAddChurch(true); // If no churches, show add form
        }
      } catch (error) {
        console.error("Failed to fetch directory data:", error);
      } finally {
        setIsLoading(false);
      }
    }
    fetchData();
  }, [dataVersion]);

  const handleChurchSelect = (church: Church) => {
    setSelectedChurch(church);
    setShowAddChurch(false);
  };

  const handleAddChurchClick = () => {
    setSelectedChurch(null);
    setShowAddChurch(true);
  }

  const handleChurchAdded = () => {
    setDataVersion(v => v + 1);
    setShowAddChurch(false);
  };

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
                    <Skeleton className="h-10 w-36" />
                </div>
            </div>
            <Card>
                <CardHeader>
                    <Skeleton className="h-6 w-1/4" />
                    <Skeleton className="h-4 w-2/5" />
                    <Skeleton className="mt-2 h-10 w-[300px]" />
                </CardHeader>
                <CardContent>
                    <Skeleton className="h-64 w-full" />
                </CardContent>
            </Card>
        </div>
    );
  }

  if (!data) {
      return (
        <div className="flex flex-1 items-center justify-center p-4">
            <p>Error al cargar los datos de los miembros.</p>
        </div>
      )
  }

  const { members, churches } = data;
  const churchMembers = selectedChurch ? members.filter(m => m.churchId === selectedChurch.id) : [];

  return (
    <div className="flex flex-1 flex-col gap-4 p-4 md:gap-8 md:p-6">
      <div className="flex flex-col items-start gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          <h1 className="font-headline text-3xl font-semibold tracking-tight">Miembros</h1>
          <p className="text-muted-foreground">Gestiona y conecta con tu congregación por iglesia.</p>
        </div>
        <div className="flex w-full flex-col items-center gap-2 sm:w-auto sm:flex-row">
            <DropdownMenu>
                <DropdownMenuTrigger asChild>
                    <Button variant="outline" className="w-full justify-between sm:w-[200px]">
                        {selectedChurch ? selectedChurch.name : 'Selecciona la Iglesia'}
                        <ChevronDown className="ml-2 h-4 w-4" />
                    </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-[200px]">
                    <DropdownMenuLabel>Iglesias</DropdownMenuLabel>
                    <DropdownMenuSeparator />
                    {churches.map((church) => (
                        <DropdownMenuItem key={church.id} onSelect={() => handleChurchSelect(church)}>
                            {church.name}
                        </DropdownMenuItem>
                    ))}
                    <DropdownMenuSeparator />
                    <DropdownMenuItem onSelect={handleAddChurchClick}>
                        <PlusCircle className="mr-2 h-4 w-4" />
                        Añadir Iglesia
                    </DropdownMenuItem>
                </DropdownMenuContent>
            </DropdownMenu>

            <Button asChild className="w-full sm:w-auto">
                <Link href="/members/new">
                <PlusCircle className="mr-2 h-4 w-4" />
                Añadir Miembro
                </Link>
            </Button>
        </div>
      </div>
      
      {selectedChurch && !showAddChurch && (
        <MemberTable members={churchMembers} />
      )}

      {showAddChurch && (
          <Card className="max-w-md">
            <CardHeader>
                <CardTitle>Añadir Nueva Iglesia</CardTitle>
                <CardDescription>Añade una nueva ubicación de iglesia al directorio.</CardDescription>
            </CardHeader>
            <CardContent>
                <CreateChurchForm onFinished={handleChurchAdded} />
            </CardContent>
          </Card>
      )}

      {!selectedChurch && !showAddChurch && (
        <div className="flex flex-1 items-center justify-center rounded-lg border border-dashed shadow-sm">
            <div className="flex flex-col items-center gap-1 text-center">
                <h3 className="text-2xl font-bold tracking-tight">
                    {churches.length > 0 ? 'No has seleccionado una iglesia' : 'No hay iglesias'}
                </h3>
                <p className="text-sm text-muted-foreground">
                    {churches.length > 0 ? 'Selecciona una iglesia del menú para ver sus miembros.' : 'Empieza por añadir una iglesia.'}
                </p>
            </div>
        </div>
      )}
    </div>
  );
}
