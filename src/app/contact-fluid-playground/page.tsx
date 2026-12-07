'use client';
import FluidField from '@/sections/contact/FluidField';
export default function Playground(){return <main style={{position:'fixed',inset:0,background:'#000',color:'#fff',fontFamily:'Arial'}}><FluidField/><aside style={{position:'absolute',zIndex:2,left:24,top:20,pointerEvents:'none'}}><small>GPU FLUID STUDY</small><h1 style={{fontSize:22,fontWeight:400}}>Move or drag to disturb the field</h1><p>WebGL2 · velocity advection · pressure projection</p></aside></main>}
