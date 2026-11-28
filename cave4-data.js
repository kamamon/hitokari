'use strict';
const CAVE4_ID='a:route4-cave:2,1';
const CAVE4_LINES=[
  {
    "ids": [
      372
    ],
    "names": [
      "セキコウモ"
    ],
    "types": [
      [
        12,
        9
      ]
    ],
    "plan": "bird",
    "arch": "fast",
    "base": [
      56,
      64,
      58,
      90,
      68,
      94
    ],
    "weight": 35,
    "ability": 14,
    "catch": 160,
    "learn": [
      [
        1,
        "こだまごえ"
      ],
      [
        1,
        "なきおどし"
      ],
      [
        7,
        "こいしなげ"
      ],
      [
        11,
        "かぜきり"
      ],
      [
        17,
        "こうせきのきらめき"
      ],
      [
        24,
        "ひびきのは"
      ],
      [
        32,
        "つむじかぜ"
      ],
      [
        42,
        "そらさき"
      ]
    ],
    "eco": "水晶の耳で反響を読み、暗い岩穴を音で見通す。小さな晶片を翼にまとって飛ぶ。"
  },
  {
    "ids": [
      1064
    ],
    "names": [
      "コケボウ"
    ],
    "types": [
      [
        4,
        12
      ]
    ],
    "plan": "plant",
    "arch": "tank",
    "base": [
      82,
      43,
      90,
      70,
      112,
      38
    ],
    "weight": 30,
    "ability": 13,
    "catch": 170,
    "learn": [
      [
        1,
        "はっぱうち"
      ],
      [
        1,
        "みをかためる"
      ],
      [
        7,
        "わかばのかぜ"
      ],
      [
        11,
        "こいしなげ"
      ],
      [
        18,
        "こけのころも"
      ],
      [
        24,
        "いのちすい"
      ],
      [
        32,
        "まどろみかふん"
      ],
      [
        42,
        "もりのやいば"
      ]
    ],
    "eco": "湿った岩に根づく発光コケの精。光る胞子をゆっくり飛ばし、傷ついたコケを修復する。"
  },
  {
    "ids": [
      243
    ],
    "names": [
      "ツライモリ"
    ],
    "types": [
      [
        2,
        5
      ]
    ],
    "plan": "serpent",
    "arch": "mystic",
    "base": [
      68,
      50,
      66,
      102,
      84,
      75
    ],
    "weight": 25,
    "ability": 50,
    "catch": 145,
    "learn": [
      [
        1,
        "みずはじき"
      ],
      [
        1,
        "なきおどし"
      ],
      [
        8,
        "ゆきつぶて"
      ],
      [
        12,
        "みなわだま"
      ],
      [
        18,
        "うるおい"
      ],
      [
        25,
        "いてつくいき"
      ],
      [
        32,
        "なみうち"
      ],
      [
        44,
        "とうけつこう"
      ]
    ],
    "eco": "光の届かない地下水に暮らす。鉱物を含む透けたひれでわずかな水流を感じとる。"
  },
  {
    "ids": [
      656
    ],
    "names": [
      "ドグランゴ"
    ],
    "types": [
      [
        8,
        12
      ]
    ],
    "plan": "quad",
    "arch": "tank",
    "base": [
      85,
      110,
      118,
      40,
      77,
      45
    ],
    "weight": 10,
    "ability": 15,
    "catch": 105,
    "learn": [
      [
        1,
        "ぶつかる"
      ],
      [
        1,
        "みをかためる"
      ],
      [
        7,
        "こいしなげ"
      ],
      [
        11,
        "どろなげ"
      ],
      [
        17,
        "いわはだ"
      ],
      [
        24,
        "がけくずし"
      ],
      [
        32,
        "つちなだれ"
      ],
      [
        44,
        "だいちわり"
      ]
    ],
    "eco": "ショベル状の黄金色の角と掘削脚で硬い土を掘る。鉱石の板を重ねて外敵から体を守る。"
  }
];

const CAVE4_IDS=new Set(CAVE4_LINES.flatMap(f=>f.ids));
function applyCave4Species(){
 for(const f of CAVE4_LINES){
  const id=f.ids[0],sp=SP[id],fam=FAMS[sp.fam],base=f.base.slice(),bst=base.reduce((s,n)=>s+n,0);
  // Reuse an existing provisional standalone dex slot. No new evolutions,
  // no overwritten approved forms, and no division by zero for rank.
  if(fam.ids.length!==1||fam.ids[0]!==id||fam.legend||fam.starter)throw Error('cave4 occupied slot '+id);
  Object.assign(fam,{n:1,ids:[id],pre:f.names[0],t1:f.types[0][0],t2:f.types[0][1],t2From:0,plan:f.plan,arch:f.arch,abil:f.ability,growth:1,tier:.23,learn:f.learn.map(([lv,name])=>{const move=moveId(name);if(move<0)throw Error('cave4 move '+name);return[lv,move];}),evo:[],bst0:bst,bstN:bst,cb:f.catch,book:id,title:'晶苔洞窟の 生息種',home:'晶苔洞窟',starter:false,legend:false,hab:'land',one:true,sig:-1,rareRoute1:false,ori:f.arch==='mystic'?1:0});
  Object.assign(sp,{name:f.names[0],stage:0,forms:1,rank:1,types:f.types[0].slice(),base,bst,abil:f.ability,evoLv:0,next:0,prev:0,catch:f.catch,yield:Math.max(30,Math.floor(bst*.36-35)),growth:1,eco:f.eco,book:id});
  BOOK_SP[id-1]=[sp.name,sp.types[0],sp.types[1],sp.eco];
 }
}
function setCave4Encounters(){
 const reserved=new Set(CAVE4_LINES.map(f=>SP[f.ids[0]].fam));
 // Cave species are not inserted into the accepted outdoor encounter tables.
 // Their previous provisional wild slots are removed elsewhere without
 // leaving an encounter table empty.
 for(const c of WORLD.areas){for(const k of ['land','water']){
  if(!Array.isArray(c[k])||!c[k].some(id=>reserved.has(id)))continue;
  const rest=c[k].filter(id=>!reserved.has(id));
  if(rest.length)c[k]=rest;else{const near=WORLD.areas.filter(a=>a!==c&&a[k]?.some(id=>!reserved.has(id))).sort((a,b)=>Math.abs(a.prog-c.prog)-Math.abs(b.prog-c.prog))[0];c[k]=near?near[k].filter(id=>!reserved.has(id)).slice(0,1):[];}
 }if(reserved.has(c.rare))c.rare=null;}
}
function cave4Roll(n){if(!Number.isInteger(n)||n<0||n>=100)throw RangeError('cave4 roll');for(const f of CAVE4_LINES){if(n<f.weight)return f;n-=f.weight;}throw Error('cave4 weights');}
function cave4WildPick(kind='land'){return{sp:kind==='water'?243:cave4Roll(ri(100)).ids[0],lv:11+ri(4)};}
