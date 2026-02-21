import Link from 'next/link';
import { PlusCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import MemberTable from '@/components/member-table';
import { getDirectoryData } from '@/lib/data';
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import CreateChurchForm from '@/components/create-church-form';

export default async function MembersPage() {
  const { members, families, churches } = await getDirectoryData();

  return (
    <div className="flex flex-1 flex-col gap-4 p-4 md:gap-8 md:p-6">
      <div className="flex items-center">
        <div>
          <h1 className="font-headline text-3xl font-semibold tracking-tight">Miembros</h1>
          <p className="text-muted-foreground">Gestiona y conecta con tu congregación por iglesia.</p>
        </div>
        <div className="ml-auto flex items-center gap-2">
          <Button asChild>
            <Link href="/members/new">
              <PlusCircle className="mr-2 h-4 w-4" />
              Añadir Miembro
            </Link>
          </Button>
        </div>
      </div>
      <Tabs defaultValue={churches[0]?.id || 'add-church'} className="flex flex-col gap-4">
        <div className="flex items-center justify-between">
            <TabsList>
                {churches.map((church) => (
                    <TabsTrigger key={church.id} value={church.id}>{church.name}</TabsTrigger>
                ))}
                <TabsTrigger value="add-church">Añadir Iglesia</TabsTrigger>
            </TabsList>
        </div>
        {churches.map((church) => {
            const churchMembers = members.filter(m => m.churchId === church.id);
            return (
                <TabsContent key={church.id} value={church.id}>
                    <MemberTable members={churchMembers} families={families} />
                </TabsContent>
            )
        })}
        <TabsContent value="add-church">
            <Card className="max-w-md">
                <CardHeader>
                    <CardTitle>Añadir Nueva Iglesia</CardTitle>
                    <CardDescription>Añade una nueva ubicación de iglesia al directorio.</CardDescription>
                </CardHeader>
                <CardContent>
                    <CreateChurchForm />
                </CardContent>
            </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
