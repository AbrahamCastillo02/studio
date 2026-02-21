import Link from 'next/link';
import { PlusCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import MemberTable from '@/components/member-table';
import { getMembersAndFamilies } from '@/lib/data';

export default async function MembersPage() {
  const { members, families } = await getMembersAndFamilies();

  return (
    <div className="flex flex-1 flex-col gap-4 p-4 md:gap-8 md:p-6">
      <div className="flex items-center">
        <div>
          <h1 className="font-headline text-3xl font-semibold tracking-tight">Miembros</h1>
          <p className="text-muted-foreground">Gestiona y conecta con tu congregación.</p>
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
      <MemberTable members={members} families={families} />
    </div>
  );
}
