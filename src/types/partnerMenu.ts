export type PartnerTranslations = Record<
  string,
  { name?: string; description?: string }
>;

export type PartnerMenuItem = {
  id: string;
  categoryId: string;
  name: string;
  description: string | null;
  translations: PartnerTranslations | null;
  price: string;
  image: string | null;
  isAvailable: boolean;
};

export type PartnerMenuCategory = {
  id: string;
  name: string;
  description: string | null;
  translations: PartnerTranslations | null;
  sortOrder: number;
  isActive: boolean;
  items: PartnerMenuItem[];
};

export type PartnerCategoryInput = {
  name?: string;
  description?: string | null;
  translations?: PartnerTranslations | null;
  sortOrder?: number;
  isActive?: boolean;
};

export type CreatePartnerCategoryInput = PartnerCategoryInput & {
  name: string;
};

export type PartnerItemInput = {
  categoryId?: string;
  name?: string;
  description?: string | null;
  translations?: PartnerTranslations | null;
  price?: number;
  image?: string | null;
};

export type CreatePartnerItemInput = PartnerItemInput & {
  categoryId: string;
  name: string;
  price: number;
};