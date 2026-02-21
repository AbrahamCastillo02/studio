import { getFamilies, getChurches } from "@/lib/data";
import MemberForm from "@/components/member-form";

export default async function NewMemberPage() {
    const [families, churches] = await Promise.all([
        getFamilies(),
        getChurches()
    ]);

    return (
        <div className="p-4 md:p-6">
            <div className="mb-6">
                <h1 className="font-headline text-3xl font-semibold tracking-tight">Perfil de Nuevo Miembro</h1>
                <p className="text-muted-foreground">Rellena los detalles para registrar un nuevo miembro.</p>
            </div>
            <MemberForm families={families} churches={churches}/>
        </div>
    );
}
