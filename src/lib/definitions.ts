export type Member = {
  id: string;
  name: string;
  email: string;
  phone: string;
  address: string;
  joinDate: string;
  familyId?: string;
  avatarUrl: string;
  avatarHint: string;
};

export type Family = {
  id: string;
  name: string;
};

export type MemberWithFamily = Member & { family?: Family };
