import { Member, Family, MemberWithFamily } from './definitions';

// In-memory store
let members: Member[] = [
  {
    id: '1',
    name: 'Leonor Vance',
    email: 'eleanor.v@centro.com',
    phone: '555-0101',
    address: 'Calle de la Gracia 123, Villafé, 12345',
    joinDate: '2023-03-15T00:00:00.000Z',
    familyId: 'fam1',
    avatarUrl: 'https://picsum.photos/seed/avatar1/200/200',
    avatarHint: 'woman portrait',
  },
  {
    id: '2',
    name: 'Samuel Ríos',
    email: 'samuel.r@centro.com',
    phone: '555-0102',
    address: 'Camino de la Redención 456, Villafé, 12345',
    joinDate: '2023-05-20T00:00:00.000Z',
    familyId: 'fam1',
    avatarUrl: 'https://picsum.photos/seed/avatar2/200/200',
    avatarHint: 'man portrait',
  },
  {
    id: '3',
    name: 'Inés Molinero',
    email: 'agnes.m@centro.com',
    phone: '555-0103',
    address: 'Calle del Espíritu 789, Villafé, 12345',
    joinDate: '2022-11-10T00:00:00.000Z',
    familyId: 'fam2',
    avatarUrl: 'https://picsum.photos/seed/avatar3/200/200',
    avatarHint: 'elderly woman',
  },
  {
    id: '4',
    name: 'Leo Chen',
    email: 'leo.c@centro.com',
    phone: '555-0104',
    address: 'Avenida de la Visión 101, Villafé, 12345',
    joinDate: '2024-01-05T00:00:00.000Z',
    avatarUrl: 'https://picsum.photos/seed/avatar4/200/200',
    avatarHint: 'young man',
  },
  {
    id: '5',
    name: 'Isabela García',
    email: 'isabella.g@centro.com',
    phone: '555-0105',
    address: 'Círculo de la Esperanza 212, Villafé, 12345',
    joinDate: '2023-09-01T00:00:00.000Z',
    familyId: 'fam3',
    avatarUrl: 'https://picsum.photos/seed/avatar5/200/200',
    avatarHint: 'woman portrait',
  },
  {
    id: '6',
    name: 'Arturo Pendelton',
    email: 'arthur.p@centro.com',
    phone: '555-0106',
    address: 'Patio del Pacto 333, Villafé, 12345',
    joinDate: '2021-07-22T00:00:00.000Z',
    avatarUrl: 'https://picsum.photos/seed/avatar6/200/200',
    avatarHint: 'elderly man',
  },
];

let families: Family[] = [
  { id: 'fam1', name: 'Familia Vance-Ríos' },
  { id: 'fam2', name: 'Familia Molinero' },
  { id: 'fam3', name: 'Familia García' },
];

// Simulate API latency
const delay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

export async function getMembersAndFamilies(): Promise<{ members: MemberWithFamily[], families: Family[] }> {
  await delay(50);
  const membersWithFamily = members.map(member => {
    const family = families.find(f => f.id === member.familyId);
    return { ...member, family };
  });
  return { members: membersWithFamily, families };
}

export async function getMemberById(id: string): Promise<Member | undefined> {
    await delay(50);
    return members.find(m => m.id === id);
}

export async function getFamilies(): Promise<Family[]> {
    await delay(50);
    return families;
}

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

export function addFamilyData(newFamily: Family) {
    families.push(newFamily);
}
