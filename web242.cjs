'use strict';
// Orca 2.4.2 and 2.4.3 share the same layout but use different compiled identifiers.
const {FILES,main:entry,KNOWN:previous,finish}=require('./web241.cjs');
const KNOWN={...previous,[entry]:'0e7dcf02e86ed0ae240d821672a6d61ab6d5bc1756c430a586664d9ae6a0b5ea'};
const builds=[
 {orca:'2.4.2',version:'1.10.5',build:'20261125160553',KNOWN,light:'bwk',dark:'bwl',button:'c_t'},
 {orca:'2.4.3',version:'1.10.7',build:'20261207183104',KNOWN:{...KNOWN,[entry]:'4496ea0e61bbabe6422aaa9565c45d59c3ce91371b41b4318ca5213c8d0bee28'},light:'bwm',dark:'bwn',button:'c_u'}
];
module.exports={KNOWN,FILES,main:entry,patch,builds};
function patch(original,theme,hash){
 const digest=original[entry]&&hash(original[entry]);
 const spec=builds.find(b=>b.KNOWN[entry]===digest);
 if(!spec||!FILES.every(f=>original[f]&&hash(original[f])===spec.KNOWN[f]))throw Error('This Orca web build is not supported yet (or its files were edited). Nothing changed.');
 let main=original[entry].toString();
 const color=(r,g,b)=>`new A.G(1,${r}/255,${g}/255,${b}/255,B.h)`;
 const dark=(normal,value)=>`(window.__orcaDarkActive?${value}:${normal})`;
 const panel=color(62,62,69),surface=color(45,45,49),icon=color(220,220,224);
 function change(from,to,scope,count=1){
  const start=scope?main.indexOf('A.'+scope+'.prototype={'):0;
  const end=scope?main.indexOf('\nA.',start+1):main.length;
  const part=main.slice(start,end);
  if(start<0||end<=start||part.split(from).length!==count+1)throw Error('Orca '+spec.orca+' theme hook changed. Nothing changed. '+(scope||from.slice(0,16)));
  main=main.slice(0,start)+part.split(from).join(to)+main.slice(end);
 }
 // Select the vendor dark palette only on Home and Device.
 change('o,n,B.'+spec.light+',m,l,k.d','o,n,'+dark('B.'+spec.light,'B.'+spec.dark)+',m,l,k.d');
 const background='new A.G(1,0.13725490196078433,0.1568627450980392,0.17647058823529413,B.h)';
 change('B.vA='+background,'B.vA='+dark(background,surface));
 const scheme=main.match(/B\.apK=new A\.tO\([^)]*\)/)?.[0];
 if(!scheme)throw Error('Orca '+spec.orca+' color scheme changed. Nothing changed.');
 change(scheme,scheme.replace(/B\.(mc|me|Ev)\b/g,key=>dark(key,({ 'B.mc':color(239,239,240),'B.me':color(190,190,198),'B.Ev':color(174,174,184) })[key])));
 // Leave button callbacks, disabled state and printer commands unchanged.
 change('A.p(a).ax.c',dark('A.p(a).ax.c',panel),'SC',2);
 change('new A.ar(B.p_,','new A.ar('+dark('B.p_',panel)+',','a1E');
 change('A.'+spec.button+'(8,r.ax.c,40,B.ao6','A.'+spec.button+'(8,'+dark('r.ax.c',panel)+',40,B.ao6');
 change('s=i?B.n:B.vF','s='+dark('i?B.n:B.vF',`i?${panel}:${surface}`),'apD');
 change('A.p(a).ok.Q',dark('A.p(a).ok.Q',`A.p(a).ok.Q.ea(${color(190,190,198)},12,B.C)`),'LS');
 change('A.p(a).ax.b',dark('A.p(a).ax.b',color(128,191,255)),'a5v',3);
 change('B.dX',dark('B.dX',color(239,239,240)),'arZ');
 change('new A.ar(s.x,','new A.ar('+dark('s.x',color(54,54,60))+',','arZ');
 change('p=p?B.n:B.v','p=p?'+dark('B.n',panel)+':B.v','boz');
 for(const name of ['myDevice','recentDocuments','modelStation']){
  const prefix=`new A.f0("assets/svgs/${name}.svg",20,20,B.B,`;
  change(prefix+'null,',prefix+dark('null',icon)+',');
 }
 const svg='by(a,b,c,d,e,f,g,h,i,j,k){';
 change(svg+'return new A.f0',svg+`if(window.__orcaDarkActive&&["deviceControl","liveCamera","videoCall","exclamationMark","iconFile"].some(n=>a==="assets/svgs/device/"+n+".svg"))c=${icon};return new A.f0`);
 // Use the built-in dark empty state when available. Tint only named placeholders.
 const image='m8(a,b,c,d,e,f,g,h,i,j,k){var s=null';
 change(image,image+`;if(window.__orcaDarkActive&&["assets/images/defaultEmpty.png","assets/images/controlDefault.png","assets/images/deviceNotConnected.webp","assets/images/printtaskDefault.png"].includes(a)){e=${color(210,210,206)};e.__snorcaPlaceholder=true}`);
 change('this.aC=new A.j2(s,B.dd,null,B.dE)','this.aC=new A.j2(s,window.__orcaDarkActive&&s.__snorcaPlaceholder?B.a7l:B.dd,null,B.dE)');
 return finish(original,theme,hash,main);
}
