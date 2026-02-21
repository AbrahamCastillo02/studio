"use server";

import { z } from "zod";
import { revalidatePath } from "next/cache";
import { addMemberData, updateMemberData, deleteMemberData, getMemberById, addChurchData } from "./data";
import { Member, Church, memberStatuses } from "./definitions";

const MemberSchema = z.object({
    id: z.string(),
    name: z.string().min(2, { message: "El nombre debe tener al menos 2 caracteres." }),
    email: z.string().email({ message: "Por favor, introduce un email válido." }),
    phone: z.string().min(5, { message: "Por favor, introduce un número de teléfono válido." }),
    address: z.string().min(5, { message: "Por favor, introduce una dirección válida." }),
    joinDate: z.string(),
    birthDate: z.string(),
    churchId: z.string({ required_error: "La iglesia es obligatoria." }).min(1, "Debes seleccionar una iglesia."),
    status: z.enum(memberStatuses, { required_error: "El estatus es obligatorio." }),
    contactPersonName: z.string().optional(),
    contactPersonEmail: z.string().optional(),
});

const CreateMemberSchema = MemberSchema.omit({ id: true });
const UpdateMemberSchema = MemberSchema;

export type ActionResponse = {
    success: boolean;
    message: string;
};

export async function createMember(formData: FormData): Promise<ActionResponse> {
    const validatedFields = CreateMemberSchema.safeParse({
        name: formData.get("name"),
        email: formData.get("email"),
        phone: formData.get("phone"),
        address: formData.get("address"),
        joinDate: formData.get("joinDate"),
        birthDate: formData.get("birthDate"),
        contactPersonName: formData.get("contactPersonName"),
        contactPersonEmail: formData.get("contactPersonEmail"),
        churchId: formData.get("churchId"),
        status: formData.get("status"),
    });

    if (!validatedFields.success) {
        return {
            success: false,
            message: validatedFields.error.flatten().fieldErrors[Object.keys(validatedFields.error.flatten().fieldErrors)[0]][0] || "Datos inválidos",
        };
    }
    
    const newMember: Member = {
        id: crypto.randomUUID(),
        ...validatedFields.data,
        avatarUrl: `https://picsum.photos/seed/${crypto.randomUUID()}/200/200`,
        avatarHint: 'person portrait',
    };

    try {
        addMemberData(newMember);
        revalidatePath('/');
        return { success: true, message: "Miembro creado con éxito." };
    } catch (e) {
        return { success: false, message: "Error al crear el miembro." };
    }
}

export async function updateMember(id: string, formData: FormData): Promise<ActionResponse> {
    const validatedFields = UpdateMemberSchema.safeParse({
        id,
        name: formData.get("name"),
        email: formData.get("email"),
        phone: formData.get("phone"),
        address: formData.get("address"),
        joinDate: formData.get("joinDate"),
        birthDate: formData.get("birthDate"),
        contactPersonName: formData.get("contactPersonName") || undefined,
        contactPersonEmail: formData.get("contactPersonEmail") || undefined,
        churchId: formData.get("churchId"),
        status: formData.get("status"),
    });

    if (!validatedFields.success) {
        return {
            success: false,
            message: "Datos inválidos para la actualización.",
        };
    }
    
    const memberToUpdate = validatedFields.data;

    try {
        // We need to fetch the existing member to preserve the avatar
        const existingMember = await getMemberById(id);
        const updatedMember: Member = {
            ...existingMember,
            ...memberToUpdate,
            avatarUrl: existingMember?.avatarUrl || `https://picsum.photos/seed/${id}/200/200`,
            avatarHint: existingMember?.avatarHint || 'person portrait',
        };
        updateMemberData(updatedMember);
        revalidatePath('/');
        revalidatePath(`/members/${id}/edit`);
        return { success: true, message: "Miembro actualizado con éxito." };
    } catch(e) {
        return { success: false, message: "Error al actualizar el miembro." };
    }
}

export async function deleteMember(id: string): Promise<ActionResponse> {
    try {
        deleteMemberData(id);
        revalidatePath('/');
        return { success: true, message: "Miembro eliminado." };
    } catch (e) {
        return { success: false, message: "Error al eliminar el miembro." };
    }
}

const ChurchSchema = z.object({
  name: z.string().min(3, { message: "El nombre de la iglesia debe tener al menos 3 caracteres." }),
});

export async function createChurch(formData: FormData): Promise<ActionResponse> {
    const validatedFields = ChurchSchema.safeParse({
        name: formData.get("name"),
    });

    if (!validatedFields.success) {
        return {
            success: false,
            message: validatedFields.error.flatten().fieldErrors.name?.[0] || "Datos inválidos",
        };
    }

    const newChurch: Church = {
        id: `church-${crypto.randomUUID()}`,
        name: validatedFields.data.name,
    };

    try {
        addChurchData(newChurch);
        revalidatePath('/');
        return { success: true, message: "Iglesia creada con éxito." };
    } catch (e) {
        return { success: false, message: "Error al crear la iglesia." };
    }
}
