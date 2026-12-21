export type BeachHighlight = "calm-water" | "family" | "lively" | "windsurf";

export type AdminBeach = {
  id: string;
  name: string;
  description: string | null;
  location: string;
  highlight: BeachHighlight;
  image: string;
  mapUrl: string;
  status: "DRAFT" | "PUBLISHED";
  sortOrder: number;
};

export type AdminBeachInput = Omit<AdminBeach, "id">;