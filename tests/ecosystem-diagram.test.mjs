import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { unified } from 'unified';
import remarkParse from 'remark-parse';
import remarkEcosystemDiagram from '../scripts/remark-ecosystem-diagram.mjs';

const parser = unified().use(remarkParse);
const transform = remarkEcosystemDiagram();

test('the homepage SVG has one aligned link per library, in reading order', async () => {
  const tree = parser.parse(await readFile(new URL('../docs/index.md', import.meta.url), 'utf8'));
  const svg = await readFile(new URL('../static/assets/diagrams/longitudeone-spatial-ecosystem.svg', import.meta.url), 'utf8');
  transform(tree);

  const frame = tree.children.find((node) => node.data?.hProperties.className.includes('ecosystem-diagram-frame'));
  const [image, list] = frame.children[0].children;
  assert.equal(image.children[0].url, './assets/diagrams/longitudeone-spatial-ecosystem.svg');
  assert.deepEqual(list.children.map(({ children }) => children[0].children[0].url), [
    'doctrine-spatial/index.md',
    'spatial-decoder/index.md',
    'spatial-validator/index.md',
    'spatial-transformer/index.md',
    'spatial-encoder/index.md',
    'spatial-types/index.md',
    'spatial-core/index.md',
    'geo-parser/index.md',
    'wkt-parser/index.md',
    'wkb-parser/index.md',
  ]);
  assert.match(svg, />🧩 Geo Parser<\/text>/);
  assert.match(svg, />🔤 WKT Parser<\/text>/);
  assert.match(svg, />🔢 WKB Parser<\/text>/);
  let lastLabel = -1;
  for (const { children } of list.children) {
    const label = children[0].children[0].children[0].value.replace('⚛️ ', '⚛ ');
    const position = svg.indexOf(`>${label}</text>`);
    assert.ok(position > lastLabel, label);
    lastLabel = position;
  }
});

test('other illustrations are unchanged and an incomplete diagram is rejected', () => {
  const tree = parser.parse('![Other illustration](./assets/other.svg)');
  const original = structuredClone(tree);
  transform(tree);
  assert.deepEqual(tree, original);

  assert.throws(() => transform(parser.parse('![Diagram](./assets/diagrams/longitudeone-spatial-ecosystem.svg)')), /ten roadmap links/);
});
