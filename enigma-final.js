const AL="ABCDEFGHIJKLMNOPQRSTUVWXYZ";
const ROT={
  I:{w:"EKMFLGDQVZNTOWYHXUSPAIBRCJ",n:"Q"},
  II:{w:"AJDKSIRUXBLHWTMCQGZNPYFVOE",n:"E"},
  III:{w:"BDFHJLCPRTXVZNYEIWGAKMUSQO",n:"V"}
};
const UKW="YRUHQSLDPXNGOKMIEBFZCWVJAT";

const CB=[
  {id:"ALFA-01",rotors:"I-II-III",pos:"AAA",plugs:"AB CD EF"},
  {id:"BRAVO-02",rotors:"I-II-III",pos:"KLM",plugs:"GH IJ KL"},
  {id:"CHARLIE-03",rotors:"I-III-II",pos:"QWE",plugs:"MN OP QR"},
  {id:"DELTA-04",rotors:"I-III-II",pos:"RTY",plugs:"ST UV WX"},
  {id:"ECHO-05",rotors:"II-I-III",pos:"UIO",plugs:"AZ BY CX"},
  {id:"FOXTROT-06",rotors:"II-I-III",pos:"PAS",plugs:"DW EV FU"},
  {id:"GOLF-07",rotors:"II-III-I",pos:"DFG",plugs:"GT HS IR"},
  {id:"HOTEL-08",rotors:"II-III-I",pos:"HJK",plugs:"JQ KP LO"},
  {id:"INDIA-09",rotors:"III-I-II",pos:"LZX",plugs:"MN ZA YB"},
  {id:"JULIET-10",rotors:"III-I-II",pos:"CVB",plugs:"XC WD VE"},
  {id:"KILO-11",rotors:"III-II-I",pos:"NMQ",plugs:"UF TG SH"},
  {id:"LIMA-12",rotors:"III-II-I",pos:"WXY",plugs:"RI QJ PK"}
];

function adv(pos,steps){
  let [a,b,c]=pos.toUpperCase().split("").map(x=>AL.indexOf(x));
  if(a<0)a=0;if(b<0)b=0;if(c<0)c=0;
  for(let i=0;i<steps;i++){c=(c+1)%26;if(c===0){b=(b+1)%26;if(b===0)a=(a+1)%26}}
  return AL[a]+AL[b]+AL[c];
}

function crypt(txt,rotStr,posStr,plgStr){
  const rNames=rotStr.split("-");
  if(rNames.length!==3)return"";
  const rL=ROT[rNames[0]],rM=ROT[rNames[1]],rR=ROT[rNames[2]];
  let [pL,pM,pR]=(posStr.toUpperCase()+"AAA").slice(0,3).split("").map(x=>Math.max(0,AL.indexOf(x)));
  const pb={};
  (plgStr||"").toUpperCase().trim().split(/\s+/).forEach(pr=>{
    if(pr.length===2&&AL.includes(pr[0])&&AL.includes(pr[1])&&pr[0]!==pr[1]){pb[pr[0]]=pr[1];pb[pr[1]]=pr[0]}
  });
  const fwd=(idx,w,p)=>(AL.indexOf(w[(idx+p)%26])-p+26)%26;
  const bwd=(idx,w,p)=>(w.indexOf(AL[(idx+p)%26])-p+26)%26;
  let out="";
  for(const ch of txt.toUpperCase()){
    if(!AL.includes(ch)){out+=ch;continue}
    const midNotch=AL[pM]===rM.n,rightNotch=AL[pR]===rR.n;
    if(midNotch){pM=(pM+1)%26;pL=(pL+1)%26}
    else if(rightNotch){pM=(pM+1)%26}
    pR=(pR+1)%26;
    let x=AL.indexOf(pb[ch]||ch);
    x=fwd(x,rR.w,pR);x=fwd(x,rM.w,pM);x=fwd(x,rL.w,pL);
    x=AL.indexOf(UKW[x]);
    x=bwd(x,rL.w,pL);x=bwd(x,rM.w,pM);x=bwd(x,rR.w,pR);
    const res=AL[x];
    out+=pb[res]||res;
  }
  return out;
}