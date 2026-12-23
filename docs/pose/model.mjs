export function parse(text){
  return text.trim().split(/\r?\n/).slice(1).map(line=>{
    const [id,split,truth,arm,bg]=line.split(',');
    return {id,split,truth,arm:+arm,bg:+bg};
  });
}
export function train(data,biased){
  const rows=data.filter(r=>r.split==='train').map(r=>({
    ...r,bg:biased?(r.truth==='stand'?0:100):r.bg
  }));
  function center(label){
    const group=rows.filter(r=>r.truth===label);
    const mean=k=>group.reduce((n,r)=>n+r[k],0)/group.length;
    return {arm:mean('arm'),bg:mean('bg')};
  }
  return {rows,stand:center('stand'),kime:center('kime')};
}
export function evaluate(data,mode,flip=false,split='compare'){
  const model=train(data,mode==='biased');
  const counts=[0,0,0,0];
  const rows=data.filter(r=>r.split===split).map(r=>{
    const bg=flip?100-r.bg:r.bg;
    const d=c=>(r.arm-c.arm)**2+(bg-c.bg)**2;
    const pred=(mode==='rule'?r.arm>=65:d(model.kime)<d(model.stand))?'kime':'stand';
    counts[(r.truth==='stand'?0:2)+(pred==='stand'?0:1)]++;
    return {...r,bg,pred};
  });
  return {model,rows,counts};
}
