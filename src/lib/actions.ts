"use server";

import { z } from "zod";
import { revalidatePath } from "next/cache";
import { addMemberData, updateMemberData, deleteMemberData, addFamilyData } from "./data";
import { Member, Family } from "./definitions";

const MemberSchema = z.object({
    id: z.string(),
    name: z.string().min(2, { message: "Name must be at least 2 characters." }),
    email: z.string().email({ message: "Please enter a valid email." }),
    phone: z.string().min(5, { message: "Please enter a valid phone number." }),
    address: z.string().min(5, { message: "Please enter a valid address." }),
    joinDate: z.string(),
    familyId: z.string().optional(),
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
        familyId: formData.get("familyId"),
    });

    if (!validatedFields.success) {
        return {
            success: false,
            message: validatedFields.error.flatten().fieldErrors[Object.keys(validatedFields.error.flatten().fieldErrors)[0]][0] || "Invalid data",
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
        return { success: true, message: "Member created successfully." };
    } catch (e) {
        return { success: false, message: "Failed to create member." };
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
        familyId: formData.get("familyId") || undefined,
    });

    if (!validatedFields.success) {
        return {
            success: false,
            message: "Invalid data provided for update.",
        };
    }
    
    const memberToUpdate = validatedFields.data;

    try {
        // We need to fetch the existing member to preserve the avatar
        const existingMember = (await import('./data')).getMemberById(id);
        const updatedMember: Member = {
            ...memberToUpdate,
            avatarUrl: (await existingMember)?.avatarUrl || `https://picsum.photos/seed/${id}/200/200`,
            avatarHint: (await existingMember)?.avatarHint || 'person portrait',
        };
        updateMemberData(updatedMember);
        revalidatePath('/');
        revalidatePath(`/members/${id}/edit`);
        return { success: true, message: "Member updated successfully." };
    } catch(e) {
        return { success: false, message: "Failed to update member." };
    }
}

export async function deleteMember(id: string): Promise<ActionResponse> {
    try {
        deleteMemberData(id);
        revalidatePath('/');
        return { success: true, message: "Member deleted." };
    } catch (e) {
        return { success: false, message: "Failed to delete member." };
    }
}


const FamilySchema = z.object({
  name: z.string().min(3, { message: "Family name must be at least 3 characters." }),
});

export async function createFamily(formData: FormData): Promise<ActionResponse> {
    const validatedFields = FamilySchema.safeParse({
        name: formData.get("name"),
    });

    if (!validatedFields.success) {
        return {
            success: false,
            message: validatedFields.error.flatten().fieldErrors.name?.[0] || "Invalid data",
        };
    }

    const newFamily: Family = {
        id: `fam-${crypto.randomUUID()}`,
        name: validatedFields.data.name,
    };

    try {
        addFamilyData(newFamily);
        revalidatePath('/families');
        return { success: true, message: "Family created successfully." };
    } catch (e) {
        return { success: false, message: "Failed to create family." };
    }
}
