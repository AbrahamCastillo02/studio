import { notFound } from "next/navigation";
import { getMemberById, getFamilies, getChurches } from "@/lib/data";
import MemberForm from "@/components/member-form";

export default async function EditMemberPage({ params }: { params: { id: string } }) {
    const { id } = params;
    const [member, families, churches] = await Promise.all([
        getMemberById(id),
        getFamilies(),
        getChurches(),
    ]);

    if (!member) {
        notFound();
    }

    return (
        <div className="p-4 md:p-6">
            <div className="mb-6">
                <h1 className="font-headline text-3xl font-semibold tracking-tight">Editar Perfil</h1>
                <p className="text-muted-foreground">Actualiza los detalles de {member.name}.</p>
            </div>
            <MemberForm member={member} families={families} churches={churches} />
        </div>
    );
}
