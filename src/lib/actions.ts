'use server';

import { z } from 'zod';
import { revalidatePath } from 'next/cache';
import {
  addMemberData,
  updateMemberData,
  deleteMemberData,
  getMemberById,
  addChurchData,
  addTransactionData,
  updateTransactionData,
  deleteTransactionData,
  addEventData,
  updateEventData,
  deleteEventData,
} from './data';
import {
  Member,
  Church,
  memberStatuses,
  type Transaction,
  transactionTypes,
  transactionCategories,
  type Event,
} from './definitions';

const MemberSchema = z.object({
  id: z.string(),
  name: z.string().min(2, { message: 'El nombre debe tener al menos 2 caracteres.' }),
  email: z.string().email({ message: 'Por favor, introduce un email válido.' }),
  phone: z.string().min(5, { message: 'Por favor, introduce un número de teléfono válido.' }),
  address: z.string().min(5, { message: 'Por favor, introduce una dirección válida.' }),
  joinDate: z.string(),
  birthDate: z.string(),
  churchId: z.string({ required_error: 'La iglesia es obligatoria.' }).min(1, 'Debes seleccionar una iglesia.'),
  status: z.enum(memberStatuses, { required_error: 'El estatus es obligatorio.' }),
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
    name: formData.get('name'),
    email: formData.get('email'),
    phone: formData.get('phone'),
    address: formData.get('address'),
    joinDate: formData.get('joinDate'),
    birthDate: formData.get('birthDate'),
    contactPersonName: formData.get('contactPersonName'),
    contactPersonEmail: formData.get('contactPersonEmail'),
    churchId: formData.get('churchId'),
    status: formData.get('status'),
  });

  if (!validatedFields.success) {
    return {
      success: false,
      message:
        validatedFields.error.flatten().fieldErrors[Object.keys(validatedFields.error.flatten().fieldErrors)[0]][0] ||
        'Datos inválidos',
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
    return { success: true, message: 'Miembro creado con éxito.' };
  } catch (e) {
    return { success: false, message: 'Error al crear el miembro.' };
  }
}

export async function updateMember(id: string, formData: FormData): Promise<ActionResponse> {
  const validatedFields = UpdateMemberSchema.safeParse({
    id,
    name: formData.get('name'),
    email: formData.get('email'),
    phone: formData.get('phone'),
    address: formData.get('address'),
    joinDate: formData.get('joinDate'),
    birthDate: formData.get('birthDate'),
    contactPersonName: formData.get('contactPersonName') || undefined,
    contactPersonEmail: formData.get('contactPersonEmail') || undefined,
    churchId: formData.get('churchId'),
    status: formData.get('status'),
  });

  if (!validatedFields.success) {
    return {
      success: false,
      message: 'Datos inválidos para la actualización.',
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
    return { success: true, message: 'Miembro actualizado con éxito.' };
  } catch (e) {
    return { success: false, message: 'Error al actualizar el miembro.' };
  }
}

export async function deleteMember(id: string): Promise<ActionResponse> {
  try {
    deleteMemberData(id);
    revalidatePath('/');
    return { success: true, message: 'Miembro eliminado.' };
  } catch (e) {
    return { success: false, message: 'Error al eliminar el miembro.' };
  }
}

const ChurchSchema = z.object({
  name: z.string().min(3, { message: 'El nombre de la iglesia debe tener al menos 3 caracteres.' }),
});

export async function createChurch(formData: FormData): Promise<ActionResponse> {
  const validatedFields = ChurchSchema.safeParse({
    name: formData.get('name'),
  });

  if (!validatedFields.success) {
    return {
      success: false,
      message: validatedFields.error.flatten().fieldErrors.name?.[0] || 'Datos inválidos',
    };
  }

  const newChurch: Church = {
    id: `church-${crypto.randomUUID()}`,
    name: validatedFields.data.name,
  };

  try {
    addChurchData(newChurch);
    revalidatePath('/');
    revalidatePath('/finances');
    revalidatePath('/agenda');
    return { success: true, message: 'Iglesia creada con éxito.' };
  } catch (e) {
    return { success: false, message: 'Error al crear la iglesia.' };
  }
}

const TransactionSchema = z.object({
  id: z.string(),
  date: z.string(),
  description: z.string().min(3, { message: 'La descripción debe tener al menos 3 caracteres.' }),
  amount: z.coerce.number().positive({ message: 'El monto debe ser un número positivo.' }),
  type: z.enum(transactionTypes),
  category: z.enum(transactionCategories),
  churchId: z.string().min(1, 'Debe seleccionar una iglesia.'),
});

const CreateTransactionSchema = TransactionSchema.omit({ id: true });
const UpdateTransactionSchema = CreateTransactionSchema;

export async function createTransaction(churchId: string, formData: FormData): Promise<ActionResponse> {
  const validatedFields = CreateTransactionSchema.safeParse({
    date: formData.get('date'),
    description: formData.get('description'),
    amount: formData.get('amount'),
    type: formData.get('type'),
    category: formData.get('category'),
    churchId: churchId,
  });

  if (!validatedFields.success) {
    const firstError = Object.values(validatedFields.error.flatten().fieldErrors)[0]?.[0];
    return {
      success: false,
      message: firstError || 'Datos inválidos. Por favor revisa el formulario.',
    };
  }

  const newTransaction: Transaction = {
    id: `txn-${crypto.randomUUID()}`,
    ...validatedFields.data,
  };

  try {
    addTransactionData(newTransaction);
    revalidatePath('/finances');
    return { success: true, message: 'Transacción añadida con éxito.' };
  } catch (e) {
    return { success: false, message: 'Error al añadir la transacción.' };
  }
}

export async function updateTransaction(id: string, formData: FormData): Promise<ActionResponse> {
  const validatedFields = UpdateTransactionSchema.safeParse({
    date: formData.get('date'),
    description: formData.get('description'),
    amount: formData.get('amount'),
    type: formData.get('type'),
    category: formData.get('category'),
    churchId: formData.get('churchId'),
  });

  if (!validatedFields.success) {
    const firstError = Object.values(validatedFields.error.flatten().fieldErrors)[0]?.[0];
    return {
      success: false,
      message: firstError || 'Datos inválidos. Por favor revisa el formulario.',
    };
  }

  const updatedTransaction: Transaction = {
    id,
    ...validatedFields.data,
  };

  try {
    updateTransactionData(updatedTransaction);
    revalidatePath('/finances');
    return { success: true, message: 'Transacción actualizada con éxito.' };
  } catch (e) {
    return { success: false, message: 'Error al actualizar la transacción.' };
  }
}

export async function deleteTransaction(id: string): Promise<ActionResponse> {
  try {
    deleteTransactionData(id);
    revalidatePath('/finances');
    return { success: true, message: 'Transacción eliminada con éxito.' };
  } catch (e) {
    return { success: false, message: 'Error al eliminar la transacción.' };
  }
}

const EventSchema = z.object({
  id: z.string(),
  title: z.string().min(3, { message: 'El título debe tener al menos 3 caracteres.' }),
  description: z.string().min(3, { message: 'La descripción debe tener al menos 3 caracteres.' }),
  date: z.string(),
  churchId: z.string().min(1, 'Debe seleccionar una iglesia.'),
});

const CreateEventSchema = EventSchema.omit({ id: true });
const UpdateEventSchema = CreateEventSchema;

export async function createEvent(churchId: string, formData: FormData): Promise<ActionResponse> {
  const validatedFields = CreateEventSchema.safeParse({
    title: formData.get('title'),
    description: formData.get('description'),
    date: formData.get('date'),
    churchId: churchId,
  });

  if (!validatedFields.success) {
    const firstError = Object.values(validatedFields.error.flatten().fieldErrors)[0]?.[0];
    return {
      success: false,
      message: firstError || 'Datos inválidos. Por favor revisa el formulario.',
    };
  }

  const newEvent: Event = {
    id: `evt-${crypto.randomUUID()}`,
    ...validatedFields.data,
  };

  try {
    addEventData(newEvent);
    revalidatePath('/agenda');
    return { success: true, message: 'Evento añadido con éxito.' };
  } catch (e) {
    return { success: false, message: 'Error al añadir el evento.' };
  }
}

export async function updateEvent(id: string, formData: FormData): Promise<ActionResponse> {
  const validatedFields = UpdateEventSchema.safeParse({
    title: formData.get('title'),
    description: formData.get('description'),
    date: formData.get('date'),
    churchId: formData.get('churchId'),
  });

  if (!validatedFields.success) {
    const firstError = Object.values(validatedFields.error.flatten().fieldErrors)[0]?.[0];
    return {
      success: false,
      message: firstError || 'Datos inválidos. Por favor revisa el formulario.',
    };
  }

  const updatedEvent: Event = {
    id,
    ...validatedFields.data,
  };

  try {
    updateEventData(updatedEvent);
    revalidatePath('/agenda');
    return { success: true, message: 'Evento actualizado con éxito.' };
  } catch (e) {
    return { success: false, message: 'Error al actualizar el evento.' };
  }
}

export async function deleteEvent(id: string): Promise<ActionResponse> {
  try {
    deleteEventData(id);
    revalidatePath('/agenda');
    return { success: true, message: 'Evento eliminado con éxito.' };
  } catch (e) {
    return { success: false, message: 'Error al eliminar el evento.' };
  }
}
