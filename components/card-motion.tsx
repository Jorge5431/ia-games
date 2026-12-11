'use client';
import { useGentleMotion } from './preferences-provider';

import { motion, useMotionValue, useSpring } from 'motion/react';
import type { ReactNode } from 'react';

export function CardMotion({children,index=0,tilt=false}: {children:ReactNode;index?:number;tilt?:boolean}) {
  const reduced=useGentleMotion();
  const x=useMotionValue(0);
  const y=useMotionValue(0);
  const rotateX=useSpring(x,{stiffness:250,damping:25});
  const rotateY=useSpring(y,{stiffness:250,damping:25});
  return <motion.article className="game-card" style={tilt ? {rotateX,rotateY,transformPerspective:1000} : undefined}
    initial={false} whileInView={reduced ? undefined : { opacity:[0,1], y:[18,0], filter:['blur(6px)','blur(0px)'] }}
    viewport={{once:true,amount:.18}} transition={{duration:.58,delay:Math.min(index,7)*.055,ease:[.22,.8,.22,1]}}
    whileTap={reduced ? undefined : {scale:.98,transition:{duration:.12}}}
    onPointerMove={event=>{
      if(!tilt||reduced||event.pointerType!=='mouse') return;
      const bounds=event.currentTarget.getBoundingClientRect();
      x.set((.5-(event.clientY-bounds.top)/bounds.height)*5);
      y.set(((event.clientX-bounds.left)/bounds.width-.5)*5);
    }}
    onPointerLeave={()=>{x.set(0);y.set(0);}}>{children}</motion.article>;
}
