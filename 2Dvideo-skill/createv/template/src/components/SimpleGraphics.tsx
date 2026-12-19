import React from 'react';

/** A flat, character-free layout: one idea and one animated diagram per beat. */
export const SimpleGraphics: React.FC<{role:string; text:string; progress:number; index:number; accent:string}> = ({role,text,progress,index,accent}) => {
  const ease=(x:number)=>1-Math.pow(1-Math.max(0,Math.min(1,x)),3);
  const t=ease(progress*4), q=ease((progress-.12)*4);
  const outcome=['win','proof','truth'].includes(role), problem=['hard','cost'].includes(role);
  return <div style={{position:'absolute',inset:0,background:'#101827',color:'#f8fafc',fontFamily:'Arial, sans-serif'}}>
    <div style={{position:'absolute',left:'10%',right:'20%',top:'13%',opacity:t,transform:`translateY(${(1-t)*22}px)`}}>
      <div style={{color:accent,fontSize:'clamp(18px,3vw,34px)',fontWeight:800,letterSpacing:4,marginBottom:24}}>{String(index).padStart(2,'0')} / {problem?'PROBLEM':outcome?'RESULT':role==='hook'?'THE IDEA':'NEXT STEP'}</div>
      <div style={{fontSize:'clamp(30px,6vw,72px)',lineHeight:1.09,fontWeight:800,overflowWrap:'anywhere'}}>{text}</div>
    </div>
    <svg viewBox="0 0 500 250" aria-hidden="true" style={{position:'absolute',left:'12%',width:'69%',top:'43%',overflow:'visible'}}>
      <rect x="4" y="4" width="492" height="242" rx="32" fill="#1a2539" stroke="#354662" strokeWidth="3" />
      {outcome ? <><circle cx="250" cy="125" r={60*q} fill="none" stroke={accent} strokeWidth="5"/><path d="M220 125l21 21 43-47" fill="none" stroke={accent} strokeWidth="10" strokeLinecap="round" strokeLinejoin="round" pathLength="1" strokeDasharray="1" strokeDashoffset={1-q}/></> : problem ? [0,1,2].map(i=><g key={i} opacity={ease(q*2-i*.32)} transform={`translate(${(1-q)*(-30+i*55)} 0)`}><rect x={110+i*23} y={133-i*29} width="238" height="47" rx="12" fill="#34465f" stroke={accent} strokeWidth="3"/><path d={`M${135+i*23} ${156-i*29}h96`} stroke="#b2c0d4" strokeWidth="4" strokeLinecap="round" /></g>) : <><path d="M105 125H395" stroke="#465875" strokeWidth="6"/><path d={`M105 125H${105+290*q}`} stroke={accent} strokeWidth="6"/>{[105,250,395].map((x,i)=><circle key={x} cx={x} cy="125" r={20+6*ease(q*3-i)} fill={q>=i/2?accent:'#34465f'} />)}</>}
    </svg>
  </div>;
};
