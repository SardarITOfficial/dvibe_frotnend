export type PublicReview = {
  id: string;
  customerName: string;
  rating: number;
  comment: string | null;
  createdAt: string;
};

export type RestaurantReviews = {
  summary: { average: number; count: number };
  reviews: PublicReview[];
};