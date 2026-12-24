/*
  The homepage photographs: our own 3D watches and movement, shot in Blender
  (scripts/photography). Every watch shown belongs to a product in the catalogue; a section
  leaves out a watch that is no longer published.
*/
const dir = "/editorial/home";
export const photo = (name) => `${dir}/${name}.webp`;
export const front = (slug) => photo(`front-${slug}`);

export const HERO = "rolex-submariner-date-126610ln";
export const LEAD = "rolex-day-date-40-228235";

// Front views taken at one distance, so side by side they keep their real proportions.
export const FRONTS = [
  "rolex-submariner-date-126610ln",
  "omega-speedmaster-moonwatch-professional-310-30-42-50-01-001",
  "cartier-tank-louis-cartier-large-wgta0067",
  "audemars-piguet-royal-oak-selfwinding-15510st",
  "patek-philippe-calatrava-6119g-001",
  "rolex-day-date-40-228235",
];

// Which of them stands for a collection.
export const COLLECTION_WATCH = {
  dress: "cartier-tank-louis-cartier-large-wgta0067",
  chronographs: "omega-speedmaster-moonwatch-professional-310-30-42-50-01-001",
  "integrated-bracelet": "audemars-piguet-royal-oak-selfwinding-15510st",
};
