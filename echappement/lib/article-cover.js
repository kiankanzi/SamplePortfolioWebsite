/*
  The picture of an article. Ours have photographs from the homepage sessions
  (scripts/photography), which fill their frame. A cover chosen in Admin always wins; it is
  shown whole.
*/
const PHOTOS = {
  "reading-a-movement": "journal-escapement",
  "caring-for-a-mechanical-watch": "craft-winding",
  "what-chronometer-certification-actually-tests": "craft-balance",
  "ceramic-titanium-and-carbon": "journal-ceramic",
  "the-case-for-hand-wound-movements": "journal-crown",
  "how-a-swiss-lever-escapement-divides-time": "craft",
};

export function articleCover({ slug, coverImage }) {
  const own = PHOTOS[slug] && coverImage === `/editorial/${slug}.webp`;
  return own ? { src: `/editorial/home/${PHOTOS[slug]}.webp`, fit: "object-cover" } : { src: coverImage, fit: "object-contain" };
}
