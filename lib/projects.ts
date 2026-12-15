// Genuine projects go here once Richard supplies photographs and details.
// Nothing in this list may be invented. Leave it empty until real work is provided.
export type Project = {
  slug: string;
  title: string;
  sector: "Residential" | "Commercial" | "Industrial";
  location: string; // suburb only
  summary: string;
  services: string[];
  cover: string; // /projects/<slug>/cover.jpg
  before?: string;
  after?: string;
};

export const PROJECTS: Project[] = [];
