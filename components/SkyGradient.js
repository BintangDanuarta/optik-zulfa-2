"use client";

import { useEffect, useRef } from "react";

// Crimson Sky, adapted from the supplied FeralUI export for this JavaScript site.
const VERTEX_SHADER = "attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}";
const FRAGMENT_SHADER = `
precision highp float;
uniform vec2 u_res;
uniform float u_t;
float rand2(vec2 n){return fract(sin(dot(n,vec2(12.9898,4.1414)))*43758.5453);}
float noise2(vec2 p){
  vec2 ip=floor(p);vec2 u=fract(p);u=u*u*(3.0-2.0*u);
  float m=mix(mix(rand2(ip),rand2(ip+vec2(1.,0.)),u.x),mix(rand2(ip+vec2(0.,1.)),rand2(ip+vec2(1.,1.)),u.x),u.y);
  return m*m;
}
float fbm4(vec2 x){
  float v=0.;float a=.5;
  mat2 rot=mat2(cos(.5),sin(.5),-sin(.5),cos(.5));
  for(int i=0;i<4;i++){v+=a*noise2(x);x=rot*x*2.+vec2(100.);a*=.5;}
  return v;
}
vec3 burn(vec3 base,vec3 blend,float op){return max(base+blend-vec3(1.),vec3(0.))*op+base*(1.-op);}
void main(){
  vec2 st=gl_FragCoord.xy/u_res-.5;st.x*=u_res.x/u_res.y;
  float time=u_t*.85;
  vec2 uv=st/(2.*.3971)+.5;
  uv+=vec2(fbm4(uv*.856+vec2(0.,time*.3)),fbm4(uv*.856+vec2(203.9,time*.3)))*.2632;
  uv.y-=.09;
  vec2 stF=uv*.856;
  vec2 q=vec2(fbm4(stF*.5+.1296*time));
  vec2 r=vec2(fbm4(stF+q+vec2(.3,9.2)+.15*time),fbm4(stF+q+vec2(8.3,.8)+.126*time));
  float fv=fbm4(stF+r-q);
  float full=pow((fv+.6*fv*fv+.7*fv+.5)*.5,.55)*.912;
  float blurR=1.2673*1.5;
  vec2 uvA=uv+vec2((full-.5)*1.2)+vec2(0.,.025);
  float snA=noise2(uvA*2.+vec2(0.,time*.5))*3.;
  float lA=pow(smoothstep(snA-1.2*blurR,snA+1.2*blurR,(uvA.y-.5)*5.+.5),.8);
  vec2 uvB=uv+vec2((full-.5)*.85)+vec2(0.,.025);
  float snB=noise2(uvB*4.+vec2(293.,time))*2.8;
  float lB=pow(smoothstep(snB-.9*blurR,snB+.9*blurR,(uvB.y-.6)*5.+.5),.9);
  vec2 uvC=uv+vec2((full-.5)*1.1);
  float snC=noise2(uvC*6.+vec2(153.,time*1.2))*2.6;
  float lC=smoothstep(snC-.7*blurR,snC+.7*blurR,(uvC.y-.9)*6.+.5);
  vec3 main=vec3(.9490196,.6039216,.5490196);
  vec3 low=vec3(.6509804,.2392157,.4313725);
  vec3 mid=vec3(.8509804,.3333333,.4196078);
  vec3 high=vec3(1.,.8509804,.8156863);
  vec3 col=burn(main,low,1.-lA);
  col=burn(col,mix(main,mid,1.-lB),lA);
  col=mix(col,mix(main,high,1.-lC),lA*lB);
  col+=(rand2(gl_FragCoord.xy)-.5)*.014;
  gl_FragColor=vec4(col,1.);
}`;

export default function SkyGradient({ speed = 20, paused = false }) {
  const canvasRef = useRef(null);
  const syncRef = useRef(null);
  const controlsRef = useRef({ speed, paused });

  useEffect(() => {
    controlsRef.current = { speed, paused };
    syncRef.current?.();
  }, [speed, paused]);

  useEffect(() => {
    const canvas = canvasRef.current;
    const gl = canvas.getContext("webgl", { alpha: false, antialias: false });
    if (!gl) return;
    let program, buffer, resolutionUniform, timeUniform;
    const shaders = [];
    let frame = 0, last = 0, time = 43.946696, visible = true, lost = false;
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    function destroy() {
      if (!lost) {
        if (buffer) gl.deleteBuffer(buffer);
        if (program) gl.deleteProgram(program);
        shaders.forEach(shader => gl.deleteShader(shader));
      }
      shaders.length = 0;
      program = buffer = null;
    }
    function setup() {
      for (const [kind, source] of [[gl.VERTEX_SHADER, VERTEX_SHADER], [gl.FRAGMENT_SHADER, FRAGMENT_SHADER]]) {
        const shader = gl.createShader(kind);
        if (!shader) throw new Error("Shader unavailable");
        shaders.push(shader);
        gl.shaderSource(shader, source);
        gl.compileShader(shader);
        if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(shader));
      }
      program = gl.createProgram();
      if (!program) throw new Error("Program unavailable");
      shaders.forEach(shader => gl.attachShader(program, shader));
      gl.bindAttribLocation(program, 0, "p");
      gl.linkProgram(program);
      if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(program));
      resolutionUniform = gl.getUniformLocation(program, "u_res");
      timeUniform = gl.getUniformLocation(program, "u_t");
      buffer = gl.createBuffer();
      if (!buffer) throw new Error("Geometry unavailable");
      gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
      gl.enableVertexAttribArray(0);
      gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    }
    function paint() {
      if (!program || lost) return;
      gl.useProgram(program);
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.uniform2f(resolutionUniform, canvas.width, canvas.height);
      gl.uniform1f(timeUniform, time);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      canvas.style.visibility = "visible";
    }
    const active = () => program && !lost && visible && !document.hidden && !motion.matches && !controlsRef.current.paused && controlsRef.current.speed > 0;
    function tick(now) {
      frame = 0;
      if (!active()) { last = 0; return; }
      if (last) time += Math.min(.05, (now - last) / 1000) * Math.min(100, Math.max(0, controlsRef.current.speed)) / 100 * 1.2;
      last = now;
      paint();
      frame = requestAnimationFrame(tick);
    }
    function sync() {
      if (frame) cancelAnimationFrame(frame);
      frame = 0;
      last = 0;
      paint();
      if (active()) frame = requestAnimationFrame(tick);
    }
    function resize() {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(1.5, window.devicePixelRatio || 1);
      const scale = Math.min(1, 1440 / Math.max(1, rect.width * dpr));
      canvas.width = Math.max(1, Math.round(rect.width * dpr * scale));
      canvas.height = Math.max(1, Math.round(rect.height * dpr * scale));
      paint();
    }
    function initialize() {
      try { setup(); resize(); sync(); }
      catch { destroy(); canvas.style.visibility = "hidden"; }
    }
    function onLost(event) {
      event.preventDefault();
      lost = true;
      destroy();
      cancelAnimationFrame(frame);
      frame = 0;
      canvas.style.visibility = "hidden";
    }
    function onRestored() { lost = false; initialize(); }
    const observer = new ResizeObserver(resize);
    observer.observe(canvas);
    const intersection = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; sync(); });
    intersection.observe(canvas);
    canvas.addEventListener("webglcontextlost", onLost);
    canvas.addEventListener("webglcontextrestored", onRestored);
    document.addEventListener("visibilitychange", sync);
    motion.addEventListener("change", sync);
    syncRef.current = sync;
    initialize();
    return () => {
      syncRef.current = null;
      cancelAnimationFrame(frame);
      observer.disconnect();
      intersection.disconnect();
      canvas.removeEventListener("webglcontextlost", onLost);
      canvas.removeEventListener("webglcontextrestored", onRestored);
      document.removeEventListener("visibilitychange", sync);
      motion.removeEventListener("change", sync);
      destroy();
    };
  }, []);

  return <div className="sky-gradient" aria-hidden="true"><canvas ref={canvasRef} style={{ visibility: "hidden" }} /></div>;
}