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

export const transactionTypes = ['Ingreso', 'Egreso'] as const;
export type TransactionType = (typeof transactionTypes)[number];

export const transactionCategories = [
    'Diezmos y Ofrendas',
    'Ofrendas Especiales',
    'Fondo de Construcción',
    'Eventos Especiales',
    'Gastos Operativos',
    'Servicios Públicos',
    'Alquiler',
    'Misiones',
    'Ayuda Social',
    'Otros',
] as const;
export type TransactionCategory = (typeof transactionCategories)[number];

export type Transaction = {
  id: string;
  date: string;
  description: string;
  amount: number;
  type: TransactionType;
  category: TransactionCategory;
  churchId: string;
};

export type Event = {
  id: string;
  title: string;
  description: string;
  date: string; // ISO string
  churchId: string;
};
