/**
 * Site photography. All images are from Pexels and used under the Pexels License
 * (free for commercial use, no attribution required). Sources are kept here for reference.
 * Files live in public/images as optimised WebP.
 */
export type SitePhoto = { src: string; alt: string; w: number; h: number; source: string };

const p = (name: string, alt: string, w: number, h: number, id: number): SitePhoto => ({
  src: `/images/${name}.webp`,
  alt,
  w,
  h,
  source: `https://www.pexels.com/photo/${id}/`,
});

export const PHOTOS = {
  constructionSite: p("construction-site", "Two construction workers in hard hats at a building site in India", 1400, 934, 32826199),
  constructionTeam: p("construction-team", "Construction workers in safety vests and helmets working on a site in Delhi", 1400, 934, 30592258),
  welder: p("welder", "A welder cutting a steel pipe with sparks flying in a workshop in Kolkata", 1400, 1400, 4305372),
  electrician: p("electrician", "An electrician repairing street wiring on a pole in Haryana", 1400, 1866, 36892097),
  textileWorker: p("textile-worker", "A smiling textile worker at her sewing machine in an Indian factory", 1400, 934, 31212954),
  logistics: p("logistics", "A truck loaded with sacks outside a warehouse in Chhattisgarh", 1000, 1333, 15733306),
  factoryWorker: p("factory-worker", "A factory worker smiling while operating machinery", 1400, 934, 31335990),
  warehouse: p("warehouse", "A warehouse associate checking stock along a long aisle of racks", 1400, 934, 31112250),
  warehousePicker: p("warehouse-picker", "A warehouse worker picking items from blue storage bins", 1400, 934, 31112242),
  acTrainingLab: p("ac-training-lab", "A trainee servicing an air conditioner in a training lab in New Delhi", 1400, 934, 33671149),
  electronicsTrainer: p("electronics-trainer", "An instructor repairing a circuit board in an electronics training workshop", 1400, 934, 35155421),
  technician: p("technician", "A technician testing equipment with a multimeter in a repair workshop", 1400, 1050, 35872217),
  mechanic: p("mechanic", "A mechanic rebuilding an engine in a garage in India", 1400, 931, 8477256),
  team: p("team", "Two quality inspectors at a textile inspection table", 1400, 934, 31336022),
  garmentWorker: p("garment-worker", "A garment worker folding clothes in a finishing unit", 1400, 934, 31259218),
} satisfies Record<string, SitePhoto>;
