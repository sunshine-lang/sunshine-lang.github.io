import * as T from 'three'

// A single full-screen pass uses paired depths: opposite taps on a flat
// surface cancel each other. That keeps the paving flat while adding soft
// contact shadows at the feet of walls, planters and the character.
export function finish(renderer,scene,camera){
 const lens=new T.OrthographicCamera(-1,1,1,-1,0,1)
 const quad=new T.Scene()
 const options={depthTexture:new T.DepthTexture(1,1,T.UnsignedIntType),
   samples:Math.min(4,renderer.capabilities.maxSamples),
   generateMipmaps:false}
 const buffer=new T.WebGLRenderTarget(1,1,options)
 const size=new T.Vector2()
 const uniforms={
   paint:{value:buffer.texture},zBuffer:{value:buffer.depthTexture},
   texel:{value:new T.Vector2(1,1)},nearZ:{value:camera.near},farZ:{value:camera.far},
   dusk:{value:0}
 }
 const mat=new T.ShaderMaterial({
   uniforms,depthTest:false,depthWrite:false,
   vertexShader:`
     varying vec2 st;
     void main(){st=uv;gl_Position=vec4(position.xy,0.,1.);}
   `,
   fragmentShader:`
     varying vec2 st;
     uniform sampler2D paint,zBuffer;
     uniform vec2 texel;
     uniform float nearZ,farZ,dusk;
     float depthAt(vec2 uv){
       float z=texture2D(zBuffer,uv).r;
       return nearZ*farZ/(farZ-z*(farZ-nearZ));
     }
     float occlusion(float depth,vec2 d){
       vec2 diff=vec2(depth-depthAt(st+d),depth-depthAt(st-d));
       float reach=clamp(depth*.095,.32,1.08);
       vec2 hit=smoothstep(vec2(.002),vec2(.085),diff);
       hit*=1.-smoothstep(vec2(.15),vec2(reach),diff);
       return (hit.x+hit.y)*smoothstep(.002,.13,abs(diff.x+diff.y));
     }
     void main(){
       vec3 rgb=texture2D(paint,st).rgb;
       float z=depthAt(st);
       float dark=0.;
       vec3 halo=vec3(0.);
       vec2 axis=vec2(.92388,.38268);
       for(int i=0;i<6;i++){
         float r=3.+float(i)*2.;
         vec2 offset=axis*texel*r;
         if(z<30.) dark+=occlusion(z,offset*clamp(7./z,.47,1.7));
         vec3 tap=texture2D(paint,st+offset*2.).rgb;
         halo+=tap*smoothstep(.69,1.,max(tap.r,dot(tap,vec3(.24,.63,.13))));
         axis=mat2(-.737,.676,-.676,-.737)*axis;
       }
       dark=min(.48,dark*.072)*(1.-smoothstep(18.,30.,z));
       rgb*=1.-dark*vec3(1.,.91,.73);
       float lum=dot(rgb,vec3(.23,.66,.11));
       // Cool shadows and a soft roll-off into warm light.
       rgb=mix(vec3(lum),rgb,1.04);
       rgb+=vec3(.005,.010,.023)*(1.-smoothstep(.02,.28,lum));
       rgb+=halo*(.012+dusk*.007)*vec3(1.,.88,.69);
       rgb*=vec3(1.04,1.022,.998);
       float edge=length((st-.5)*vec2(.96,1.08));
       rgb*=1.-.12*smoothstep(.28,.74,edge);
       gl_FragColor=vec4(rgb,1.);
       #include <colorspace_fragment>
     }
   `
 })
 quad.add(new T.Mesh(new T.PlaneGeometry(2,2),mat))
 let active=renderer.capabilities.maxSamples>0&&!matchMedia('(pointer:coarse)').matches
 const button=document.getElementById('quality')
 function state(){
   render.fine=active
   button.textContent=active?'精细画质 · 切换到流畅':'流畅画质 · 切换到精细'
   button.setAttribute('aria-pressed',active)
 }
 state()
 button.onclick=()=>{
   active=!active
   if(!active)buffer.dispose()
   state()
 }
 return render
 function render(evening){
   if(!active){renderer.render(scene,camera);return}
   renderer.getDrawingBufferSize(size)
   buffer.setSize(size.x,size.y)
   uniforms.texel.value.set(1/size.x,1/size.y)
   uniforms.dusk.value=evening?1:0
   renderer.setRenderTarget(buffer)
   renderer.render(scene,camera)
   renderer.setRenderTarget(null)
   renderer.render(quad,lens)
 }
}
