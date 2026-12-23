import {parse,train,evaluate} from './model.mjs';
const $=id=>document.getElementById(id);
const modes={biased:'A',balanced:'B',rule:'C'};
const mode=()=>document.querySelector('input[name=mode]:checked').value;
const label=x=>x==='stand'?'待':'進';
const records=new Map();
let data;
function card(r){
  const y=72-r.arm*.62;
  return `<figure><svg aria-hidden="true" viewBox="0 0 96 110" style="background:${r.bg?'#ffe5a0':'#bedff8'}">
  <g fill="none" stroke="#233753" stroke-width="5" stroke-linecap="round"><circle cx="48" cy="23" r="11"/>
  <path d="M48 34V69L31 99M48 69L65 99M48 43L22 70M48 43L78 ${y}"/></g></svg>
  <figcaption>${r.id}・${label(r.truth)}<br>腕${r.arm}・${r.bg?'黄':'青'}</figcaption></figure>`;
}
function change(){
  const m=mode(),model=train(data,m==='biased');
  $('cards').innerHTML=model.rows.map(card).join('');
  const point=p=>'（'+p.arm+'、'+p.bg+'）';
  $('center').textContent=m==='rule'?'Cは上の例を学習に使わない。腕の高さだけで判定する。':
    '学習した中心（腕、背景）　待つ'+point(model.stand)+'　進む'+point(model.kime);
  $('report').replaceChildren();
  $('examples').replaceChildren();
}
function table(caption,head,body){
  return '<table><caption>'+caption+'</caption><thead><tr>'+head.map(h=>'<th scope="col">'+h+'</th>').join('')+'</tr></thead><tbody>'+body+'</tbody></table>';
}
function matrix(title,[a,b,c,d]){
  const n=a+b+c+d;
  return table(title,['正解 ↓','予測：待','予測：進','誤り'],
    `<tr><th scope="row">待つ</th><td class="good big">${a}</td><td class="bad big">${b}</td><td>${b}/${a+b}</td></tr>
    <tr><th scope="row">進む</th><td class="bad big">${c}</td><td class="good big">${d}</td><td>${c}/${c+d}</td></tr>`)+
    `<b>正解 ${a+d}/${n}（${Math.round((a+d)*100/n)}%）</b>　勝手に進む ${b}件 ／ 見落とす ${c}件`;
}
function examples(rows,other){
  return table('例ごとの判定',['例','腕','背景','正解','予測',...(other?['逆の背景']:[])],rows.map((r,i)=>
    `<tr class="${r.truth!==r.pred?'miss':''}"><td>${r.id}</td><td>${r.arm}</td><td>${r.bg?'黄':'青'}</td><td>${label(r.truth)}</td><td>${label(r.pred)}${r.truth!==r.pred?' ×':''}</td>${other?'<td>'+label(other[i].pred)+'</td>':''}</tr>`).join(''));
}
function ready(){
  $('reveal').disabled=$('pick').disabled||!$('reason').value.trim()||!Object.keys(modes).every(m=>records.has(modes[m]+' 元'));
}
$('run').onclick=()=>{
  const m=mode(),flip=$('flip').checked;
  const {counts,rows}=evaluate(data,m,flip);
  const other=evaluate(data,m,!flip).rows;
  const changed=rows.filter((r,i)=>r.pred!==other[i].pred).length;
  const key=modes[m]+(flip?' 反転':' 元');
  $('report').innerHTML=matrix(key+'の混同行列',counts);
  $('examples').innerHTML='<p>背景だけを逆にすると予測が変わる例　'+changed+'/10</p>'+examples(rows,other);
  records.set(key,counts);
  $('history').innerHTML=table('比較用10例',['方式・背景','正解','勝手に進む','見落とし'],
    [...records].map(([k,[a,b,c,d]])=>`<tr><td>${k}</td><td>${a+d}/10</td><td>${b}/6</td><td>${c}/4</td></tr>`).join(''));
  ready();
};
$('reason').oninput=ready;
$('reveal').onclick=()=>{
  const m=$('pick').value;
  const {counts,rows}=evaluate(data,m,false,'final');
  $('finalReport').innerHTML=matrix(modes[m]+'の最終確認',counts)+examples(rows);
  $('hint').textContent='最終確認の結果と、最初の採用理由を照らし合わせよう。';
  $('pick').disabled=$('reason').disabled=$('reveal').disabled=true;
};
$('reset').onclick=()=>{
  records.clear();
  $('reason').value='';
  $('reason').disabled=$('pick').disabled=false;
  $('pick').selectedIndex=0;
  $('flip').checked=false;
  document.querySelector('[value=biased]').checked=true;
  $('history').replaceChildren();
  $('finalReport').replaceChildren();
  $('hint').textContent='記録を消しました。同じ6例は、もう初見の評価には使えません。';
  change();ready();
};
$('reset').disabled=true;
$('choices').onchange=$('flip').onchange=change;
try{
  const response=await fetch('poses.csv');
  if(!response.ok) throw Error(response.status);
  data=parse(await response.text());
  change();
  $('choices').disabled=$('flip').disabled=$('run').disabled=$('reset').disabled=false;
}catch(e){
  $('center').textContent='架空データを読み込めませんでした。ページを再読み込みしてください。';
}
