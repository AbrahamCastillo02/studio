import { cache } from 'react';
import { Member, MemberWithDetails, Church, Transaction, Event } from './definitions';

// In-memory store
let churches: Church[] = [
  { id: 'church1', name: 'Bolivar, Venezuela' },
  { id: 'church2', name: 'El Tigre, Venezuela' },
  { id: 'church3', name: 'Lima, Peru' },
  { id: 'church4', name: 'Houston, Texas' },
];

let members: Member[] = [
  {
    id: '1',
    name: 'Leonor Vance',
    email: 'eleanor.v@centro.com',
    phone: '555-0101',
    address: 'Calle de la Gracia 123, Villafé, 12345',
    joinDate: '2023-03-15T00:00:00.000Z',
    birthDate: '1985-06-20T00:00:00.000Z',
    churchId: 'church1',
    avatarUrl: 'https://picsum.photos/seed/avatar1/200/200',
    avatarHint: 'woman portrait',
    status: 'Lideres Restauradores',
    contactPersonName: 'Samuel Ríos',
    contactPersonEmail: 'samuel.r@centro.com',
  },
  {
    id: '2',
    name: 'Samuel Ríos',
    email: 'samuel.r@centro.com',
    phone: '555-0102',
    address: 'Camino de la Redención 456, Villafé, 12345',
    joinDate: '2023-05-20T00:00:00.000Z',
    birthDate: '1990-11-30T00:00:00.000Z',
    churchId: 'church2',
    avatarUrl: 'https://picsum.photos/seed/avatar2/200/200',
    avatarHint: 'man portrait',
    status: 'Discipulos Restauradores',
  },
  {
    id: '3',
    name: 'Inés Molinero',
    email: 'agnes.m@centro.com',
    phone: '555-0103',
    address: 'Calle del Espíritu 789, Villafé, 12345',
    joinDate: '2022-11-10T00:00:00.000Z',
    birthDate: '1962-02-14T00:00:00.000Z',
    churchId: 'church3',
    avatarUrl: 'https://picsum.photos/seed/avatar3/200/200',
    avatarHint: 'elderly woman',
    status: 'Intercesor',
    contactPersonName: 'Arturo Pendelton',
    contactPersonEmail: 'arthur.p@centro.com',
  },
  {
    id: '4',
    name: 'Leo Chen',
    email: 'leo.c@centro.com',
    phone: '555-0104',
    address: 'Avenida de la Visión 101, Villafé, 12345',
    joinDate: '2024-01-05T00:00:00.000Z',
    birthDate: '2001-08-01T00:00:00.000Z',
    churchId: 'church4',
    avatarUrl: 'https://picsum.photos/seed/avatar4/200/200',
    avatarHint: 'young man',
    status: 'Nuevo Creyente',
  },
  {
    id: '5',
    name: 'Isabela García',
    email: 'isabella.g@centro.com',
    phone: '555-0105',
    address: 'Círculo de la Esperanza 212, Villafé, 12345',
    joinDate: '2023-09-01T00:00:00.000Z',
    birthDate: '1995-04-12T00:00:00.000Z',
    churchId: 'church1',
    avatarUrl: 'https://picsum.photos/seed/avatar5/200/200',
    avatarHint: 'woman portrait',
    status: 'Diaconos',
  },
  {
    id: '6',
    name: 'Arturo Pendelton',
    email: 'arthur.p@centro.com',
    phone: '555-0106',
    address: 'Patio del Pacto 333, Villafé, 12345',
    joinDate: '2021-07-22T00:00:00.000Z',
    birthDate: '1958-09-25T00:00:00.000Z',
    churchId: 'church2',
    avatarUrl: 'https://picsum.photos/seed/avatar6/200/200',
    avatarHint: 'elderly man',
    status: 'Pastores',
  },
];

let transactions: Transaction[] = [
  {
    id: 'txn1',
    churchId: 'church1',
    date: '2024-07-15T00:00:00.000Z',
    description: 'Ofrenda Dominical',
    amount: 1250.5,
    type: 'Ingreso',
    category: 'Diezmos y Ofrendas',
  },
  {
    id: 'txn2',
    churchId: 'church1',
    date: '2024-07-14T00:00:00.000Z',
    description: 'Pago de servicio eléctrico',
    amount: 150.0,
    type: 'Egreso',
    category: 'Servicios Públicos',
  },
  {
    id: 'txn3',
    churchId: 'church2',
    date: '2024-07-13T00:00:00.000Z',
    description: 'Siembra para el nuevo templo',
    amount: 500.0,
    type: 'Ingreso',
    category: 'Fondo de Construcción',
  },
  {
    id: 'txn4',
    churchId: 'church1',
    date: '2024-07-12T00:00:00.000Z',
    description: 'Alquiler del local',
    amount: 800.0,
    type: 'Egreso',
    category: 'Alquiler',
  },
  {
    id: 'txn5',
    churchId: 'church3',
    date: '2024-07-15T00:00:00.000Z',
    description: 'Ofrenda de Misiones',
    amount: 300.0,
    type: 'Ingreso',
    category: 'Misiones',
  },
  {
    id: 'txn6',
    churchId: 'church4',
    date: '2024-07-10T00:00:00.000Z',
    description: 'Compra de sillas',
    amount: 1200.0,
    type: 'Egreso',
    category: 'Gastos Operativos',
  },
  {
    id: 'txn7',
    churchId: 'church1',
    date: '2024-07-18T00:00:00.000Z',
    description: 'Ofrenda para evento juvenil',
    amount: 450.0,
    type: 'Ingreso',
    category: 'Eventos Especiales',
  },
  {
    id: 'txn8',
    churchId: 'church1',
    date: '2024-07-19T00:00:00.000Z',
    description: 'Gastos de sonido para evento',
    amount: 200.0,
    type: 'Egreso',
    category: 'Eventos Especiales',
  },
];

let events: Event[] = [
  {
    id: 'evt1',
    churchId: 'church1',
    date: new Date(new Date().getFullYear(), new Date().getMonth(), 25).toISOString(),
    title: 'Reunión de Jóvenes',
    description: 'Encuentro semanal del grupo de jóvenes.',
  },
  {
    id: 'evt2',
    churchId: 'church1',
    date: new Date(new Date().getFullYear(), new Date().getMonth() + 1, 2).toISOString(),
    title: 'Ayuno Congregacional',
    description: 'Día de ayuno y oración por la comunidad.',
  },
  {
    id: 'evt3',
    churchId: 'church2',
    date: new Date(new Date().getFullYear(), new Date().getMonth(), 28).toISOString(),
    title: 'Noche de Adoración',
    description: 'Servicio especial enfocado en la alabanza y adoración.',
  },
  {
    id: 'evt4',
    churchId: 'church3',
    date: new Date(new Date().getFullYear(), new Date().getMonth() + 1, 5).toISOString(),
    title: 'Campaña Evangelística',
    description: 'Evento de alcance en la plaza principal.',
  },
  {
    id: 'evt5',
    churchId: 'church4',
    date: new Date(new Date().getFullYear(), new Date().getMonth() + 1, 10).toISOString(),
    title: 'Taller de Matrimonios',
    description: 'Seminario para parejas.',
  },
];

// Simulate API latency
const delay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

export const getDirectoryData = cache(
  async (): Promise<{ members: MemberWithDetails[]; churches: Church[] }> => {
    await delay(50);
    const membersWithDetails = members.map(member => {
      const church = churches.find(c => c.id === member.churchId)!;
      return { ...member, church };
    });
    return { members: membersWithDetails, churches };
  }
);

export const getMemberById = cache(async (id: string): Promise<Member | undefined> => {
  await delay(50);
  return members.find(m => m.id === id);
});

export const getChurches = cache(async (): Promise<Church[]> => {
  await delay(50);
  return churches;
});

export const getTransactions = cache(async (): Promise<Transaction[]> => {
  await delay(50);
  return transactions;
});

export const getEvents = cache(async (): Promise<Event[]> => {
  await delay(50);
  return events;
});

// These functions mutate the in-memory store.
// In a real app, they would be database calls.
export function updateMemberData(updatedMember: Member) {
  const index = members.findIndex(m => m.id === updatedMember.id);
  if (index !== -1) {
    members[index] = updatedMember;
  }
}

export function addMemberData(newMember: Member) {
  members.push(newMember);
}

export function deleteMemberData(id: string) {
  members = members.filter(m => m.id !== id);
}

export function addChurchData(newChurch: Church) {
  churches.push(newChurch);
}

export function addTransactionData(newTransaction: Transaction) {
  transactions.unshift(newTransaction);
}

export const getTransactionById = cache(async (id: string): Promise<Transaction | undefined> => {
  await delay(10);
  return transactions.find(t => t.id === id);
});

export function updateTransactionData(updatedTransaction: Transaction) {
  const index = transactions.findIndex(t => t.id === updatedTransaction.id);
  if (index !== -1) {
    transactions[index] = updatedTransaction;
  }
}

export function deleteTransactionData(id: string) {
  transactions = transactions.filter(t => t.id !== id);
}

export function addEventData(newEvent: Event) {
  events.unshift(newEvent);
}

export function updateEventData(updatedEvent: Event) {
  const index = events.findIndex(e => e.id === updatedEvent.id);
  if (index !== -1) {
    events[index] = updatedEvent;
  }
}

export function deleteEventData(id: string) {
  events = events.filter(e => e.id !== id);
}
