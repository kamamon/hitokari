'use strict';
const CAVE4_ENTRANCE=[23,4],CAVE4_RETURN=[23,5];
const CAVE4_SITES=[
 {x:6,y:10,key:'crystal',label:'水晶の 採集記録',item:'I0143',art:'crystal'},
 {x:24,y:9,key:'moss',label:'発光コケの 採集記録',item:'heal2',art:'moss'},
 {x:24,y:23,key:'water',label:'地下水の 観察記録',item:'I0037',art:'water'}
];
function addCave4Entrance(m){
 if(m.id!==ROUTE4_INNER)return;
 const [x,y]=CAVE4_ENTRANCE;
 for(let yy=1;yy<=3;yy++)for(let xx=x-1;xx<=x+1;xx++)r4Set(m,xx,yy,T.ROCK);
 r4Set(m,x,y,T.MAT);r4Set(m,x,y+1,T.PATH);
 m.warps[x+','+y]={map:CAVE4_ID,x:15,y:29,dir:0};
 m.objs.push({k:'cave4entrance',x,y:y-1,say:'晶苔洞窟。足もとの 入口から 中へ 進もう。'});
 r4Sign(m,21,4,'晶苔洞窟 →\\n水晶・発光コケ・地下水の 観察が できる。');
}
function cave4Rect(m,x,y,w,h,t=T.CFLOOR){for(let j=y;j<y+h;j++)for(let i=x;i<x+w;i++)if(i>=1&&j>=1&&i<31&&j<31)m.t[j*32+i]=t;}
function cave4Ellipse(m,cx,cy,rx,ry,t=T.CFLOOR){for(let y=Math.max(2,Math.floor(cy-ry));y<=Math.min(29,Math.ceil(cy+ry));y++)for(let x=Math.max(2,Math.floor(cx-rx));x<=Math.min(29,Math.ceil(cx+rx));x++)if(((x-cx)/rx)**2+((y-cy)/ry)**2<=1)m.t[y*32+x]=t;}
function cave4Path(m,x,y,x2,y2){for(let i=Math.min(x,x2);i<=Math.max(x,x2);i++)cave4Rect(m,i,y,2,2);for(let j=Math.min(y,y2);j<=Math.max(y,y2);j++)cave4Rect(m,x2,j,2,2);}
function genCave4(cell=CELLS[ROUTE4_KEY]){
 if(cell.key!==ROUTE4_KEY)throw Error('cave4 parent');
 const m=newMap(CAVE4_ID,cell,32,32,T.ROCK);m.cave4=true;m.advArea='route4-cave';m.pal='cave';m.name='晶苔洞窟';m.border=T.ROCK;m.exits=[0,0,0,0];m.adv={};m.enc={rate:10,bonus:0};
 m.advEnc={...cell,cave4:true,land:CAVE4_LINES.map(f=>SP[f.ids[0]].fam),water:[SP[243].fam]};
 // Entry hall, western crystal gallery, northern moss chamber, eastern pool.
 for(const [x,y,rx,ry] of [[15,26,6,4],[8,17,5,5],[7,8,5,4],[17,6,5,3],[24,9,5,5],[24,22,5,6],[16,16,5,4]])cave4Ellipse(m,x,y,rx,ry);
 cave4Rect(m,15,25,2,6);cave4Path(m,15,25,15,16);cave4Path(m,15,16,7,16);cave4Path(m,7,16,7,8);cave4Path(m,7,8,17,8);cave4Path(m,17,8,24,8);cave4Path(m,24,8,24,16);cave4Path(m,15,16,22,16);cave4Path(m,22,16,22,25);cave4Path(m,15,25,22,25);
 // A deep mineral pool, accessible from dry banks; never blocks the return.
 cave4Ellipse(m,26,21,3,4,T.WATER);cave4Rect(m,23,22,2,3);
 cave4Rect(m,15,30,2,1);m.t[31*32+15]=T.MAT;m.warps['15,31']={map:ROUTE4_INNER,x:CAVE4_RETURN[0],y:CAVE4_RETURN[1],dir:2};
 m.cave4Sites={};
 for(const a of CAVE4_SITES){
  m.t[a.y*32+a.x]=T.CFLOOR;m.cave4Sites[a.x+','+a.y]=a;
  m.objs.push({k:'cave4prop',id:a.art,x:a.x,y:a.y,say:a.label});
 }
 for(const [x,y,item,iid] of [[5,7,'fuda','crystal-cache'],[18,5,'heal1','moss-cache']]){m.t[y*32+x]=T.CFLOOR;m.objs.push({k:'item',iid:'c4-'+iid,x,y,item});}
 m.t[28*32+13]=T.SIGN;m.signs['13,28']='晶苔洞窟\\n南：渓流の 奥地\\n水晶・発光コケ・地下水の 3つを 調べよう。';
 // Decorative crystals are drawn only on solid rock cells.
 m.cave4Decor=[];for(let y=2;y<30;y++)for(let x=2;x<30;x++){
  if(m.t[y*32+x]!==T.ROCK||!DX.some((dx,d)=>m.t[(y+DY[d])*32+x+dx]===T.CFLOOR))continue;
  const k=(x*41+y*19)%17;if(k<5)m.cave4Decor.push({x,y,art:y<12&&x>16?'moss':k<2?'gold':'crystal'});
 }
 return m;
}
function cave4SafeSpawn(m,x,y){if(Number.isInteger(x)&&Number.isInteger(y)&&x>=0&&y>=0&&x<m.W&&y<m.H&&!SOLID[m.t[y*m.W+x]]&&!occupied(m,x,y)&&m.t[y*m.W+x]!==T.WATER)return[x,y];return[15,29];}
function cave4State(){const p=HitokariUpgrade.progress(S);if(!p.cave4||typeof p.cave4!=='object'||Array.isArray(p.cave4))p.cave4={};return p.cave4;}
async function cave4Collect(a){
 const q=cave4State();if(q[a.key]){await msg('この 場所は もう 記録した。');return false;}
 q[a.key]=true;bagAdd(a.item);sfx('get');await msg(a.label+'を つけた。\\n'+ITEMS[a.item].n+'を 見つけた！');
 if(!q.complete&&CAVE4_SITES.every(s=>q[s.key])){q.complete=true;const p=HitokariUpgrade.progress(S);(p.landmarks||(p.landmarks={}))[CAVE4_ID]=1;S.money+=500;await msg('晶苔洞窟の 探索記録が 完成！\\n500Gを もらった！');}
 saveGame();return true;
}
function cave4Interact(m,x,y){if(!m.cave4)return false;const a=m.cave4Sites[x+','+y];if(!a)return false;run(()=>cave4Collect(a));return true;}
function drawCave4Entrance(g,o,x,y){
 const im=picOK('obj/route4-cave/entrance.svg');if(im){smooth(g);g.drawImage(im,x-16,y-30,48,46);return;}
 g.save();g.fillStyle='#555d63';g.fillRect(x-14,y-21,44,37);g.fillStyle='#17282e';g.beginPath();g.ellipse(x+8,y-3,10,15,0,0,Math.PI*2);g.fill();g.fillRect(x-2,y-3,20,19);g.restore();
}
function drawCave4Prop(g,o,x,y){
 const n={crystal:0,moss:1,water:2,gold:3}[o.id]??0;
 if(drawCell(g,'obj/route4-cave/minerals.svg',4,48,48,n,x-3,y-12,22,28))return;
 g.save();g.fillStyle=['#8ed0dd','#b6d874','#8fbfd4','#d5a460'][n];g.beginPath();g.moveTo(x+8,y-5);g.lineTo(x+14,y+10);g.lineTo(x+2,y+10);g.closePath();g.fill();g.restore();
}
function drawCave4Ground(g,m,cx,cy){
 g.save();const x0=Math.max(0,Math.floor(cx/16)),y0=Math.max(0,Math.floor(cy/16));
 for(let y=y0;y<=Math.min(31,y0+15);y++)for(let x=x0;x<=Math.min(31,x0+17);x++){
  const v=m.t[y*32+x],px=x*16-cx,py=y*16-cy,k=(x*17+y*31)%12;
  if(v===T.CFLOOR)drawCell(g,'obj/route4-cave/floor.svg',4,32,32,k,px,py,16,16);
  if(v===T.WATER){g.fillStyle='rgba(17,70,92,.40)';g.fillRect(px,py,16,16);const z=reducedFx()?0:Math.sin(G.t/35+x);g.strokeStyle='rgba(129,223,236,.55)';g.lineWidth=.65;g.beginPath();g.moveTo(px+2,py+8+z);g.quadraticCurveTo(px+8,py+6+z,px+14,py+8+z);g.stroke();}
 }
 for(const d of m.cave4Decor){const x=d.x*16-cx,y=d.y*16-cy;if(x>=-24&&x<=LW+16&&y>=-28&&y<=LH+16)drawCave4Prop(g,{id:d.art},x,y);}
 g.restore();
}
function drawCave4Glow(g,m,cx,cy){
 g.save();const pulse=reducedFx()?.75:.68+Math.sin(G.t/40)*.12;
 for(const a of m.cave4Decor.concat(CAVE4_SITES)){const x=a.x*16+8-cx,y=a.y*16-cy;if(x<-28||x>LW+28||y<-28||y>LH+28)continue;const grad=g.createRadialGradient(x,y,1,x,y,23);grad.addColorStop(0,a.art==='moss'?'rgba(179,232,112,'+pulse*.30+')':a.art==='gold'?'rgba(255,190,76,'+pulse*.27+')':'rgba(111,216,238,'+pulse*.29+')');grad.addColorStop(1,'rgba(111,216,238,0)');g.fillStyle=grad;g.fillRect(x-23,y-23,46,46);}
 g.restore();
}
function drawCave4HUD(m){if(UI.length||G.banner&&G.banner.t>0)return;ctx.fillStyle='rgba(28,49,59,.86)';ctx.fillRect(4,4,141,15);const q=cave4State(),n=CAVE4_SITES.filter(s=>q[s.key]).length;tx('晶苔洞窟 Lv11～14　記録 '+n+'/3',8,7,'#daffea',8);}
let CAVE4_SOUND_NEXT=0;
function cave4AmbientAudio(){if(!S||!G.map?.cave4||G.scene!=='world'||G.busy||!SND||!AC)return;if(G.t<CAVE4_SOUND_NEXT)return;CAVE4_SOUND_NEXT=G.t+200+G.t%97;sfx(G.t%2?'r4Chime':'haruWater');}
