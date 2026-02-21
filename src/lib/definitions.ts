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
  churchId: string;
  avatarUrl: string;
  avatarHint: string;
  status: MemberStatus;
  contactPersonName?: string;
  contactPersonEmail?: string;
};

export type MemberWithDetails = Member & {
  church: Church;
};
