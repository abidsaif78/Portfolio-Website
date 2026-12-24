// Interactive app prototypes. Screens live in public/prototypes/<name>/ (see scripts/build_prototype.py).
// Each prototype's data is a separate chunk that loads only when a visitor opens it.
const LOADERS = {
  '03': () => import('./bfare.json'),
  '02': () => import('./revivee.json'),
  '20': () => import('./revivee.json'),
  '21': () => import('./metrash.json'),
  '01': () => import('./resumee.json'),
  '05': () => import('./glowjoin.json'),
  '08': () => import('./pacha.json'),
  '45': () => import('./kulud.json'),
};

export const hasPrototype = (projectId) => Object.hasOwn(LOADERS, projectId);

export async function loadPrototype(projectId) {
  const module = await LOADERS[projectId]();
  return module.default;
}
