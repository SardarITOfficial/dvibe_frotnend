export type PartnerReviewStatus = "PENDING" | "APPROVED" | "HIDDEN";

export type PartnerReview = {
  id: string;
  customerName: string;
  rating: number;
  comment: string | null;
  status: PartnerReviewStatus;
  createdAt: string;
};

export type PartnerReviewList = {
  reviews: PartnerReview[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
};