// SPDX-License-Identifier: MPL-2.0
// 「操作した後」の図の定義。描くのは `npm run figures:results`（共通テンプレート）。
export const results={
 'playtesting-question':{'practice-1':{expect:{'表示した数':5},count:5,caption:'作者側で確かめた結果：星が5個',alt:'Gのかたまりの帽子が赤い枠で囲まれている。ステージに星が五つ並ぶ。',show:['表示した数'],stage:true,
  edit(t){t.mark('key');return [{script:'key'}]},do:[['key','g'],['wait',900],['snap','Gを実行した後']]}},
 'playtesting-change':{'practice-1':{expect:{'案内文':'Gキーで星を出す'},says:['Gキーで星を出す',''],caption:'Hを実行した結果：案内文が3秒だけ出る',alt:'Hのかたまりの「案内文と言う」が赤い枠で囲まれている。実行した後は星が「Gキーで星を出す」と言い、3秒を過ぎると消える。',show:['案内文'],stage:true,
  edit(t){t.mark('show');return [{script:'hkey'}]},do:[['key','h'],['wait',700],['snap','Hを実行した後'],['wait',2900],['snap','3秒を過ぎた後']]},
  'practice-3':{expect:{'案内文':'Gキーを押そう','表示した数':5},says:['Gキーを押そう',''],caption:'案内文だけを変えた後：言葉は変わり、星は5個のまま',alt:'変数「案内文」が「Gキーを押そう」に変わっている。Hでは星が新しい文を言い、Gでは五つの星が並ぶ。',show:['案内文','表示した数'],stage:true,
  edit(t){Object.values(t.sprite.variables).find(v=>v[0]===t.say('案内文'))[1]=t.say('Gキーを押そう')},do:[['key','h'],['wait',700],['snap','Hを実行した後'],['wait',3000],['key','g'],['wait',900],['snap','案内が消えてからGを実行した後']]}},
 'playtesting-again':{'practice-1':{says:['Gキーで星を出す'],caption:'遊び手に見せる画面：案内文が出ている',alt:'Hのかたまりの帽子が赤い枠で囲まれている。ステージの星が「Gキーで星を出す」と言っている。',show:[],stage:true,expect:{},
  edit(t){t.mark('hkey');return [{script:'hkey'}]},do:[['key','h'],['wait',700],['snap','Hを実行した後']]}},
 'playtesting-iterate':{'practice-1':{expect:{},says:['Gキーで星を出す'],caption:'待つ時間だけを6秒に変えた案：5秒たっても、まだ読める',alt:'「3秒待つ」だった部分が6秒に変わり、赤い枠で囲まれている。5秒後も、星は「Gキーで星を出す」と言っている。',show:[],stage:true,
  edit(t){t.set(t.blocks.show.next,'DURATION',6);return [{script:'hkey'}]},do:[['key','h'],['wait',4900],['snap','Hを実行して約5秒後']]}},
};
