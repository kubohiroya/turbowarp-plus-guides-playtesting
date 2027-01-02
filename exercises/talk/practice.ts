// SPDX-License-Identifier: MPL-2.0
import {block, named, wait} from '@kubohiroya/turbowarp-plus-guides-template/src/talk-sprite-builder.mjs';
import {starPractice} from '@kubohiroya/turbowarp-plus-guides-template/src/talk-star-practice.mjs';
export function createPractice(unit: string, title: string) {
    const practice = starPractice('playtesting', unit, title);
    const b = practice.builder;
    b.variable('案内文', ['change', 'again', 'iterate'].includes(unit) ? 'Gキーで星を出す' : '');
    // Named blocks let lesson lines point at them: {block: hkey}.
    b.stack([named('hkey', b.key('h')), block('looks_show'), named('show', b.say(b.read('案内文'))), wait(3), b.say(''), block('looks_hide')], 30, 588);
    b.note('Gは星を5個並べます。Hは変数「案内文」を3秒表示します。案内文だけを変えて比較し、遊び手の実際の行動と自分の推測を別々に記録します。',
        {x: 411, y: 796, width: 390, height: 164});
    return practice;
}
