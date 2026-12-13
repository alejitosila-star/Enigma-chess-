const PN={P:"PEON",N:"CABALLO",B:"ALFIL",R:"TORRE",Q:"DAMA",K:"REY"};

function getPieceSVG(pc,extraCls=""){
  const w=pc[0]==="w",f=w?"#fffdf7":"#2b2d38",s=w?"#3b332b":"#111217",d=w?"#d6cbb8":"#585c70";
  const base=`<path d="M11 38h23v3H11zM13 35h19l-2-3H15z" fill="${f}" stroke="${s}" stroke-width="2" stroke-linejoin="round"/>`;
  const shapes={
    P:`<circle cx="22.5" cy="14" r="5.5" fill="${f}" stroke="${s}" stroke-width="2"/><path d="M16 32c1-6 3-10 6.5-10s5.5 4 6.5 10z" fill="${f}" stroke="${s}" stroke-width="2" stroke-linejoin="round"/>${base}`,
    R:`<path d="M13 10h4v4h3v-4h5v4h3v-4h4v7l-3 3v12H16V20l-3-3z" fill="${f}" stroke="${s}" stroke-width="2" stroke-linejoin="round"/><path d="M16 20h13" stroke="${d}" stroke-width="1.8"/>${base}`,
    N:`<path d="M15 32c0-7 3-11 6-14l-4-2c1-4 5-7 10-7l2 3c3 2 4 7 3 13-1 3-3 5-3 7z" fill="${f}" stroke="${s}" stroke-width="2" stroke-linejoin="round"/><circle cx="24" cy="13.5" r="1.3" fill="${s}"/>${base}`,
    B:`<circle cx="22.5" cy="8.5" r="2.3" fill="${f}" stroke="${s}" stroke-width="1.8"/><path d="M22.5 11c-5 4-7 10-5 21h10c2-11 0-17-5-21z" fill="${f}" stroke="${s}" stroke-width="2" stroke-linejoin="round"/><path d="M22.5 16v6M19.5 19h6" stroke="${d}" stroke-width="2" stroke-linecap="round"/>${base}`,
    Q:`<circle cx="11" cy="13" r="2" fill="${f}" stroke="${s}" stroke-width="1.6"/><circle cx="17" cy="10" r="2" fill="${f}" stroke="${s}" stroke-width="1.6"/><circle cx="22.5" cy="9" r="2" fill="${f}" stroke="${s}" stroke-width="1.6"/><circle cx="28" cy="10" r="2" fill="${f}" stroke="${s}" stroke-width="1.6"/><circle cx="34" cy="13" r="2" fill="${f}" stroke="${s}" stroke-width="1.6"/><path d="M11 15l4 17h15l4-17-6 7-5.5-10-5.5 10z" fill="${f}" stroke="${s}" stroke-width="2" stroke-linejoin="round"/>${base}`,
    K:`<path d="M22.5 5v6M19.5 8h6" stroke="${s}" stroke-width="2.4" stroke-linecap="round"/><path d="M14 17c0-4 4-6 8.5-6s8.5 2 8.5 6l-3 15H17z" fill="${f}" stroke="${s}" stroke-width="2" stroke-linejoin="round"/><path d="M16 23h13" stroke="${d}" stroke-width="1.8"/>${base}`
  };
  return `<svg class="pc-svg ${extraCls}" viewBox="0 0 45 45">${shapes[pc[1]]}</svg>`;
}

let actx=null;
function playSfx(type){
  try{
    if(!actx)actx=new(window.AudioContext||window.webkitAudioContext)();
    if(actx.state==="suspended")actx.resume();
    const t=actx.currentTime,o=actx.createOscillator(),g=actx.createGain();
    o.connect(g);g.connect(actx.destination);
    if(type==="move"){o.type="triangle";o.frequency.setValueAtTime(175,t);o.frequency.exponentialRampToValueAtTime(68,t+0.085);g.gain.setValueAtTime(0.45,t);g.gain.exponentialRampToValueAtTime(0.01,t+0.09);o.start(t);o.stop(t+0.095)}
    else if(type==="cap"){o.type="sawtooth";o.frequency.setValueAtTime(240,t);o.frequency.exponentialRampToValueAtTime(52,t+0.14);g.gain.setValueAtTime(0.5,t);g.gain.exponentialRampToValueAtTime(0.01,t+0.15);o.start(t);o.stop(t+0.155)}
    else if(type==="castle"){o.type="triangle";o.frequency.setValueAtTime(160,t);o.frequency.exponentialRampToValueAtTime(75,t+0.07);g.gain.setValueAtTime(0.4,t);g.gain.exponentialRampToValueAtTime(0.01,t+0.075);o.start(t);o.stop(t+0.08);setTimeout(()=>playSfx("move"),95)}
    else if(type==="blk"){o.type="square";o.frequency.setValueAtTime(115,t);o.frequency.linearRampToValueAtTime(85,t+0.18);g.gain.setValueAtTime(0.28,t);g.gain.exponentialRampToValueAtTime(0.01,t+0.19);o.start(t);o.stop(t+0.2)}
  }catch(e){}
}

let bd=[],turn="w",sel=null,pend=null,ghMode=false,ghIc="?",tBase=0,tInc=0,tmr=null,paused=true,ep=null;
let remMode=false,mySide="w",peer=null,conn=null,lastRep="",dropSq=null;
let dragState=null;
const cr={wK:1,wQ:1,bK:1,bQ:1};
const iW=Math.floor(Math.random()*12);let iB=Math.floor(Math.random()*12);while(iB===iW)iB=Math.floor(Math.random()*12);
const P={
  w:{m:0,c:0,d:0,g:{},in:[],k:{...CB[iW]},rev:[],cl:[],lRad:-99,al:false,ch:0,t:0},
  b:{m:0,c:0,d:0,g:{},in:[],k:{...CB[iB]},rev:[],cl:[],lRad:-99,al:false,ch:0,t:0}
};

function init(){
  bd=Array.from({length:8},()=>Array(8).fill(null));
  bd[0]=["bR","bN","bB","bQ","bK","bB","bN","bR"];bd[1]=Array(8).fill("bP");
  bd[6]=Array(8).fill("wP");bd[7]=["wR","wN","wB","wQ","wK","wB","wN","wR"];
}
const crd=(r,c)=>"ABCDEFGH"[c]+(8-r),fmt=s=>`${String(Math.floor(s/60)).padStart(2,"0")}:${String(s%60).padStart(2,"0")}`;

const buildNetPayload=(rep,sfx)=>({
  bd,turn,ep,cr:{...cr},tBase,tInc,rep,sfx,
  w:{m:P.w.m,c:P.w.c,d:P.w.d,in:P.w.in.map(({id,t,c})=>({id,t,c})),k:P.w.k,rev:P.w.rev,cl:P.w.cl,lRad:P.w.lRad,al:P.w.al,ch:P.w.ch,t:P.w.t},
  b:{m:P.b.m,c:P.b.c,d:P.b.d,in:P.b.in.map(({id,t,c})=>({id,t,c})),k:P.b.k,rev:P.b.rev,cl:P.b.cl,lRad:P.b.lRad,al:P.b.al,ch:P.b.ch,t:P.b.t}
});

function applyNetPayload(d){
  const myNotes=P[mySide].in.reduce((a,x)=>{a[x.id]=x.n;return a},{});
  bd=d.bd;turn=d.turn;ep=d.ep;Object.assign(cr,d.cr);tBase=d.tBase;tInc=d.tInc;
  ["w","b"].forEach(s=>{
    const oldIn=P[s].in;
    Object.assign(P[s],d[s]);
    P[s].in=d[s].in.map(m=>({...m,n:(s===mySide?myNotes[m.id]:(oldIn.find(o=>o.id===m.id)||{}).n)||""}));
  });
  if(d.sfx)playSfx(d.sfx);
  if(d.rep)lastRep=d.rep;
  document.getElementById("setup").classList.add("hd");
  startTimer();paused=false;render();
}

function initPeer(){
  if(peer)return;
  const code="EC-"+Math.random().toString(36).substring(2,6).toUpperCase();
  peer=new Peer(code);
  peer.on("open",id=>{document.getElementById("my-id").value=id;document.getElementById("net-st").textContent="Sala lista. Esperando a tu amigo..."});
  peer.on("connection",c=>{
    conn=c;setupConn();
    document.getElementById("net-st").textContent="¡Rival conectado! Pulsa Iniciar Partida.";
  });
  peer.on("error",e=>{document.getElementById("net-st").textContent="Error de red: "+e.type});
}

function setupConn(){
  conn.on("data",d=>{
    if(d.type==="SYNC")applyNetPayload(d.payload);
    else if(d.type==="WIN")alert(d.msg);
  });
  conn.on("close",()=>{document.getElementById("st").textContent="El rival se desconectó."});
}

document.getElementById("m-loc").onclick=()=>{remMode=false;document.getElementById("m-loc").classList.add("sel-tc");document.getElementById("m-rem").classList.remove("sel-tc");document.getElementById("rem-box").style.display="none"};
document.getElementById("m-rem").onclick=()=>{remMode=true;document.getElementById("m-rem").classList.add("sel-tc");document.getElementById("m-loc").classList.remove("sel-tc");document.getElementById("rem-box").style.display="flex";initPeer()};
document.getElementById("r-w").onclick=()=>{mySide="w";document.getElementById("r-w").classList.add("sel-tc");document.getElementById("r-b").classList.remove("sel-tc");document.getElementById("host-ui").style.display="flex";document.getElementById("join-ui").style.display="none"};
document.getElementById("r-b").onclick=()=>{mySide="b";document.getElementById("r-b").classList.add("sel-tc");document.getElementById("r-w").classList.remove("sel-tc");document.getElementById("host-ui").style.display="none";document.getElementById("join-ui").style.display="flex"};
document.getElementById("cpy-id").onclick=()=>{navigator.clipboard.writeText(document.getElementById("my-id").value);document.getElementById("cpy-id").textContent="¡Copiado!"};
document.querySelectorAll("#tc-opts .tc-btn").forEach(b=>b.onclick=()=>{document.querySelectorAll("#tc-opts .tc-btn").forEach(x=>x.classList.remove("sel-tc"));b.classList.add("sel-tc");tBase=+b.dataset.m*60;tInc=+b.dataset.i});

function startTimer(){
  if(tBase<=0)return;
  document.getElementById("clocks").classList.remove("hd");
  if(tmr)clearInterval(tmr);
  tmr=setInterval(()=>{if(paused)return;P[turn].t--;updClk();if(P[turn].t<=0){clearInterval(tmr);alert(`¡Tiempo agotado! Ganan ${turn==="w"?"Negras":"Blancas"}`)}},1000);
}

document.getElementById("btn-start").onclick=()=>{
  if(!remMode){
    if(tBase>0){P.w.t=tBase;P.b.t=tBase}
    document.getElementById("setup").classList.add("hd");
    startTimer();paused=false;playSfx("move");render();return;
  }
  if(mySide==="w"){
    if(!conn||!conn.open)return alert("Espera a que tu amigo se conecte con tu ID de Sala.");
    if(tBase>0){P.w.t=tBase;P.b.t=tBase}
    conn.send({type:"SYNC",payload:buildNetPayload("Partida iniciada. Turno de Blancas.","move")});
    document.getElementById("setup").classList.add("hd");
    startTimer();paused=false;playSfx("move");render();
  }else{
    const target=document.getElementById("peer-id").value.trim().toUpperCase();
    if(!target)return alert("Escribe el ID de Sala de tu amigo.");
    document.getElementById("net-st").textContent="Conectando con la sala...";
    conn=peer.connect(target);
    conn.on("open",()=>{document.getElementById("net-st").textContent="¡Conectado! Esperando que Blancas inicie..."});
    setupConn();
  }
};

function updClk(){if(tBase<=0)return;const cw=document.getElementById("cw"),cb=document.getElementById("cb");cw.textContent=`Blancas: ${fmt(P.w.t)}`;cb.textContent=`Negras: ${fmt(P.b.t)}`;cw.className=turn==="w"?"clk-act":"";cb.className=turn==="b"?"clk-act":""}

function valMove(r1,c1,r2,c2){
  const p=bd[r1][c1];if(!p||p[0]!==turn)return{v:0};
  const tg=bd[r2][c2];if(tg&&tg[0]===turn)return{v:0};
  const tp=p[1],dr=r2-r1,dc=c2-c1,adr=Math.abs(dr),adc=Math.abs(dc);

  if(tp==="P"){
    const dir=turn==="w"?-1:1,sr=turn==="w"?6:1;
    if(!dc&&dr===dir)return tg?{v:1,blk:[r2,c2]}:{v:1};
    if(!dc&&dr===2*dir&&r1===sr){
      if(bd[r1+dir][c1])return{v:1,blk:[r1+dir,c1]};
      return tg?{v:1,blk:[r2,c2]}:{v:1,dbl:1};
    }
    if(adc===1&&dr===dir){
      if(tg&&tg[0]!==turn)return{v:1,cap:1};
      if(ep&&ep[0]===r2&&ep[1]===c2)return{v:1,cap:1,epCap:[r1,c2]};
    }
    return{v:0};
  }
  if(tp==="N")return(adr===2&&adc===1)||(adr===1&&adc===2)?{v:1,cap:!!tg}:{v:0};
  if(tp==="K"){
    if(adr<=1&&adc<=1&&(adr+adc>0))return{v:1,cap:!!tg};
    const hr=turn==="w"?7:0;
    if(r1===hr&&c1===4&&r2===hr&&adc===2){
      const ks=c2===6,rkC=ks?7:0,rkP=turn+"R";
      if(!cr[turn+(ks?"K":"Q")]||bd[hr][rkC]!==rkP)return{v:0};
      const step=ks?1:-1;
      for(let c=4+step;c!==rkC;c+=step)if(bd[hr][c])return{v:1,blk:[hr,c]};
      return{v:1,castle:ks?"K":"Q"};
    }
    return{v:0};
  }
  if(!((tp==="R"&&(!dr||!dc))||(tp==="B"&&adr===adc)||(tp==="Q"&&(!dr||!dc||adr===adc))))return{v:0};
  const sR=!dr?0:dr/adr,sC=!dc?0:dc/adc;let crw=r1+sR,ccw=c1+sC;
  while(crw!==r2||ccw!==c2){if(bd[crw][ccw])return{v:1,blk:[crw,ccw]};crw+=sR;ccw+=sC}
  return{v:1,cap:!!tg};
}

function startDrag(e,r,c,sqEl){
  const view=remMode?mySide:turn;
  if(ghMode||(remMode&&turn!==mySide))return;
  const pc=bd[r][c];
  if(!pc||pc[0]!==turn)return;
  sel=[r,c];pend=null;
  document.getElementById("in-r").value="";document.getElementById("b-go").disabled=true;
  document.getElementById("st").textContent=`Seleccionado: ${PN[pc[1]]} ${crd(r,c)}`;
  render();

  const bRect=document.getElementById("bd").getBoundingClientRect();
  const sz=(bRect.width/8)*0.95;
  const fl=document.createElement("div");
  fl.className="drag-floater";
  fl.style.width=sz+"px";fl.style.height=sz+"px";
  fl.innerHTML=getPieceSVG(pc);
  fl.style.left=e.clientX+"px";fl.style.top=e.clientY+"px";
  document.body.appendChild(fl);

  const srcSq=document.querySelector(`.sq[data-r="${r}"][data-c="${c}"]`);
  if(srcSq)srcSq.classList.add("dragging-src");
  dragState={r,c,fl,hoverEl:null};
}

window.addEventListener("pointermove",e=>{
  if(!dragState)return;
  dragState.fl.style.left=e.clientX+"px";
  dragState.fl.style.top=e.clientY+"px";
  const under=document.elementFromPoint(e.clientX,e.clientY);
  const sq=under?under.closest(".sq"):null;
  if(dragState.hoverEl&&dragState.hoverEl!==sq)dragState.hoverEl.classList.remove("drag-over");
  if(sq){sq.classList.add("drag-over");dragState.hoverEl=sq}
});

window.addEventListener("pointerup",e=>{
  if(!dragState)return;
  const {r,c,fl,hoverEl}=dragState;
  fl.remove();
  if(hoverEl)hoverEl.classList.remove("drag-over");
  const srcSq=document.querySelector(`.sq[data-r="${r}"][data-c="${c}"]`);
  if(srcSq)srcSq.classList.remove("dragging-src");
  dragState=null;

  const under=document.elementFromPoint(e.clientX,e.clientY);
  const sq=under?under.closest(".sq"):null;
  if(!sq)return;
  const r2=+sq.dataset.r,c2=+sq.dataset.c;
  if(r===r2&&c===c2)return;
  trySelectTarget(r2,c2);
});

function trySelectTarget(r,c){
  if(!sel)return;
  const res=valMove(sel[0],sel[1],r,c);
  if(!res.v){document.getElementById("st").textContent="Movimiento ilegal.";return}
  let txt=`${PN[bd[sel[0]][sel[1]][1]]} ${crd(sel[0],sel[1])} ${crd(r,c)}`;
  if(res.castle==="K")txt="ENROQUE CORTO";
  else if(res.castle==="Q")txt="ENROQUE LARGO";
  pend={r1:sel[0],c1:sel[1],r2:r,c2:c,res,txt};
  dropSq=[r,c];
  playSfx("move");
  document.getElementById("in-r").value=txt;document.getElementById("b-go").disabled=false;
  document.getElementById("st").textContent=`Listo para cifrar: ${txt} — Pulsa "Cifrar y Mover"`;
  render();
}

function render(){
  const el=document.getElementById("bd");el.innerHTML="";
  const view=remMode?mySide:turn;
  const st=P[view];
  const rows=view==="w"?[0,1,2,3,4,5,6,7]:[7,6,5,4,3,2,1,0];
  const cols=view==="w"?[0,1,2,3,4,5,6,7]:[7,6,5,4,3,2,1,0];
  rows.forEach((r,ri)=>cols.forEach((c,ci)=>{
    const sq=document.createElement("div");sq.className="sq "+((r+c)%2===0?"lt":"dk");
    sq.dataset.r=r;sq.dataset.c=c;
    const pc=bd[r][c],hasOwn=pc&&pc[0]===view;
    const isPendDest=pend&&pend.r2===r&&pend.c2===c;
    if(!hasOwn&&!isPendDest)sq.classList.add("fog");
    if(sel&&sel[0]===r&&sel[1]===c)sq.classList.add("sel");
    if(ci===0){const s=document.createElement("span");s.className="cr";s.textContent=8-r;sq.appendChild(s)}
    if(ri===7){const s=document.createElement("span");s.className="cf";s.textContent="ABCDEFGH"[c];sq.appendChild(s)}
    if(hasOwn){
      const anim=(dropSq&&dropSq[0]===r&&dropSq[1]===c)?"drop-anim":"";
      sq.insertAdjacentHTML("beforeend",getPieceSVG(pc,anim));
    }else if(isPendDest){
      const anim=(dropSq&&dropSq[0]===r&&dropSq[1]===c)?"drop-anim":"";
      sq.insertAdjacentHTML("beforeend",getPieceSVG(bd[pend.r1][pend.c1],anim));
    }
    if(st.g[`${r},${c}`]){const g=document.createElement("div");g.className="gh";g.textContent=st.g[`${r},${c}`];sq.appendChild(g)}
    sq.onpointerdown=e=>{if(hasOwn&&!ghMode){e.preventDefault();startDrag(e,r,c,sq)}};
    sq.onclick=()=>clickSq(r,c);
    el.appendChild(sq);
  }));
  dropSq=null;
  const isMyTurn=!remMode||turn===mySide;
  document.getElementById("h-t").textContent=turn==="w"?"Blancas":"Negras";
  document.getElementById("h-m").textContent=st.m+1;document.getElementById("h-d").textContent=st.d;
  const chAv=Math.floor(st.m/6)-st.ch;document.getElementById("h-s").textContent=chAv>0?"¡YA!":`${6-(st.m%6)}t`;
  document.getElementById("b-sh").disabled=!isMyTurn||chAv<=0;
  if(!pend){
    document.getElementById("st").textContent=isMyTurn?(lastRep?`${lastRep} — Tu turno.`:"Tu turno: arrastra o toca una pieza."):`Esperando movimiento de ${turn==="w"?"Blancas":"Negras"}... (Puedes usar tu Enigma y Borrador mientras tanto)`;
  }
  const al=document.getElementById("al-box");if(st.al){al.style.display="block";al.textContent="¡ALERTA! El rival usó su Radar e interceptó 1 parámetro al azar de tu Enigma.";st.al=false}else al.style.display="none";
  const rCool=st.m-st.lRad<2;const rb=document.getElementById("b-rad");rb.disabled=!isMyTurn||st.rev.length>=3||rCool;rb.textContent=st.rev.length>=3?"Radar (3/3)":rCool?`Radar (${2-(st.m-st.lRad)}t)`:`Radar (${st.rev.length}/3)`;
  document.getElementById("in-list").innerHTML=st.cl.length?st.cl.map(x=>`• ${x}`).join("<br>"):"Sin pistas aún.";
  document.getElementById("chk-d").checked=false;document.getElementById("chk-d").disabled=!isMyTurn||st.d<=0;document.getElementById("in-d").disabled=true;
  const lg=document.getElementById("log");document.getElementById("l-cnt").textContent=st.in.length;lg.innerHTML="";
  [...st.in].reverse().forEach(m=>{
    const d=document.createElement("div");d.className="li";
    d.innerHTML=`<div style="display:flex;justify-content:space-between;color:var(--m);font-size:.72rem"><span>#${m.id} (T${m.t})</span><button class="sec" style="padding:1px 5px;font-size:.68rem">Cargar</button></div><b style="font-family:monospace">${m.c}</b><input placeholder="Notas..." value="${m.n}">`;
    d.querySelector("button").onclick=()=>{document.getElementById("e-in").value=m.c;document.getElementById("cb-t").value=m.t};
    d.querySelector("input").oninput=e=>m.n=e.target.value;lg.appendChild(d);
  });
  updClk();
}

function clickSq(r,c){
  const view=remMode?mySide:turn;
  const st=P[view];
  if(ghMode){if(ghIc==="DEL")delete st.g[`${r},${c}`];else st.g[`${r},${c}`]=ghIc;render();return}
  if(remMode&&turn!==mySide)return;
  const pc=bd[r][c];
  if(pc&&pc[0]===turn){sel=[r,c];pend=null;document.getElementById("in-r").value="";document.getElementById("b-go").disabled=true;document.getElementById("st").textContent=`Seleccionado: ${PN[pc[1]]} ${crd(r,c)}`;render();return}
  if(sel)trySelectTarget(r,c);
}

function nextTurn(rep,sfx){
  if(tBase>0)P[turn].t+=tInc;
  sel=null;pend=null;document.getElementById("in-r").value="";document.getElementById("b-go").disabled=true;
  turn=turn==="w"?"b":"w";const nm=turn==="w"?"Blancas":"Negras";
  if(remMode){
    lastRep=rep;
    if(conn&&conn.open)conn.send({type:"SYNC",payload:buildNetPayload(rep,sfx)});
    render();
  }else{
    paused=true;
    document.getElementById("c-msg").innerHTML=`${rep}<br><br>Pasa el dispositivo a <b>${nm}</b> (tablero rotará 180°).`;
    document.getElementById("c-btn").textContent=`Turno de ${nm}`;
    document.getElementById("curt").classList.remove("hd");
  }
}

document.getElementById("b-go").onclick=()=>{
  if(!pend)return;const st=P[turn],opp=turn==="w"?"b":"w",oSt=P[opp],{r1,c1,r2,c2,res,txt}=pend;
  const pos=adv(st.k.pos,st.m),c1x=crypt(txt,st.k.rotors,pos,st.k.plugs);let msgs=[c1x];
  if(document.getElementById("chk-d").checked&&st.d>0){const c2x=crypt(document.getElementById("in-d").value||"DAMA D1 H5",st.k.rotors,pos,st.k.plugs);st.d--;msgs=Math.random()<.5?[c1x,c2x]:[c2x,c1x]}
  st.m++;msgs.forEach(c=>oSt.in.push({id:oSt.in.length+1,t:st.m,c,n:""}));
  let rep="",sfx="move";
  if(res.blk){
    sfx="blk";playSfx(sfx);
    rep=`¡CHOQUE en ${crd(res.blk[0],res.blk[1])}! Pieza detenida.`;
    ep=null;
  }else{
    const mp=bd[r1][c1],cp=res.epCap?bd[res.epCap[0]][res.epCap[1]]:bd[r2][c2];
    if(mp==="wK"){cr.wK=0;cr.wQ=0}if(mp==="bK"){cr.bK=0;cr.bQ=0}
    if(r1===7&&c1===0)cr.wQ=0;if(r1===7&&c1===7)cr.wK=0;if(r1===0&&c1===0)cr.bQ=0;if(r1===0&&c1===7)cr.bK=0;
    if(r2===7&&c2===0)cr.wQ=0;if(r2===7&&c2===7)cr.wK=0;if(r2===0&&c2===0)cr.bQ=0;if(r2===0&&c2===7)cr.bK=0;

    bd[r2][c2]=mp;bd[r1][c1]=null;
    if(res.epCap)bd[res.epCap[0]][res.epCap[1]]=null;
    if(res.castle){
      const hr=turn==="w"?7:0;
      if(res.castle==="K"){bd[hr][5]=bd[hr][7];bd[hr][7]=null}
      else{bd[hr][3]=bd[hr][0];bd[hr][0]=null}
    }
    ep=res.dbl?[r1+(turn==="w"?-1:1),c1]:null;
    if(mp==="wP"&&r2===0)bd[r2][c2]="wQ";if(mp==="bP"&&r2===7)bd[r2][c2]="bQ";
    dropSq=[r2,c2];

    if(cp){
      sfx="cap";playSfx(sfx);
      st.c++;
      rep=res.epCap?`¡CAPTURA AL PASO en ${crd(r2,c2)}!`:`¡CAPTURA en ${crd(r2,c2)}!`;
      if(cp[1]==="K"){const wm=`¡VICTORIA DE ${turn==="w"?"BLANCAS":"NEGRAS"}!`;if(remMode&&conn)conn.send({type:"WIN",msg:wm});alert(wm)}
      if(st.c%3===0&&st.d<2){st.d++;rep+=" (+1 Señuelo)"}
    }else{
      sfx=res.castle?"castle":"move";playSfx(sfx);
      rep=res.castle?`¡${txt} ejecutado!`:`Movimiento a ${crd(r2,c2)}.`;
    }
  }
  if(turn==="b"&&st.m%5===0){if(P.w.d<2)P.w.d++;if(P.b.d<2)P.b.d++;rep+=" [+1 Señuelo c/5t]"}
  nextTurn(rep,sfx);
};

document.getElementById("b-rad").onclick=()=>{
  const st=P[turn],opp=turn==="w"?"b":"w",oSt=P[opp];if(st.m-st.lRad<2)return;
  const rem=["rotors","pos","plugs"].filter(x=>!st.rev.includes(x));if(!rem.length)return;
  const ch=rem[Math.floor(Math.random()*rem.length)];st.rev.push(ch);st.lRad=st.m;
  const cl=ch==="rotors"?`Rotores: ${oSt.k.rotors}`:ch==="pos"?`Pos Base: ${oSt.k.pos}`:`Clavijas: ${oSt.k.plugs}`;
  st.cl.push(`[T${st.m+1}] ${cl}`);oSt.al=true;st.m++;oSt.in.push({id:oSt.in.length+1,t:st.m,c:crypt("RADAR",st.k.rotors,adv(st.k.pos,st.m-1),st.k.plugs),n:""});
  ep=null;playSfx("blk");nextTurn(`RADAR USADO: Interceptaste -> ${cl}`,"blk");
};

document.getElementById("c-btn").onclick=()=>{document.getElementById("curt").classList.add("hd");paused=false;render()};
document.getElementById("b-gh").onclick=e=>{ghMode=!ghMode;e.target.textContent=`Borrador: ${ghMode?"ON":"OFF"}`;e.target.classList.toggle("act",ghMode);document.getElementById("g-pal").style.display=ghMode?"flex":"none"};
document.querySelectorAll(".g-ic").forEach(b=>b.onclick=()=>{document.querySelectorAll(".g-ic").forEach(x=>x.classList.remove("act"));b.classList.add("act");ghIc=b.dataset.g});
document.getElementById("b-clr").onclick=()=>{P[remMode?mySide:turn].g={};render()};
document.getElementById("chk-d").onchange=e=>document.getElementById("in-d").disabled=!e.target.checked;
document.getElementById("b-run").onclick=()=>document.getElementById("e-out").textContent=crypt(document.getElementById("e-in").value,document.getElementById("e-rot").value,document.getElementById("e-pos").value,document.getElementById("e-plg").value)||"---";
document.getElementById("b-key").onclick=()=>{const k=P[remMode?mySide:turn].k;alert(`TU CLAVE SECRETA:
Rotores: ${k.rotors}
Pos Base (T1): ${k.pos}
Clavijas: ${k.plugs}`)};

document.getElementById("b-cb").onclick=()=>{
  const tb=document.getElementById("cb-tb");tb.innerHTML="";
  CB.forEach(e=>{const tr=document.createElement("tr");tr.innerHTML=`<td>${e.id}</td><td>${e.rotors}</td><td>${e.pos}</td><td>${e.plugs}</td><td><button style="padding:2px 6px;font-size:.7rem">Usar</button></td>`;
  tr.querySelector("button").onclick=()=>{const t=Math.max(1,+document.getElementById("cb-t").value||1);document.getElementById("e-rot").value=e.rotors;document.getElementById("e-pos").value=adv(e.pos,t-1);document.getElementById("e-plg").value=e.plugs;document.getElementById("m-cb").classList.add("hd")};tb.appendChild(tr)});
  document.getElementById("m-cb").classList.remove("hd");
};

document.getElementById("b-sh").onclick=()=>document.getElementById("m-sh").classList.remove("hd");
document.getElementById("sh-ok").onclick=()=>{
  const st=P[turn],opp=turn==="w"?"b":"w",p=document.getElementById("sh-p").value,v=document.getElementById("sh-v").value.toUpperCase().trim();if(!v)return;
  if(p==="rotors"&&["I-II-III","I-III-II","II-I-III","II-III-I","III-I-II","III-II-I"].includes(v))st.k.rotors=v;
  else if(p==="pos")st.k.pos=(v.replace(/[^A-Z]/g,"")+"AAA").slice(0,3);
  else if(p==="plugs")st.k.plugs=v;else return;
  st.ch++;const ix=P[opp].rev.indexOf(p);if(ix>-1)P[opp].rev.splice(ix,1);document.getElementById("m-sh").classList.add("hd");render();
};

init();