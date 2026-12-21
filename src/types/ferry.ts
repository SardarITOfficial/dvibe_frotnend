export type FerrySailing = {
  id: string;
  direction: "DEPARTURE" | "ARRIVAL";
  from: string;
  to: string;
  time: string;
  operator: string;
  days: number[];
  status: "ON_SCHEDULE" | "DELAYED" | "CANCELLED";
  isPublished: boolean;
  updatedAt: string;
};

export type FerrySailingInput = Omit<FerrySailing, "id" | "updatedAt">;