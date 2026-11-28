'use strict';
const {chromium,webkit,devices}=require('playwright'),assert=require('node:assert/strict'),fs=require('node:fs'),{serve,report}=require('./qa-server.cjs');
(async()=>{const server=await serve(),results=[];let browser;
 try{for(const [engine,api] of [['chromium',chromium],['webkit',webkit]]){
  browser=await api.launch({headless:true});const page=await browser.newPage(engine==='webkit'?{...devices['iPhone 13'],viewport:{width:390,height:844}}:{viewport:{width:960,height:720}});
  const errors=[];page.on('pageerror',e=>errors.push(String(e)));await page.goto(server.url);await page.waitForFunction(()=>typeof genCave4==='function'&&typeof waitAnimaArtwork==='function'&&UI.length>0);
  page.on('console',m=>{if(m.text().startsWith('cave4 QA:'))console.log(engine,m.text());});
  const data=await Promise.race([page.evaluate(async()=>{
   const ck=(v,m)=>{if(!v)throw Error(m);},eq=(a,b,m)=>ck(JSON.stringify(a)===JSON.stringify(b),m+' '+JSON.stringify(a)),random=Math.random;
   console.log('cave4 QA: topology');
   const approved=[...STARTER_FRONT_SET,...ROUTE1_IDS,...ROUTE2_IDS,...TRIBEL_IDS,...ROUTE3_IDS,...ROUTE4_IDS,...CAVE4_IDS];
   ck(N_SPECIES===1212&&new Set(FAMS.flatMap(f=>f.ids)).size===1212&&approved.length===87&&new Set(approved).size===87,'dex');
   ck(WORLD.gymTown.length===51,'gyms');const ids=CAVE4_LINES.map(f=>f.ids[0]),cell=CELLS[ROUTE4_KEY];
   eq(cell.land.map(i=>FAMS[i].ids[0]),[609,528,358,424,654,927],'unchanged outdoor roster');
   ck(!WORLD.areas.some(c=>c.land.concat(c.water).some(f=>ids.includes(FAMS[f].ids[0]))),'cave-exclusive wild roster');
   ck(validExpansionMapId(CAVE4_ID)&&!validExpansionMapId('a:route4-cave:0,0'),'map id validation');
   S=newSave('洞窟QA');Object.assign(S,homeSpot());S.starter=2;S.flags.dex=1;S.party=[makeMon(19,65,{iv:31}),makeMon(21,60,{iv:31})];S.opts.snd=0;S.opts.music=0;S.opts.share=0;startFromSave();G.busy=true;UI.length=0;G.fade=0;
   const gorge=getMap(ROUTE4_INNER),cave=getMap(CAVE4_ID);
   ck(cave.W===32&&cave.H===32&&cave.cave4&&cave.pal==='cave'&&cave.advArea==='route4-cave','cave map');
   ck(!cave.exits.some(Boolean)&&Object.keys(cave.warps).length===1,'only return exit');
   const reach=(m,start)=>{const q=[start],seen=new Set([start.join(',')]);for(let j=0;j<q.length;j++){const [x,y]=q[j];for(let d=0;d<4;d++){const nx=x+DX[d],ny=y+DY[d],key=nx+','+ny;if(nx<0||nx>=m.W||ny<0||ny>=m.H||seen.has(key)||SOLID[m.t[ny*m.W+nx]]||occupied(m,nx,ny)||!expansionPass(m,x,y,nx,ny,{surf:false,fly:false}))continue;seen.add(key);q.push([nx,ny]);}}return seen;};
   const a=reach(gorge,[15,29]),b=reach(cave,[15,29]),near=(s,x,y)=>DX.some((dx,d)=>s.has((x+dx)+','+(y+DY[d])));
   ck(a.has('23,4')&&a.has('23,5')&&a.has('15,31')&&gorge.objs.every(o=>near(a,o.x,o.y)),'old gorge and entrance reachable');
   ck(b.has('15,31')&&cave.objs.every(o=>near(b,o.x,o.y))&&CAVE4_SITES.every(o=>near(b,o.x,o.y)),'all cave sites and return reachable');
   ck(cave.t[31*32+15]===T.MAT&&gorge.t[4*32+23]===T.MAT,'physical warp tiles');
   eq(Object.values(cave.warps)[0],{map:ROUTE4_INNER,x:23,y:5,dir:2},'exit goes to adjacent bank');
   const counts=ids.map(()=>0);for(let j=0;j<100;j++){Math.random=()=>(j+.5)/100;const z=wildPick(cave.advEnc,'land',0);counts[ids.indexOf(z.sp)]++;ck(z.lv>=11&&z.lv<=14,'cave level');}Math.random=random;eq(counts,[35,30,25,10],'exact weights');
   console.log('cave4 QA: artwork');let fronts=0,frames=0;
   for(const f of CAVE4_LINES){const id=f.ids[0],sp=SP[id],mon=makeMon(id,14);eq(sp.name,f.names[0],'name');eq(sp.types,f.types[0],'types');eq(sp.base,f.base,'stats');eq(abilityOptions(sp),[f.ability],'ability');ck(Number.isFinite(sp.rank)&&Number.isFinite(sp.catch)&&!canEvolve(mon)&&sp.forms===1&&sp.prev===0&&sp.next===0,'standalone');ck(movesAt(sp,11).some(id=>MOVES[id].pow>0),'usable move');ck(motionProfile(id)[1]===sp.name&&animaRig(id)[15]===1,'rig');
    const front=await waitAnimaArtwork(id,false),rear=await waitAnimaArtwork(id,true);
    ck(monPic(sp.book).img.src.includes('/mon/route4-cave/')&&monPic(sp.book).st===1&&!MONBACK[id]&&rear._animaView!=='rear','actual approved art');
    for(const c of [front,rear]){let ink=0;const pix=c.getContext('2d').getImageData(0,0,c.width,c.height).data;for(let k=3;k<pix.length;k+=4)if(pix[k]>32)ink++;ck(c.width===MS&&ink>100&&ink<c.width*c.height*.90,'transparent sprite '+id);}
    for(const clip of AnimaSpriteEngine.clips){const frame=AnimaSpriteEngine.getFrame(front,animaRig(id),clip,.43,{size:80,steps:8,budget:4*1048576});ck(frame&&frame.c.width>80,'motion '+id+' '+clip);frames++;}
    fronts++;
   }
   for(const path of ['entrance.svg','floor.svg','minerals.svg','battle.svg']){const im=new Image();im.src='obj/route4-cave/'+path;await im.decode();ck(im.naturalWidth>0,'environment '+path);}
   const msgs=[];msg=async t=>{msgs.push(t);};sleep=async()=>{};tween=async(ms,f)=>{f(1);};fadeTo=async v=>{G.fade=v;};moveFx=async()=>{};hitAnim=async()=>{};faintAnim=async()=>{};confirmYN=async()=>true;
   console.log('cave4 QA: enter');loadMap(ROUTE4_INNER,23,5,0);ck(!S.bag.k_cut,'no tool prerequisite');await doWarp(G.map.warps['23,4']);ck(G.map.id===CAVE4_ID&&G.pl.x===15&&G.pl.y===29,'actual entrance');
   ck(currentCue()==='crystal-cave'&&noFlyMap(G.map),'cave cue and flight restrictions');
   S.bag.k_bike=1;ck(!canRide(),'bike restricted');S.bag.k_surf=1;await waterAct();ck(!G.pl.surf,'pool observational only');
   console.log('cave4 QA: collect and save');let money=S.money;const items=CAVE4_SITES.map(s=>S.bag[s.item]||0);
   for(const s of CAVE4_SITES){await cave4Collect(s);await cave4Collect(s);}
   ck(S.money===money+500&&cave4State().complete,'record reward once');
   eq(CAVE4_SITES.map(s=>S.bag[s.item]||0),items.map(n=>n+1),'collect once');
   ck(saveGame()&&loadSave().map===CAVE4_ID&&loadSave().upgrade.cave4.complete,'cave save and record');
   S=loadSave();MAPCACHE.delete(CAVE4_ID);startFromSave();G.busy=true;ck(G.map.id===CAVE4_ID&&cave4State().complete,'actual reload');
   money=S.money;await cave4Collect(CAVE4_SITES[0]);ck(S.money===money,'no reward after reload');
   // Encounter is dispatched by the production step handler on a cave floor.
   console.log('cave4 QA: encounter');let encounter;const wild=doWild;doWild=async w=>{encounter=w;};loadMap(CAVE4_ID,15,27,0);S.repel=0;G.busy=false;Math.random=()=>0;onStep();await new Promise(r=>setTimeout(r,30));Math.random=random;doWild=wild;ck(encounter&&ids.includes(encounter.sp),'actual cave floor encounter');
   console.log('cave4 QA: capture');S.party=[makeMon(19,65,{iv:31}),makeMon(21,60,{iv:31})];S.bag.fuda=4;chooseAction=async()=>({t:'seal',id:'fuda'});Math.random=()=>0;const cap=await doWild({sp:372,lv:11},{});Math.random=random;ck(cap==='caught'&&S.caught[372]&&S.party.some(m=>m.sp===372),'real capture');
   console.log('cave4 QA: return');await doWarp(G.map.warps['15,31']);ck(G.map.id===ROUTE4_INNER&&G.pl.x===23&&G.pl.y===5,'actual exit');
   loadMap(CAVE4_ID,15,27,0);const ally=makeMon(372,14),foe=makeMon(656,14);S.party=[ally,makeMon(243,14)];G.scene='battle';BT={o:{wild:foe},wild:true,foes:[foe],pi:0,fi:0,ps:newStg(),fs:newStg(),env:battleEnv({}),hpShow:[ally.hp,foe.hp],fx:{foeX:0,meX:0,foeA:1,meA:1,foeY:0,meY:0},weather:null,wall:[[0,0],[0,0]]};fxClear();ck(BT.env.cave4&&BT.env.kind==='cave','battle backdrop');render();
   return{map:CAVE4_ID,reachable:b.size,counts,fronts,frames,record:true,capture:true,save:true,exit:true,approved:approved.length};
  }),new Promise((_,reject)=>{const timer=setTimeout(()=>reject(Error('cave4 QA timed out: '+engine)),90000);timer.unref();})]);
  fs.mkdirSync('test-results/cave4',{recursive:true});await page.locator('canvas').first().screenshot({path:'test-results/cave4/'+engine+'-battle.png'});
  for(const [label,id,x,y] of [['entrance','a:route4-gorge:2,1',23,5],['hall','a:route4-cave:2,1',15,27],['crystals','a:route4-cave:2,1',7,11],['moss','a:route4-cave:2,1',23,10],['pool','a:route4-cave:2,1',22,23]]){
   await page.evaluate(({id,x,y})=>{BT=null;G.scene='world';G.hour=12;G.fade=0;loadMap(id,x,y,0);G.banner=null;render();},{id,x,y});await page.waitForTimeout(200);await page.locator('canvas').first().screenshot({path:'test-results/cave4/'+engine+'-'+label+'.png'});
  }
  assert.deepEqual(errors,[]);assert.equal(data.fronts,4);assert.equal(data.frames,128);results.push({engine,...data});await browser.close();browser=null;
 }report('cave4',results);
 }finally{if(browser)await browser.close();server.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
