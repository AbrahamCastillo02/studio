import { Member, Family, MemberWithFamily } from './definitions';

// In-memory store
let members: Member[] = [
  {
    id: '1',
    name: 'Eleanor Vance',
    email: 'eleanor.v@church.com',
    phone: '555-0101',
    address: '123 Grace Lane, Faithville, 12345',
    joinDate: '2023-03-15T00:00:00.000Z',
    familyId: 'fam1',
    avatarUrl: 'https://picsum.photos/seed/avatar1/200/200',
    avatarHint: 'woman portrait',
  },
  {
    id: '2',
    name: 'Samuel Reed',
    email: 'samuel.r@church.com',
    phone: '555-0102',
    address: '456 Redemption Rd, Faithville, 12345',
    joinDate: '2023-05-20T00:00:00.000Z',
    familyId: 'fam1',
    avatarUrl: 'https://picsum.photos/seed/avatar2/200/200',
    avatarHint: 'man portrait',
  },
  {
    id: '3',
    name: 'Agnes Miller',
    email: 'agnes.m@church.com',
    phone: '555-0103',
    address: '789 Spirit St, Faithville, 12345',
    joinDate: '2022-11-10T00:00:00.000Z',
    familyId: 'fam2',
    avatarUrl: 'https://picsum.photos/seed/avatar3/200/200',
    avatarHint: 'elderly woman',
  },
  {
    id: '4',
    name: 'Leo Chen',
    email: 'leo.c@church.com',
    phone: '555-0104',
    address: '101 Vision Ave, Faithville, 12345',
    joinDate: '2024-01-05T00:00:00.000Z',
    avatarUrl: 'https://picsum.photos/seed/avatar4/200/200',
    avatarHint: 'young man',
  },
  {
    id: '5',
    name: 'Isabella Garcia',
    email: 'isabella.g@church.com',
    phone: '555-0105',
    address: '212 Hope Circle, Faithville, 12345',
    joinDate: '2023-09-01T00:00:00.000Z',
    familyId: 'fam3',
    avatarUrl: 'https://picsum.photos/seed/avatar5/200/200',
    avatarHint: 'woman portrait',
  },
  {
    id: '6',
    name: 'Arthur Pendelton',
    email: 'arthur.p@church.com',
    phone: '555-0106',
    address: '333 Covenant Ct, Faithville, 12345',
    joinDate: '2021-07-22T00:00:00.000Z',
    avatarUrl: 'https://picsum.photos/seed/avatar6/200/200',
    avatarHint: 'elderly man',
  },
];

let families: Family[] = [
  { id: 'fam1', name: 'Vance-Reed Family' },
  { id: 'fam2', name: 'Miller Family' },
  { id: 'fam3', name: 'Garcia Family' },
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
