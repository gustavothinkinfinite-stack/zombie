"use strict";
/* Antialiased, articulated urban figures. Presentation only; x/y and hitboxes unchanged.
 * Uses already saved palette/appearance for protagonist, and public NPC palette for citizens.
 */
window.VTM_NOIR_ACTORS=(()=>{
 const get=(a,k)=>window.VTM_APPEARANCE?.palettes?.[k]?.find(p=>p.id===a?.[k]);
 const clanAcc={Toreador:"#be778f",Ventrue:"#b5b5a3",Tremere:"#a68abe",Nosferatu:"#729a80",Brujah:"#c57e77",Gangrel:"#94a786",Malkavian:"#baa1c8"};
 const named={
  archivista:{skin:"#c2a69b",hair:"#34383a",coat:"#4e626a",trim:"#9eafb1",hairStyle:"corto",detail:"lentes"},
  "domitor-ventrue":{skin:"#d0b6a6",hair:"#575961",coat:"#33465b",trim:"#9cadbf",hairStyle:"corto",detail:"broche"},
  "domitor-nosferatu":{skin:"#9da58c",hair:"#3f4242",coat:"#343f38",trim:"#72877b",hairStyle:"corto",detail:"bufanda"},
  "domitor-gangrel":{skin:"#b08872",hair:"#543b32",coat:"#405344",trim:"#8b9277",hairStyle:"corto",detail:"bufanda"},
  "domitor-malkavian":{skin:"#c6adae",hair:"#776b76",coat:"#5a405e",trim:"#b7a6ba",hairStyle:"largo",detail:"broche"},
  madeleine:{skin:"#d3ae9a",hair:"#807981",coat:"#665565",trim:"#b09b9e",hairStyle:"recogido",detail:"bufanda"},
  claire:{skin:"#b38b77",hair:"#302c32",coat:"#435a67",trim:"#90a7a8",hairStyle:"recogido",detail:"ninguno"},
  vasseur:{skin:"#bda28f",hair:"#20202a",coat:"#313d48",trim:"#687783",hairStyle:"corto",detail:"ninguno"},
  bapthiste:{skin:"#885b49",hair:"#15151b",coat:"#39232d",trim:"#986054",hairStyle:"corto",detail:"broche"},
  watchman:{skin:"#b9a08d",hair:"#26232a",coat:"#393c40",trim:"#73747a",hairStyle:"corto",detail:"ninguno"},
  ingrid:{skin:"#b3a894",hair:"#242927",coat:"#465747",trim:"#604243",hairStyle:"corto",detail:"bufanda"},
  john:{skin:"#ccafa4",hair:"#332b27",coat:"#415467",trim:"#667785",hairStyle:"corto",detail:"ninguno"},
  guardiana:{skin:"#d7b1a1",hair:"#2c252e",coat:"#663f4b",trim:"#a88986",hairStyle:"recogido",detail:"broche"},
  "domitor-toreador":{skin:"#d0b1a4",hair:"#6f6665",coat:"#55443d",trim:"#c1a48c",hairStyle:"corto",detail:"broche"},
  "domitor-tremere":{skin:"#c8a7a3",hair:"#c0b8af",coat:"#4f3c61",trim:"#b28fba",hairStyle:"corto",detail:"broche"},
  "marcus":{skin:"#c8a7a3",hair:"#c0b8af",coat:"#4f3c61",trim:"#b28fba",hairStyle:"corto",detail:"broche"},
  "isabelle":{skin:"#d2aca2",hair:"#37222d",coat:"#6d4c79",trim:"#996eac",hairStyle:"largo",detail:"broche"},
  "dupont":{skin:"#d1a890",hair:"#3d3029",coat:"#807667",trim:"#b4a18d",hairStyle:"corto",detail:"bufanda"},
  "lucien":{skin:"#c69986",hair:"#211d21",coat:"#633a40",trim:"#a26462",hairStyle:"corto",detail:"ninguno"},
  "domitor-brujah":{skin:"#c69986",hair:"#211d21",coat:"#633a40",trim:"#a26462",hairStyle:"corto",detail:"ninguno"}
 };
 const valid=(s,f)=>typeof s==="string"&&/^#[0-9a-f]{6}$/i.test(s)?s:f;
 function shade(hex,k){return '#'+[1,3,5].map(i=>Math.min(255,Math.max(0,Math.round(parseInt(hex.slice(i,i+2),16)*k))).toString(16).padStart(2,'0')).join('')}
 function grad(c,x,y,X,Y,a,b){const g=c.createLinearGradient(x,y,X,Y);g.addColorStop(0,a);g.addColorStop(1,b);return g}
 function oval(c,x,y,rx,ry,col){c.beginPath();c.ellipse(x,y,rx,ry,0,0,Math.PI*2);c.fillStyle=col;c.fill()}
 function path(c,commands,col,edge=null,width=.45){c.beginPath();for(const a of commands){if(a[0]==='M')c.moveTo(...a.slice(1));if(a[0]==='L')c.lineTo(...a.slice(1));if(a[0]==='Q')c.quadraticCurveTo(...a.slice(1));if(a[0]==='C')c.bezierCurveTo(...a.slice(1));if(a[0]==='Z')c.closePath()}if(col){c.fillStyle=col;c.fill()}if(edge){c.strokeStyle=edge;c.lineWidth=width;c.stroke()}}
 function line(c,x,y,X,Y,col,w){c.beginPath();c.moveTo(x,y);c.lineTo(X,Y);c.strokeStyle=col;c.lineWidth=w;c.stroke()}
 function look(o){
   const a=o.appearance?window.VTM_APPEARANCE?.normalize?.(o.appearance)||o.appearance:null;
   let skin=valid(get(a,'skin')?.color||o.skin||o.npc?.skin,"#c5a08a");
   if(o.embraced)skin=shade(skin,o.clan==="Nosferatu"?.78:.93);
   return {skin,hair:valid(get(a,'hair')?.color||o.hair||o.npc?.hair,"#29262b"),coat:valid(get(a,'coat')?.color||o.coat||o.npc?.color,"#45434b"),trim:valid(get(a,'coat')?.trim,"#887f76"),hairStyle:a?.hairstyle||o.hairstyle||"corto",detail:a?.detail||o.detail||"ninguno",clan:o.clan,embraced:!!o.embraced};
 }
 function draw(c,x,y,o={}){
   if(o.appearance&&!o.npc&&!o.master&&!o.mapScale&&window.VTM_PAINTED_AVATAR?.draw(c,x,y,o))return true;
   if(!c?.ellipse||!c?.createLinearGradient||!c?.quadraticCurveTo)return false;
   const known=named[o.npc?.id||(o.master?"domitor-"+String(o.clan).toLowerCase():"")];
   const l={...look(o),...known},facing=o.facing||"down",side=facing==="left"||facing==="right",back=facing==="up";
   let k=Number(o.scale);if(!Number.isFinite(k))k=.68;k=Math.max(.3,Math.min(1,k));
   const cycle=(Number(o.cycle)||Number(o.time)||0),stride=o.walking?Math.sin(cycle*11.5):0,step=3.2*stride,bob=o.walking?Math.abs(stride)*.85:0;
   c.save();c.translate(x,o.groundAnchor&&!o.seated?y-21*k:y);c.scale(k*.81,k);c.lineCap="round";c.lineJoin="round";
   // Ground contact and cast shadow exactly beneath the old foot anchor.
   if(!o.seated){oval(c,1,21,11,3,"#05091080");oval(c,4,22,8,1.8,"#05091070");}else{oval(c,0,11,10,3,"#150c0b70");}
   if(o.appearance&&!o.npc&&!o.master&&!o.preview){c.beginPath();c.ellipse(0,21,8,2.8,0,0,Math.PI*2);c.strokeStyle="#e2c28e";c.lineWidth=.75;c.stroke();}
   if(side)c.scale(facing==="left"?-1:1,1);
   c.translate(0,-bob);
   const leg=(i,shift)=>{
     if(o.seated){const q=i*4.2;path(c,[['M',q-3,5],['L',q+3,5],['Q',i*8.3,8,i*9,15],['L',i*8.8,27],['L',i*4.6,27],['L',i*4.3,17],['Q',i*2.8,11,q-3,5],['Z']],grad(c,q-4,3,q+3,14,shade(l.coat,.65),"#1a2029"),"#131722");oval(c,i*6.7,27.4,3.5,1.8,"#14161c");line(c,i*6.5,12,i*7.5,15,shade(l.coat,.85),.65);return;}

     const lx=i*4.2,foot=lx+shift*.85;
     path(c,[['M',lx-3,7],['L',lx+2.8,7],['Q',foot+2.2,14,foot+2.5,19],['L',foot-2.5,19],['Q',lx-3.8,14,lx-3,7],['Z']],grad(c,lx-3,9,lx+3,17,shade(l.coat,.52),"#1a2029"),"#131722");
     oval(c,foot+.8,20,3.6,1.9,"#14161c");line(c,foot-.8,19,foot+2.2,19,"#66615b",.55);
   };leg(-1,step);leg(1,-step);if(o.seated){c.translate(0,0);c.scale(1,.84);}
   // Rear arm then structured long coat; front/bust details vary by direction.
   const arm=(i,shift)=>{
    path(c,[['M',i*7,-10],['Q',i*10,-9,i*11,-4],['L',i*11+shift,5],['Q',i*10+shift,7,i*8+shift,5],['L',i*8,-2],['L',i*6,-5],['Z']],grad(c,-11,-10,10,7,shade(l.coat,1.12),shade(l.coat,.57)),"#21252c");
    path(c,[['M',i*9.8+shift-1.3,4.8],['Q',i*9.8+shift+1.5,4.8,i*9.8+shift+1.5,6.8],['L',i*9.8+shift+.8,8.0],['Q',i*9.8+shift-.6,8.7,i*9.8+shift-1.3,7.2],['Z']],grad(c,i*9.8+shift-1,5,i*9.8+shift+2,8,shade(l.skin,1.1),shade(l.skin,.69)));line(c,i*9.8+shift-.3,6,i*9.8+shift+.4,7.5,shade(l.skin,.64),.24);
   };arm(-1,-step*.45);
   path(c,[['M',-6.8,-11],['Q',0,-13,6.8,-11],['Q',9.5,-9,8.5,-2],['L',10+step*.3,12.8],['Q',4,16,0,13.1],['Q',-5,15,-10-step*.3,13],['L',-7,-1],['Q',-9,-8,-6.8,-11],['Z']],grad(c,-10,-11,10,13,shade(l.coat,1.48),shade(l.coat,.55)),"#141b22");
   line(c,-7,-7,-8.5,10,shade(l.trim,.7),.6);
   for(let z=0;z<8;z++){const xx=-7+z*1.9;line(c,xx,1.5,xx+(z-3)*.35,12,shade(l.coat,z%2?1.11:.87),.23);}
   line(c,-6.8,-10,-7.7,-2,shade(l.coat,1.23),.45);line(c,6.3,-10,7.7,-2,shade(l.coat,.70),.4);line(c,-8,12.2,-1.2,13.3,shade(l.coat,.74),.45);line(c,1.2,13.1,8.4,12.5,shade(l.coat,.73),.45);
   if(!back){
     path(c,[['M',-3,-10],['L',0,-6],['L',3,-10],['L',2,1],['L',-1,1],['Z']],shade(l.trim,.8));
     path(c,[['M',-5.5,-10],['L',-1,-2],['L',-5,2],['L',-4,-6],['Z']],shade(l.coat,1.34));
     path(c,[['M',5.5,-10],['L',1,-3],['L',5,1],['L',4,-6],['Z']],shade(l.coat,.85));
     line(c,0,0,0,12,shade(l.coat,.5),.65);
     for(let j=0;j<3;j++)oval(c,1,1+j*4,.55,.55,shade(l.trim,.9));
     if(l.detail==="broche")oval(c,4,-5,.9,.9,l.embraced?(clanAcc[l.clan]||"#bca48b"):"#ddc395");
   }else{line(c,0,-10,0,12,shade(l.coat,.67),.7);line(c,-5,6,5,6,shade(l.trim,.65),.65);}
   arm(1,step*.45);if(o.seated){for(const i of [-1,1]){line(c,i*9,3,i*8,13,shade(l.coat,.8),3.6);oval(c,i*8,13,1.8,2.2,shade(l.skin,.92));}}
   if(l.detail==="bufanda"){path(c,[['M',-4,-12],['Q',0,-9,4,-12],['L',4,-8],['L',2,-7],['L',4,5],['L',.5,6],['L',-1,-7],['L',-4,-8],['Z']],l.embraced?(clanAcc[l.clan]||"#85505b"):"#85505b","#492d36");}
   // Head and haircut; antialiased silhouettes with subtle facet shading.
   oval(c,0,-11.4,2.2,1.8,shade(l.skin,.72));
   c.save();const headFacing=o.headFacing||facing,headSide=headFacing==="left"||headFacing==="right",headBack=headFacing==="up";if(side&&facing==="left")c.scale(-1,1);if(headSide&&headFacing==="left")c.scale(-1,1);c.translate(0,-11.8);c.scale(.87,.8);c.translate(0,11.8);
   if(l.hairStyle==="largo")path(c,[['M',-5.5,-21],['Q',0,-25,5.5,-21],['L',6,-10],['Q',3,-8,0,-10],['Q',-4,-8,-6,-10],['Z']],shade(l.hair,.8));
   if(l.hairStyle==="recogido")oval(c,-3.3,-21,3,2.7,shade(l.hair,.78));
   if(headBack){oval(c,0,-17.1,4.9,6.3,grad(c,-5,-23,4,-12,shade(l.hair,1.55),shade(l.hair,.62)));line(c,-2,-21,2,-14,shade(l.hair,1.32),.65);}
   else{
    const fx=headSide?1.6:0;
    oval(c,fx,-17,4.55,6.1,grad(c,-4,-21,4,-12,shade(l.skin,1.2),shade(l.skin,.71)));if(!headSide){path(c,[['M',-4.3,-17],['Q',-3.9,-13.9,-1.6,-12.4],['L',-2.8,-13],['Q',-4.8,-14.9,-4.3,-17],['Z']],shade(l.skin,.68));line(c,-1.2,-14.8,-.2,-13.8,shade(l.skin,1.18),.31);line(c,1.7,-15.0,3.0,-14.25,shade(l.skin,.88),.28);}
    oval(c,headSide?4.6:-4.2,-16.8,1.2,1.6,shade(l.skin,.85));if(!headSide)oval(c,4.2,-16.8,1.1,1.6,shade(l.skin,.75));
    path(c,[['M',-4.8,-16],['Q',-6,-22,0,-23.5],['Q',6,-23,5,-17.2],['Q',2,-20,-.5,-19.8],['Q',-2.7,-18.3,-4.8,-16],['Z']],grad(c,-5,-23,5,-16,shade(l.hair,1.65),shade(l.hair,.68)));
    for(let j=0;j<4;j++)line(c,-3.8+j*1.8,-21.1+(j%2)*.5,-2.2+j*1.4,-19.1+(j%3)*.3,shade(l.hair,1.25),.35);
    if(l.hairStyle==="largo"){path(c,[['M',-5.2,-19],['Q',-6.4,-12,-4.4,-8.5],['L',-3,-10],['L',-3.5,-18],['Z']],l.hair);if(!headSide)path(c,[['M',5,-19],['Q',7,-12,5,-9],['L',3.8,-10],['L',3.4,-18],['Z']],shade(l.hair,.8));}
    if(headSide){line(c,2.6,-17,4.2,-17,"#34303a",.7);oval(c,3.5,-16.8,.36,.42,"#161a22");path(c,[['M',4.7,-17],['L',6,-15.6],['L',4.4,-15.2]],shade(l.skin,.9));line(c,4,-13.8,4.8,-14,"#805e56",.45);}
    else{line(c,-2.7,-17,-1.2,-17,"#342a2c",.68);line(c,1.1,-17,2.4,-17,"#342a2c",.68);oval(c,-1.85,-16.65,.34,.42,"#202029");oval(c,1.85,-16.65,.34,.42,"#202029");line(c,-2.7,-18,-1.2,-18,shade(l.hair,1.1),.35);line(c,.9,-18,2.5,-18,shade(l.hair,1.1),.35);line(c,-.3,-16,.1,-14.7,shade(l.skin,.76),.55);line(c,-1,-13.6,1.2,-13.6,"#835c56",.55);if(l.detail==="lentes"){c.strokeStyle="#30343c";c.lineWidth=.7;c.strokeRect(-3.7,-18.8,3,2.5);c.strokeRect(.7,-18.8,3,2.5);line(c,-.7,-17.8,.7,-17.8,"#494952",.45);}}
   }
   c.restore();
   if(o.embraced&&l.clan==="Nosferatu")line(c,side?3:-2,-15,side?4:-1,-13,shade(l.skin,.6),.6);
   if(o.embraced&&l.detail!=="broche")oval(c,side?1.8:3.7,-5,.55,.55,clanAcc[l.clan]||"#b3a4a4");
   c.restore();return true;
 }
 function car(c,x,y,direction,color,variant="sedan"){
  if(!c?.ellipse||!c?.createLinearGradient||!c?.quadraticCurveTo)return false;
  color=valid(color,"#4c5865");c.save();c.translate(x,y);c.scale(direction<0?-1:1,1);
  const L=variant==="compact"?12:variant==="van"?17:variant==="service"?17:variant==="limo"?18:15,W=variant==="van"||variant==="service"?8:variant==="compact"?6.4:7;
  oval(c,0,W-.2,L+1,3.5,"#080c17a0");
  path(c,[['M',-L,-W*.53],['Q',-L+1,-W,-L+6,-W],['L',L-5,-W],['Q',L,-W,L,-W*.48],['L',L,W*.48],['Q',L,W,L-5,W],['L',-L+5,W],['Q',-L,W,-L,W*.48],['Z']],grad(c,-L,-W,L,W,shade(color,1.53),shade(color,.55)),"#1c232b",.7);
  if(variant==="van"){
   path(c,[['M',-L+3,-W+1.4],['L',L-6,-W+1.4],['L',L-6,W-1.4],['L',-L+3,W-1.4],['Z']],grad(c,-9,-6,12,7,shade(color,1.22),shade(color,.75)),"#303a46",.55);
   path(c,[['M',L-7,-W+1],['L',L-3,-W+2.5],['L',L-3,W-2.5],['L',L-7,W-1],['Z']],grad(c,7,-4,14,5,"#7893a1","#233244"),"#263648",.4);
   line(c,-L+4,-W+3,-L+4,W-3,shade(color,.65),.6);
  }else if(variant==="service"){
   c.fillStyle="#222b32";c.fillRect(-L+2,-W+1.7,L-1,W*2-3.4);
   for(let i=0;i<5;i++)line(c,-L+3+i*2.4,-W+2,-L+3+i*2.4,W-2,"#424b50",.4);
   path(c,[['M',1,-W+1.4],['L',L-6,-W+1.4],['L',L-3,-W+3],['L',L-3,W-3],['L',L-6,W-1.4],['L',1,W-1.4],['Z']],grad(c,1,-5,11,6,shade(color,1.55),"#34495a"),"#26333c",.6);
  }else{
   const rear=variant==="limo"?-10:variant==="compact"?-5.5:-6,front=variant==="limo"?10:variant==="compact"?6.7:9;
   path(c,[['M',rear,-W+2],['L',front-3,-W+2],['L',front,-3],['L',front,3],['L',front-3,W-2],['L',rear,W-2],['L',rear-2,3],['L',rear-2,-3],['Z']],grad(c,-7,-5,9,6,"#8397a2","#23374a"),"#192633",.55);
   path(c,[['M',rear+1,-W+3],['L',front-4,-W+3],['L',front-4,W-3],['L',rear+1,W-3],['Z']],shade(color,1.13),"#535d66",.4);
   if(variant==="taxi"){c.fillStyle="#d4bc7b";c.fillRect(-1.6,-2.6,3.2,5.2);line(c,-1.2,-1.5,1,-1.5,"#725a42",.5);}
   if(variant==="limo")line(c,-2,-W+1,-2,W-1,shade(color,.68),.4);
  }
  for(const z of [-W*.48,W*.48]){oval(c,L-.9,z,1.25,1.15,"#e6cf99");oval(c,-L+.8,z,.8,1,"#ae5355");}
  // Tyres and body seams create different silhouettes without changing vehicle lanes.
  for(const X of [-L+4,L-4])for(const Z of [-W-.1,W+.1]){c.fillStyle="#161a20";c.fillRect(X-2,Z-.55,4,1.1);}
  c.restore();return true;
 }
 return Object.freeze({draw,car,version:"noir-actors-01"});
})();