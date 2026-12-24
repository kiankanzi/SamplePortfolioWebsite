/*
  Plates: the close-up pictures that open a page. Each is a shot of one of our own 3D watches,
  rendered by scripts/render-plates.mjs to public/editorial/plates/<key>.webp.

    watch   product slug whose appearance is used
    turn    watch rotation [x, y, z]
    aim     the point on the watch in focus, in its own units (1 = 10 mm, dial faces +Z)
    dist    camera distance from that point
    frame   where the point sits on the picture, as a share of width and height from the centre
    lens    size of the lens opening: larger means a shallower depth of field
    room    how far the studio is turned, which places the highlights
    light   exposure
*/
const low = { turn: [-0.76, -0.3, 0.52], dist: 5.4, frame: [0.2, 0.02], lens: 0.13, room: 0.3, light: 0.92 };
const crown = { turn: [-0.2, -1.02, 0.12], dist: 6.2, frame: [0.16, 0], lens: 0.12, room: 0.4, light: 0.9 };
const wide = { turn: [-0.5, -0.62, 0.3], dist: 8.6, frame: [0.21, 0.02], lens: 0.13, room: -0.4, light: 0.92 };
const flat = { turn: [-0.74, -0.18, -0.22], dist: 6.6, frame: [0.24, -0.02], lens: 0.1, room: 0.1, light: 0.88 };

export const PLATES = {
  // Pages
  watches: { ...low, watch: "omega-speedmaster-moonwatch-professional-310-30-42-50-01-001", aim: [-0.5, 0.1, 0.16] },
  maisons: { ...flat, watch: "patek-philippe-nautilus-5811-1g-001", aim: [0.2, 0.3, 0.16], dist: 7.4 },
  journal: { turn: [0.5, Math.PI + 0.5, 0.35], watch: "rolex-submariner-date-126610ln", aim: [-0.35, -0.5, -0.26], dist: 4.6, frame: [0.18, 0.02], lens: 0.12, room: -0.1, light: 0.95 },
  about: { ...wide, watch: "audemars-piguet-royal-oak-jumbo-extra-thin-16202st", aim: [0.5, 0.7, 0.3], dist: 6.4 },
  anatomy: { turn: [-0.55, -0.95, 0.2], watch: "rolex-submariner-date-126610ln", aim: [0, 0.2, 0.9], dist: 15.5, frame: [0.17, 0], lens: 0.22, room: 0.1, light: 0.95, open: 1 },
  complications: { ...low, watch: "audemars-piguet-royal-oak-perpetual-calendar-26579ce", aim: [0.1, 0.25, 0.16], dist: 5.8, room: 0.5, light: 1 },
  care: { ...crown, watch: "rolex-gmt-master-ii-126710blro", aim: [2.0, 0, -0.05] },

  // Collections
  "collection-divers": { ...low, watch: "omega-seamaster-diver-300m-210-30-42-20-03-001", aim: [0.4, 0.9, 0.3] },
  "collection-chronographs": { ...flat, watch: "rolex-cosmograph-daytona-126500ln", aim: [0.35, -0.2, 0.16], dist: 6 },
  "collection-dress": { ...wide, watch: "cartier-tank-louis-cartier-large-wgta0067", aim: [0.1, 0.4, 0.2], dist: 6.4 },
  "collection-pilot": { ...low, watch: "breitling-navitimer-b01-chronograph-43-ab0138211b1p1", aim: [0.5, 0.6, 0.3], dist: 6 },
  "collection-integrated-bracelet": { ...wide, watch: "patek-philippe-nautilus-5811-1g-001", aim: [0.2, -1.5, 0.1], dist: 7 },
  "collection-gmt-travel": { ...low, watch: "rolex-gmt-master-ii-126710blro", aim: [0.5, 1.1, 0.36], room: 0.1 },
  "collection-haute-horlogerie": { ...wide, watch: "richard-mille-rm-72-01-lifestyle-chronograph-white-ceramic", aim: [0.1, 0.2, 0.1], dist: 7.4 },
  "collection-modern-icons": { ...crown, watch: "hublot-big-bang-unico-titanium-44-421-nx-1170-rx", aim: [1.6, 0.4, 0.2], dist: 7 },

  // Maisons
  "brand-rolex": { ...low, watch: "rolex-submariner-date-126610ln", aim: [0.3, 1.0, 0.36], dist: 5.6 },
  "brand-omega": { ...flat, watch: "omega-speedmaster-moonwatch-professional-310-30-42-50-01-001", aim: [0.7, 0.2, 0.2], dist: 6 },
  "brand-patek-philippe": { ...wide, watch: "patek-philippe-nautilus-5811-1g-001", aim: [0.4, 0.5, 0.2], dist: 6.6 },
  "brand-audemars-piguet": { ...low, watch: "audemars-piguet-royal-oak-selfwinding-15510st", aim: [0.4, 0.8, 0.3], dist: 6 },
  "brand-tag-heuer": { ...wide, watch: "tag-heuer-monaco-calibre-11-caw211p-fc6356", aim: [0.2, 0.3, 0.2], dist: 7.2 },
  "brand-tudor": { ...crown, watch: "tudor-black-bay-58-m79030n-0001", aim: [1.9, 0, -0.05], dist: 6.8 },
  "brand-cartier": { ...wide, watch: "cartier-santos-de-cartier-large-wssa0018", aim: [0.3, 0.4, 0.2], dist: 7 },
  "brand-breitling": { ...flat, watch: "breitling-navitimer-b01-chronograph-43-ab0138211b1p1", aim: [0.6, 0.5, 0.2], dist: 6 },
  "brand-iwc": { ...wide, watch: "iwc-portugieser-chronograph-iw371617", aim: [0.2, 0.5, 0.2], dist: 7 },
  "brand-hublot": { ...wide, watch: "hublot-big-bang-unico-titanium-44-421-nx-1170-rx", aim: [0.3, 0.5, 0.2], dist: 7 },
  "brand-seiko": { ...low, watch: "seiko-prospex-turtle-srp777", aim: [0.4, 0.8, 0.3], dist: 6.4 },
  "brand-richard-mille": { ...wide, watch: "richard-mille-rm-11-03-automatic-flyback-chronograph-titanium", aim: [0.2, 0.4, 0.2], dist: 7.6 },
};

export const plateSrc = (key) => (PLATES[key] ? `/editorial/plates/${key}.webp` : null);
