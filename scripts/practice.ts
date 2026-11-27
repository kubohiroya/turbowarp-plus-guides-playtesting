import {createHash} from 'node:crypto';
import {strToU8} from 'fflate';

function addSprite(project: any, files: Record<string, Uint8Array>, layer: number,
  name: string, blocks: Blocks, size = 50, variables = {}) {
  const svg = '<svg xmlns="http://www.w3.org/2000/svg" width="60" height="60"><path d="M30 2 37 21 58 22 42 36 48 57 30 45 12 57 18 36 2 22 23 21Z" fill="#ffc857" stroke="#ad6b20" stroke-width="2"/></svg>';
  const assetId = createHash('md5').update(svg).digest('hex'), md5ext = assetId + '.svg';
  files[md5ext] = strToU8(svg);
  project.targets.splice(1, 0, {isStage: false, name, variables, lists: {}, broadcasts: {},
    blocks, comments: {}, currentCostume: 0,
    costumes: [{name: '星', assetId, md5ext, dataFormat: 'svg', rotationCenterX: 30, rotationCenterY: 30}],
    sounds: [], volume: 100, layerOrder: layer, visible: false, x: 0, y: 0, size,
    direction: 90, draggable: false, rotationStyle: "don't rotate"});
}

type Blocks = Record<string, unknown>;

function script(blocks: Blocks, id: string, opcode: string, next: string | null,
  parent: string | null, inputs = {}, fields = {}, position?: [number, number], shadow = false) {
  blocks[id] = {opcode, next, parent, inputs, fields, shadow, topLevel: !!position,
    ...(position ? {x: position[0], y: position[1]} : {})};
}
const text = (s: string) => [1, [10, s]];
const number = (n: number) => [1, [4, String(n)]];

import {addStars} from './star.ts';

export function addPractice(project: any, files: Record<string, Uint8Array>, layer: number) {
  addStars(project, files, layer);
  const blocks: Blocks = {};
  script(blocks, 'hint-key', 'event_whenkeypressed', 'hint-show', null, {}, {KEY_OPTION: ['h', null]}, [40, 40]);
  script(blocks, 'hint-show', 'looks_show', 'hint-say', 'hint-key');
  script(blocks, 'hint-say', 'looks_sayforsecs', 'hint-hide', 'hint-show', {MESSAGE: text('Gキーで星を出す'), SECS: number(3)});
  script(blocks, 'hint-hide', 'looks_hide', null, 'hint-say');
  addSprite(project, files, layer + 1, '案内係', blocks, 30);
}
