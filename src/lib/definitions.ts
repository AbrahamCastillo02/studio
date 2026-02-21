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
};

export type Family = {
  id: string;
  name: string;
};

export type MemberWithDetails = Member & { 
  family?: Family,
  church: Church 
};
