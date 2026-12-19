import React from 'react';

/** A recurring prop: paper work becomes a button press, then a bigger pile. */
export const StoryDevice: React.FC<{shot:string;progress:number;color:string}> = ({shot,progress,color}) => {
  const button = shot === 'insert' || shot === 'action';
  const n = shot === 'close' ? 9 : shot === 'consequence' ? 6 : 3;
  const press = progress >= .35;
  return <svg aria-hidden="true" viewBox="0 0 320 190" style={{position:'absolute',top:'25%',left:'32%',width:'36%',zIndex:8,overflow:'visible'}}>
    {button ? <g>
      <rect x="48" y="111" width="224" height="48" rx="18" fill="#151824" stroke={color} strokeWidth="4" />
      <ellipse cx="160" cy={press ? 107 : 87} rx="70" ry="28" fill={color} stroke="#151824" strokeWidth="6" />
      <path d="M149 79l31 13-31 13z" fill="#151824" transform={press?'translate(0 18)':undefined} />
    </g> : Array.from({length:n},(_,i)=><g key={i} transform={`translate(${66+i*5} ${124-i*11}) rotate(${i%2?4:-5})`}>
      <rect width="165" height="54" rx="5" fill="#fff0d0" stroke="#24232d" strokeWidth="3" />
      <path d="M17 17h80M17 28h54M17 39h71" stroke="#626070" strokeWidth="3" />
      <rect x="108" y="16" width="41" height="22" fill="none" stroke="#c13141" strokeWidth="4" />
    </g>)}
  </svg>;
};
