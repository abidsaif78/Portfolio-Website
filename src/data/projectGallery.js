// Gallery page numbers for interface work in projects that also include brand guidelines.
const PRODUCT_PAGES = {
  '01': [1, 49, 4, 10, 11, 12, 13, 14, 15],
  '03': [1, 13, 14, 17, 18, 20, 21, 23],
  '04': [1, 39, 40, 41, 42, 33, 43, 44, 45, 46],
  '05': [42, 3, 4, 11, 12, 14, 45, 46, 48],
  '08': [13, 15, 16, 17, 18, 20, 21, 49, 50, 51],
  '16': [1, 28, 29, 30, 31, 32, 33, 34, 35, 36, 37, 38, 39, 40, 41, 21, 24, 25, 43, 44, 45, 46],
};

// These projects place their brand guidelines after the product case study.
const BRAND_START = { '01': 18, '03': 28, '05': 21, '08': 27 };

export function projectGallery(project) {
  const screens = project.screens?.length ? project.screens : [project.image].filter(Boolean);
  const all = screens.map((_, index) => index);
  const uiux = PRODUCT_PAGES[project.id]?.map(page => page - 1).filter(index => screens[index]);
  if (!uiux?.length) return { screens, all };
  const brand = all.filter(index => index >= (BRAND_START[project.id] || 1) - 1 && !uiux.includes(index));
  return brand.length ? { screens, all, uiux, brand } : { screens, all };
}
