/** The `concepts` tab of the Sheet, worked out from the content files and scenes. */
import { conceptIds, getConcept } from '../src/lib/content';
import type { Scene } from '../src/kit/types';

const scenes = import.meta.glob<{ default: Scene }>('../src/scenes/*/scene.config.ts', { eager: true });

export function conceptsBlock(): string {
  const rows = conceptIds.map((id) => {
    const c = getConcept(id);
    const { controls, views } = scenes[`../src/scenes/${id}/scene.config.ts`].default;
    const keys = [...(views ? ['view'] : []), ...controls.filter((k) => !k.teacherOnly).map((k) => k.key)];
    return [id, c.title, c.class, c.version, keys.join(', '), c.challenges.map((g) => g.id).join(', ')];
  });
  return `// BEGIN CONCEPTS\nconst CONCEPTS = [\n${rows.map((r) => `  ${JSON.stringify(r)},\n`).join('')}];\n// END CONCEPTS`;
}
