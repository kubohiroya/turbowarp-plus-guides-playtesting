// World distances and screen coordinates in the lesson's logical 480 × 300 viewport.
export const towers = [
  {name:'A', x:-110,h:80,z:240,color:'#116f83'},
  {name:'B', x:0,h:120,z:480,color:'#9e461b'},
  {name:'C', x:110,h:100,z:300,color:'#554fa0'}
]
export function transform(x,y,scale,angle,dx,dy) {
  const a=angle*Math.PI/180
  return [dx+scale*(x*Math.cos(a)-y*Math.sin(a)),dy+scale*(x*Math.sin(a)+y*Math.cos(a))]
}
export function project(x,y,z,perspective) {
  if (!(z>0)) throw RangeError('カメラの前に置こう')
  const k=perspective ? 240/z : 1
  return [240+k*x,200-k*y]
}
export function pixels(width) {
  return width*(width*5/8)*4
}
export function resolution(ms,save) {
  return save || ms>16.67 ? 240 : 960
}
export function summary(rows) {
  if (!rows.length) return '未記録'
  const correct=rows.filter(r=>r.choice==='B').length
  return correct+' / '+rows.length+' 正解　平均 '+(rows.reduce((s,r)=>s+r.seconds,0)/rows.length).toFixed(1)+' 秒'
}
