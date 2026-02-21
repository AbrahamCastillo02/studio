export const memberStatuses = [
  'Nuevo Creyente',
  'Retirista',
  'Discipulos Restauradores',
  'Lideres Restauradores',
  'Pastores',
  'Apostol y Presidente',
  'Profeta y Presidente',
  'Adoracion',
  'Intercesor',
  'Diaconos',
  'Lideres de Casas de Restauracion',
  'Efesios',
] as const;

export type MemberStatus = (typeof memberStatuses)[number];

export type Church = {
  id: string;
  name: string;
};

export type Member = {
  id: string;
  name: string;
  email: string;
  phone: string;
  address: string;
  joinDate: string;
  birthDate: string;
  familyId?: string;
  churchId: string;
  avatarUrl: string;
  avatarHint: string;
  status: MemberStatus;
};

export type Family = {
  id: string;
  name: string;
};

export type MemberWithDetails = Member & {
  family?: Family;
  church: Church;
};
