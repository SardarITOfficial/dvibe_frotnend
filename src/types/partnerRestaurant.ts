export type PartnerRestaurantStatus = "OPEN" | "CLOSED" | "INACTIVE";

export type PartnerOpeningHours = Record<string, string>;

export type PartnerRestaurant = {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  address: string;
  latitude: number | null;
  longitude: number | null;
  phone: string;
  whatsappNumber: string | null;
  email: string | null;
  openingHours: PartnerOpeningHours | null;
  coverImage: string | null;
  logo: string | null;
  takeawayEnabled: boolean;
  priceLevel: number | null;
  categories: string[];
  status: PartnerRestaurantStatus;
};

export type PartnerRestaurantInput = Partial<
  Omit<PartnerRestaurant, "id" | "slug" | "status">
>;

export type CreatePartnerRestaurantInput = PartnerRestaurantInput &
  Pick<PartnerRestaurant, "name" | "address" | "phone">;

export type PartnerMedia = {
  id: string;
  url: string;
  fileName: string;
  fileType: string;
  fileSize: number;
};

export type PartnerPhoto = {
  id: string;
  mediaId: string;
  sortOrder: number;
  media: PartnerMedia;
};
