// One coordinate system for the SVG grid, the handles and pointer inversion.
const gridCenter=[225,136], halfGrid=116;
const plots={
  vectors:{offset:[3,4]},cosine:{radius:9},matrix:{},projection:{},
  basis:{basis:true},eigen:{radius:9},svd:{radius:13}
};
function gridPoint(name,x,y){
  const {radius=7,offset=[0,0],basis}=plots[name];
  if(basis)[x,y]=[x+y,x-y];
  return [gridCenter[0]+(x+offset[0])*halfGrid/radius,gridCenter[1]-(y+offset[1])*halfGrid/radius];
}
function gridValues(name,sx,sy,fields){
  const {radius=7,offset=[0,0],basis}=plots[name];
  let x=(sx-gridCenter[0])*radius/halfGrid-offset[0],y=(gridCenter[1]-sy)*radius/halfGrid-offset[1];
  if(basis)[x,y]=[(x+y)/2,(x-y)/2];
  return [x,y].map((v,i)=>{
    const [,lo,hi,step]=fields[i];
    return Math.max(lo,Math.min(hi,lo+step*Math.round((v-lo)/step)));
  });
}
function withHandle(name,values,markup){
  if(!plots[name])return markup;
  const [x,y]=gridPoint(name,...values);
  return markup.replace('</svg>','<g class="handle" transform="translate('+x+' '+y+')">'+
    '<circle r="15" fill="transparent"/><circle r="7" fill="#fff" stroke="#133c39" stroke-width="2.5"/>'+
    '<circle r="3" fill="#006a55"/></g></svg>');
}
function connectPlot(name,fields,inputs,out,update){
  if(!plots[name])return;
  // The output container survives replacement of its SVG during a drag.
  let active=null;
  const move=e=>{
    if(active!==e.pointerId)return;
    const graph=out.querySelector('svg');
    const pt=new DOMPoint(e.clientX,e.clientY).matrixTransform(graph.getScreenCTM().inverse());
    gridValues(name,pt.x,pt.y,fields).forEach((v,i)=>inputs[i].value=v);
    update();
  };
  out.onpointerdown=e=>{
    if(e.button!==0||active!==null||!e.target.closest('svg'))return;
    e.preventDefault();
    active=e.pointerId;
    out.setPointerCapture(active);
    move(e);
  };
  out.onpointermove=move;
  out.onpointerup=out.onpointercancel=out.onlostpointercapture=e=>{
    if(active===e.pointerId)active=null;
  };
}
function sweep(deg){
  const angle=deg*Math.PI/180,x=2*Math.cos(angle),y=2*Math.sin(angle);
  const a=3*x+y,b=x+3*y;
  const aligned=Math.abs(x*b-y*a)<1e-10;
  const stretch=Math.hypot(a,b)/2;
  const k=halfGrid/9;
  let guides='<circle cx="225" cy="136" r="'+2*k+'" stroke="'+grey+'" fill="none"/>';
  for(const sign of [-1,1]){
    const d=8*k/Math.SQRT2;
    guides+='<path d="M'+(225-d)+' '+(136+sign*d)+'L'+(225+d)+' '+(136-sign*d)+'" stroke="'+teal+'" stroke-dasharray="4 5"/>';
    for(const dir of [-1,1])guides+='<circle cx="'+(225+dir*d/4)+'" cy="'+(136+dir*sign*d/4)+'" r="4" fill="'+teal+'"/>';
  }
  return vectorPlot([[a,b,rust],[x,y,blue]],'Blue travels around the circle. Orange is Ax. Green dots mark the four alignments on two lines.',9,guides)+
    read(deg+'°   ·   x = '+pair(x,y)+'   ·   Ax = '+pair(a,b),
      aligned?'Aligned · eigenvalue '+f(stretch):'Direction changed · length multiplied by '+f(stretch));
}
function setupSweep(){
  const slider=el('angle'),redraw=()=>el('rotation').innerHTML=sweep(Number(slider.value));
  slider.oninput=redraw;
  el('align').onclick=()=>{
    slider.value=[45,135,225,315].find(d=>d>Number(slider.value))??45;
    redraw();
  };
  redraw();
}
