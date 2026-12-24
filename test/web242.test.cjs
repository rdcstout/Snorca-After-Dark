'use strict';
const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs/promises'),path=require('node:path'),os=require('node:os'),vm=require('node:vm');
const E=require('../engine.cjs'),V=require('../web242.cjs');
for(const [orca,source,prior,version,mode,buttonName] of [
 ['2.4.2',process.env.ORCA_242_FIXTURE,process.env.ORCA_241_FIXTURE,'1.10.5','B.bwl:B.bwk','c_t'],
 ['2.4.3',process.env.ORCA_243_FIXTURE,process.env.ORCA_242_FIXTURE,'1.10.7','B.bwn:B.bwm','c_u']
]){
const known=V.builds.find(b=>b.orca===orca).KNOWN;

test('Orca '+orca+' installed web files round trip and refuse edited input',{skip:!source},async t=>{
 const root=await fs.mkdtemp(path.join(os.tmpdir(),'snorca242-'));
 t.after(()=>fs.rm(root,{recursive:true,force:true}));
 const bundle=path.join(root,'resources','web','flutter_web');
 await fs.cp(source,bundle,{recursive:true});
 const args={bundle,target:bundle,store:path.join(root,'store'),theme:await fs.readFile(path.join(__dirname,'../theme.js'),'utf8'),check:async()=>false};
 const originals={};
 for(const f of V.FILES)originals[f]=await fs.readFile(path.join(bundle,f));
 for(const f of V.FILES)assert.throws(()=>E.patch({...originals,[f]:Buffer.concat([originals[f],Buffer.from('edited')])},args.theme),/not supported/);
 const before=await E.treeDigest(bundle);
 assert.equal((await E.inspect(args)).version,version);
 await assert.rejects(E.apply({...args,check:async()=>true}),/Quit Snapmaker Orca/);
 assert.equal(await E.treeDigest(bundle),before);
 await E.apply(args);
 assert.equal((await E.inspect(args)).current,true);
 const after=await E.treeDigest(bundle);
 assert.notEqual(before,after);
 assert.match((await E.apply(args)).message,/already/);
 assert.equal(await E.treeDigest(bundle),after);
 const read=f=>fs.readFile(path.join(bundle,f),'utf8');
 const stamp=(await read('index.html')).match(/main.dart.js\?orcaDark=([a-f0-9]+)/)[1];
 assert.ok((await read('flutter_bootstrap.js')).includes('main.dart.js?orcaDark='+stamp));
 const main=await read(V.main);
 new vm.Script(main);
 assert.ok(main.includes('window.__orcaDarkActive?'+mode));
 const home=main.match(/aZx\(a\)\{var s,r=this.c[\s\S]*?\},/)[0].slice(0,-1);
 for(const dark of [false,true])for(const disabled of [false,true]){
  const base={vendor:true};
  const api={p:()=>({ax:{c:base}}),bwe:function(owner){this.owner=owner;},G:function(...channels){this.channels=channels;},[buttonName]:(...args)=>args,b3:()=>null,c:x=>x,aq:x=>x};
  const build=vm.runInNewContext('({'+home+'}).aZx',{A:api,B:{ao6:'home'},t:{},window:{__orcaDarkActive:dark}});
  const owner={c:{},aO8:()=>null},button=build.call(owner,disabled)[0];
  assert.equal(button[3],'home');
  if(dark)assert.deepEqual(button[1].channels.slice(0,4),[1,62/255,62/255,69/255]);else assert.equal(button[1],base);
  if(disabled)assert.equal(button[5],null);else assert.equal(button[5].owner,owner);
 }
 const file=path.join(bundle,V.main);
 await fs.appendFile(file,'edited');
 await assert.rejects(E.restore(args),/changed after applying/);
 await fs.writeFile(file,main);
 await E.restore(args);
 assert.equal(await E.treeDigest(bundle),before);
});


test('Orca '+orca+' upgrade ignores a prior marker only on pristine files',{skip:!source||!prior},async t=>{
 const root=await fs.mkdtemp(path.join(os.tmpdir(),'snorca-upgrade-'));
 t.after(()=>fs.rm(root,{recursive:true,force:true}));
 const bundle=path.join(root,'web'),store=path.join(root,'store');
 const args={bundle,target:bundle,store,theme:await fs.readFile(path.join(__dirname,'../theme.js'),'utf8'),check:async()=>false};
 async function install(dir){
  for(const f of [...V.FILES,'version.json']){
   await fs.mkdir(path.dirname(path.join(bundle,f)),{recursive:true});
   await fs.copyFile(path.join(dir,f),path.join(bundle,f));
  }
 }
 await install(source);
 await fs.copyFile(path.join(prior,V.main),path.join(bundle,V.main));
 const mixed=await E.treeDigest(bundle);
 await assert.rejects(E.apply(args),/not supported/);
 assert.equal(await E.treeDigest(bundle),mixed);
 await install(prior);
 await E.apply(args);
 await install(source);
 const legacy=path.join(bundle,require('../web240.cjs').main);
 await fs.writeFile(legacy,'leftover');
 await fs.appendFile(path.join(bundle,'index.html'),'edited');
 const edited=await E.treeDigest(bundle);
 await assert.rejects(E.apply(args),/changed after applying/);
 assert.equal(await E.treeDigest(bundle),edited);
 await install(source);
 assert.equal((await E.inspect(args)).patched,false);
 await E.apply(args);
 const marker=JSON.parse(await fs.readFile(path.join(bundle,'.orca-dark-launcher.json')));
 const backup=path.join(store,'backups',marker.backup,V.main);
 await fs.copyFile(path.join(prior,V.main),backup);
 const applied=await E.treeDigest(bundle);
 await assert.rejects(E.restore(args),/backup does not match/);
 assert.equal(await E.treeDigest(bundle),applied);
 await fs.copyFile(path.join(source,V.main),backup);
 await E.restore(args);
 assert.equal(await fs.readFile(legacy,'utf8'),'leftover');
 for(const f of [...V.FILES,'version.json'])assert.equal(E.hash(await fs.readFile(path.join(bundle,f))),known[f]||E.hash(await fs.readFile(path.join(source,f))));
});
}
