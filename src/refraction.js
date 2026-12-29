// The inspector samples only user-selected images. No capture or network access.
function glassPreview(){
 const buffer=document.createElement('canvas')
 const gl=buffer.getContext('webgl',{alpha:false,antialias:false,depth:false,powerPreference:'low-power'})
 if(!gl)return null
 const program=gl.createProgram()
 function shader(type,src){
  const s=gl.createShader(type)
  gl.shaderSource(s,src);gl.compileShader(s)
  gl.attachShader(program,s);gl.deleteShader(s)
 }
 shader(gl.VERTEX_SHADER,`
 attribute vec2 xy;
 varying vec2 uv;
 void main(){uv=vec2(xy.x*.5+.5,.5-xy.y*.5);gl_Position=vec4(xy,0.,1.);}
 `)
 shader(gl.FRAGMENT_SHADER,`
 precision highp float;
 varying vec2 uv;
 uniform sampler2D photo;
 uniform vec2 center, crop;
 uniform float t, aspect, glass;
 void main(){
  vec2 p=(uv-center)*vec2(aspect,1.);
  float r=length(p),phase=32.*r-38.*t;
  float envelope=sin(3.14159265*t);
  float rim=exp(-10.*abs(r-t*max(1.,aspect)));
  vec2 ripple=vec2(sin(13.*p.y+5.*t+cos(6.*p.x)),cos(18.*p.y-6.*t+sin(9.*p.x)));
  vec2 n=p/max(.001,r);
  vec2 bend=mix(ripple*.003+n*cos(phase)*rim*.014,n*rim*.032,glass)*envelope;
  vec2 pos=(uv+ bend/vec2(aspect,1.))*crop+vec2(.5*(1.-crop.x),0.);
  vec3 col=texture2D(photo,pos).rgb;
  col.r=texture2D(photo,pos+bend*.075).r;
  col.b=texture2D(photo,pos-bend*.075).b;
  gl_FragColor=vec4(col+vec3(.045,.065,.08)*rim*envelope,1.);
 }`)
 gl.linkProgram(program)
 if(!gl.getProgramParameter(program,gl.LINK_STATUS)){gl.deleteProgram(program);return null}
 gl.useProgram(program)
 const vertices=gl.createBuffer()
 gl.bindBuffer(gl.ARRAY_BUFFER,vertices)
 gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW)
 const coord=gl.getAttribLocation(program,'xy')
 gl.enableVertexAttribArray(coord);gl.vertexAttribPointer(coord,2,gl.FLOAT,false,0,0)
 const uniforms=Object.fromEntries(['t','center','aspect','glass','crop'].map(k=>[k,gl.getUniformLocation(program,k)]))
 const texture=gl.createTexture()
 gl.bindTexture(gl.TEXTURE_2D,texture)
 for(const wrap of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,wrap,gl.CLAMP_TO_EDGE)
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR)
 let last
 return {
  sample(image,w,h,x,y,t,solid){
   if(gl.isContextLost()||Math.max(image.naturalWidth,image.naturalHeight)>gl.getParameter(gl.MAX_TEXTURE_SIZE))return null
   if(last!==image){
    gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,image)
    last=image
   }
   if(buffer.width!==w||buffer.height!==h){buffer.width=w;buffer.height=h;gl.viewport(0,0,w,h)}
   const scale=Math.max(w/image.naturalWidth,h/image.naturalHeight)
   gl.uniform2f(uniforms.crop,w/(image.naturalWidth*scale),h/(image.naturalHeight*scale))
   gl.uniform2f(uniforms.center,x,y);gl.uniform1f(uniforms.t,t)
   gl.uniform1f(uniforms.aspect,w/h);gl.uniform1f(uniforms.glass,+solid)
   gl.drawArrays(gl.TRIANGLES,0,3)
   return buffer
  },
  dispose(){gl.deleteTexture(texture);gl.deleteBuffer(vertices);gl.deleteProgram(program);gl.getExtension('WEBGL_lose_context')?.loseContext()}
 }
}
