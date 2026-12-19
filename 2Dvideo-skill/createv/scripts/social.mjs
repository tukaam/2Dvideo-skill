export const placements = {shorts:[21,8,17], reels:[24,8,17], tiktok:[26,8,19]};
export const budgets = {short:24, standard:40, extended:60};
const weights = {hook:.65, pause:.8, hard:1.05, demo:1.45, proof:1.35, win:1.1, loop:.75};
export function schedule(plan, seconds, fps) {
  const total = Math.round(seconds * fps);
  const w = plan.map(({role,line}) => (weights[role] ?? 1) + Math.min(1, line.split(/\s+/).length / 18));
  const sum = w.reduce((a,b)=>a+b,0);
  let start=0, cumulative=0;
  return w.map((n,i)=>{cumulative+=n; const end=i===w.length-1?total:Math.round(total*cumulative/sum); const result=[start/fps,(end-start)/fps]; start=end; return result;});
}
export function direction(role, opening) {
  if (role==='hook') return {shot:opening, transition:'hardCut', intent:'show the premise before explaining it'};
  if (['pause','cost'].includes(role)) return {shot:'reaction',transition:'hold',intent:'notice, freeze, react'};
  if (['demo','shift'].includes(role)) return {shot:'insert',transition:'matchCut',intent:'show the action and its result'};
  if (['count','proof'].includes(role)) return {shot:'graphic',transition:'hardCut',intent:'make the evidence readable'};
  if (role==='win') return {shot:'close',transition:'push',intent:'land the payoff'};
  return {shot:'wide',transition:'hardCut',intent:'establish the relationship'};
}
const stamp = seconds => new Date(Math.round(seconds*1000)).toISOString().slice(11,23).replace('.',',');
export function subtitles(scenes, lang) {
  return scenes.map((s,i)=>`${i+1}\n${stamp(s.startSeconds)} --> ${stamp(s.startSeconds+s.durationSeconds)}\n${s[lang==='hi'?'voHi':'voEn']}\n`).join('\n');
}
