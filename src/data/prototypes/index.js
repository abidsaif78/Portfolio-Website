import bfare from './bfare.json';
import revivee from './revivee.json';

// Interactive app prototypes. Screens live in public/prototypes/<name>/ (see scripts/build_prototype.py).
// Each prototype is attached to the project ids it should appear on.
const ATTACH = [
  [['03'], bfare],
  [['02', '20'], revivee],
];

const PROTOTYPES = Object.fromEntries(ATTACH.flatMap(([ids, proto]) => ids.map(id => [id, proto])));

export function prototypeFor(projectId) {
  return PROTOTYPES[projectId] || null;
}
