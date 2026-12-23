import bfare from './bfare.json';

// Interactive app prototypes, keyed by project id. Screens live in public/prototypes/<name>/.
const PROTOTYPES = { [bfare.id]: bfare };

export function prototypeFor(projectId) {
  return PROTOTYPES[projectId] || null;
}
