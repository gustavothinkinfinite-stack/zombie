"use strict";
/* Cuaderno Nocturno: presentation only. Groups the exact DOM nodes already
 * produced by journalModal, keeping every original string and listener.
 * No storage, rule calculation, new evidence, or state mutation. */
window.VTM_NOTEBOOK=(()=>{
 const memory=new WeakMap(),diagnostics=new WeakMap(),keyHandlers=new WeakMap();
 const doc=()=>document;
 const el=(tag,cls,text)=>{const e=doc().createElement(tag);if(cls)e.className=cls;if(text!=null)e.textContent=String(text);return e;};
 const numeric=v=>Number.isFinite(v)&&v>=0;
 const stateName=s=>["active","available","closed","reported","review"].includes(s)?s:"active";
 const scopeName={consented:"Consentimiento explícito",document:"Documento",public:"Referencia pública"};
 const originalTag="data-notebook-original";
 function copyMeta(input){
  const m=input||{},sources=Array.isArray(m.sources)?m.sources.filter(s=>s&&typeof s.label==="string").map(s=>({label:s.label,verified:s.verified===true,scope:s.verified===true?scopeName[s.scope]||null:null,known:s.verified===true&&typeof s.known==="string"?s.known:null})):null;
  return {title:String(m.title||"Expediente"),kind:String(m.kind||"Registro de investigación"),state:stateName(m.state),status:String(m.status||"En consulta"),count:numeric(m.count)?m.count:null,target:numeric(m.target)&&m.target>0?m.target:null,unit:String(m.unit||"fuentes"),optional:numeric(m.optional)?m.optional:0,closure:typeof m.closure==="string"?m.closure:null,summary:typeof m.summary==="string"?m.summary:null,sources};
 }
 function collect(root,owner){
  if(!root||!root.appendChild)return null;
  const marks=[];
  const mark=(id,title)=>marks.push({index:root.childNodes.length,type:"diary",id:String(id),title:String(title)});
  const caseMark=(id,meta,title)=>marks.push({index:root.childNodes.length,type:"case",id:String(id),meta:meta?copyMeta(meta):null,title:meta?.title||title||"Continuación"});
  function finish(){
   const originals=Array.from(root.childNodes);
   if(!originals.length)return false;
   const card=root.closest?.(".dialog-card"),heading=doc().getElementById("journalTitle"),eyebrow=card?.querySelector(":scope > .eyebrow"),oldHeading="El precio de la sangre",oldEyebrow="DIARIO";
   let restored=false;
   function restore(){
    if(restored)return false;restored=true;
    // Preserve exact original order and references, even if mount partially failed.
    root.replaceChildren(...originals);for(const n of originals)if(n.nodeType===1)n.removeAttribute(originalTag);
    card?.classList.remove("notebook-mounted");if(card&&keyHandlers.has(card)){card.removeEventListener("keydown",keyHandlers.get(card));keyHandlers.delete(card);}if(heading&&oldHeading!=null)heading.textContent=oldHeading;if(eyebrow&&oldEyebrow!=null)eyebrow.textContent=oldEyebrow;
    diagnostics.delete(root);return false;
   }
   try{
    const valid=[{index:0,type:"diary",id:"inicio",title:"Esta noche"},...marks];
    const groups=[],caseMap=new Map();
    for(let i=0;i<valid.length;i++){
     const rec=valid[i],start=Math.max(0,rec.index|0),end=i+1<valid.length?valid[i+1].index:originals.length;
     if(end<=start)continue;
     const nodes=originals.slice(start,end);
     const group={...rec,nodes,section:el("section","nb-group")};
     if(rec.type==="case"){
      let existing=caseMap.get(rec.id);
      if(!existing){existing={id:rec.id,meta:rec.meta||copyMeta({title:rec.title}),groups:[]};caseMap.set(rec.id,existing);}
      else if(rec.meta)existing.meta=rec.meta;
      existing.groups.push(group);group.section.classList.add("nb-case-group");group.section.dataset.caseId=rec.id;
     }
     group.section.dataset.notebookGroup=rec.id;
     if(rec.type==="diary"||!rec.meta)group.section.appendChild(el("h3","nb-group-title",rec.title));
     for(const n of nodes){if(n.nodeType===1)n.setAttribute(originalTag,"true");group.section.appendChild(n);}
     groups.push(group);
    }
    if(groups.flatMap(g=>g.nodes).length!==originals.length)throw Error("Notebook grouping incomplete");
    const rank=c=>c.meta.state==="closed"?5:c.meta.state==="review"?4:c.meta.state==="available"?3:c.meta.state==="reported"||c.meta.count>0?0:c.meta.count==null?1:2;const allCases=Array.from(caseMap.values()).map((c,i)=>({c,i})).sort((a,b)=>rank(a.c)-rank(b.c)||a.i-b.i).map(x=>x.c);
    let pref=memory.get(root);if(!pref||pref.owner!==owner)pref={owner,tab:"diary",selected:null,filter:"all"};
    if(!allCases.some(c=>c.id===pref.selected))pref.selected=allCases[0]?.id||null;
    if(!allCases.length&&pref.tab==="cases")pref.tab="diary";const selectedState=allCases.find(c=>c.id===pref.selected)?.meta.state;if(pref.filter!=="all"&&((pref.filter==="closed")!==(selectedState==="closed")))pref.filter="all";memory.set(root,pref);
    const shell=el("div","nb-shell"),tabs=el("div","nb-tabs"),body=el("div","nb-body"),rail=el("aside","nb-rail"),content=el("div","nb-content"),intro=el("div","nb-intro"),records=el("div","nb-records"),live=el("p","nb-sr");
    shell.id="notebookShell";tabs.setAttribute("role","tablist");tabs.setAttribute("aria-label","Secciones del cuaderno");
    content.id="notebookPanel";content.setAttribute("role","tabpanel");content.tabIndex=0;records.id="notebookRecords";
    live.setAttribute("role","status");live.setAttribute("aria-live","polite");
    const entry=el("div","nb-case-index");entry.id="notebookCaseIndex";
    const filter=el("div","nb-filter"),compact=el("label","nb-compact"),select=el("select","nb-filter-select");
    select.id="notebookCompactFilter";select.setAttribute("aria-label","Filtrar expedientes");
    compact.append(el("span","nb-sr","Filtrar expedientes por estado"),select);
    const states=[["all","Todos"],["active","Abiertos"],["closed","Cerrados"]];
    const filtered=()=>allCases.filter(c=>pref.filter==="all"||(pref.filter==="closed"?c.meta.state==="closed":c.meta.state!=="closed"));
    const filterButtons=[];
    for(const [id,label] of states){
     const count=id==="all"?allCases.length:allCases.filter(c=>id==="closed"?c.meta.state==="closed":c.meta.state!=="closed").length;
     const b=el("button","nb-filter-btn",label+" "+count);b.type="button";b.dataset.filter=id;b.setAttribute("aria-pressed",String(pref.filter===id));b.addEventListener("click",()=>setFilter(id));filterButtons.push(b);filter.appendChild(b);
     const option=el("option",null,label+" · "+count);option.value=id;select.appendChild(option);
    }
    select.value=pref.filter;select.addEventListener("change",()=>setFilter(select.value));
    rail.append(el("h3","nb-rail-title","Expedientes"),el("p","nb-rail-note","El registro no es una acusación."),filter,compact,entry);
    for(const g of groups)records.appendChild(g.section);
    content.append(intro,records);body.append(rail,content);shell.append(tabs,body,live);
    root.replaceChildren(shell);card?.classList.add("notebook-mounted");if(card){if(keyHandlers.has(card))card.removeEventListener("keydown",keyHandlers.get(card));const handler=ev=>{if(ev.key==="Escape"){ev.preventDefault();ev.stopPropagation();doc().getElementById("journalClose")?.click();}};keyHandlers.set(card,handler);card.addEventListener("keydown",handler);}
    if(heading)heading.textContent="Cuaderno nocturno";if(eyebrow)eyebrow.textContent="ARCHIVO PERSONAL";
    const tabsDefs=[["diary","Diario"],["cases","Expedientes"],["archive","Registro completo"]];
    const tabButtons=tabsDefs.map(([id,label],i)=>{
     const b=el("button","nb-tab",label);b.id="nbTab-"+id;b.type="button";b.setAttribute("role","tab");b.setAttribute("aria-controls","notebookPanel");
     b.addEventListener("click",()=>switchTab(id));
     b.addEventListener("keydown",ev=>{const keys=["ArrowRight","ArrowLeft","Home","End"];if(!keys.includes(ev.key))return;ev.preventDefault();ev.stopPropagation();const ni=ev.key==="Home"?0:ev.key==="End"?tabsDefs.length-1:(i+(ev.key==="ArrowRight"?1:-1)+tabsDefs.length)%tabsDefs.length;switchTab(tabsDefs[ni][0]);tabButtons[ni].focus();});
     tabs.appendChild(b);return b;
    });
    const legacyBtn=el("button","nb-legacy-link","Vista original");legacyBtn.type="button";legacyBtn.addEventListener("click",restore);
    function setFilter(id){pref.filter=id;select.value=id;for(const b of filterButtons)b.setAttribute("aria-pressed",String(b.dataset.filter===id));if(!filtered().some(c=>c.id===pref.selected))pref.selected=filtered()[0]?.id||null;renderIndex();render();}
    function selectCase(id,focus=false){pref.selected=id;renderIndex();render();if(focus)Array.from(entry.children).find(b=>b.dataset.caseId===id)?.focus({preventScroll:true});}
    function indexVisibility(){const selected=Array.from(entry.children).find(b=>b.dataset.caseId===pref.selected);if(!selected||!entry.clientHeight)return;const a=entry.getBoundingClientRect(),b=selected.getBoundingClientRect();if(b.bottom>a.bottom)entry.scrollTop+=b.bottom-a.bottom;if(b.top<a.top)entry.scrollTop+=b.top-a.top;}
    function renderIndex(){
     entry.replaceChildren();
     for(const c of filtered()){
      const m=c.meta,button=el("button","nb-case-select");button.type="button";button.dataset.caseId=c.id;button.dataset.caseState=m.state;button.setAttribute("aria-current",String(c.id===pref.selected));
      const title=el("strong",null,m.title),num=el("span","nb-case-count",m.count==null?"":m.target==null?String(m.count):m.count+"/"+m.target);
      const small=el("small");small.append(el("span","nb-case-kind",m.kind),el("span","nb-kind-sep"," · "),el("span","nb-case-status",m.status));
      button.append(title,num,small);button.setAttribute("aria-label",[m.title,m.kind,m.status,m.count==null?"":m.count+(m.target==null?"":"/"+m.target)+" "+m.unit].filter(Boolean).join(" · "));
      button.addEventListener("click",()=>selectCase(c.id,true));entry.appendChild(button);
     }
     if(!filtered().length)entry.appendChild(el("p","nb-rail-note","No hay expedientes en este filtro."));
     indexVisibility();
    }
    function buildHeader(c){
     const m=c.meta,top=el("div","nb-case-top");top.append(el("span","nb-kicker",m.kind),el("span","nb-pill nb-"+m.state,m.status));intro.append(top,el("h3","nb-case-title",m.title));
     if(m.count!=null||m.closure||m.summary){
      const cover=el("div","nb-cover"),copy=el("div","nb-cover-copy");
      copy.appendChild(el("div","nb-kicker",m.closure?"Registro de cierre":"Progreso"));
      if(m.closure)copy.appendChild(el("h4",null,m.closure));else if(!m.summary)copy.appendChild(el("p",null,m.status));if(m.summary)copy.appendChild(el("p",null,m.summary));
      if(m.count!=null&&m.target!=null){const track=el("div","nb-track");track.setAttribute("role","progressbar");track.setAttribute("aria-label",m.unit);track.setAttribute("aria-valuemin","0");track.setAttribute("aria-valuemax",String(m.target));track.setAttribute("aria-valuenow",String(Math.min(m.count,m.target)));const fill=el("span");fill.style.width=Math.min(100,m.count/m.target*100)+"%";track.appendChild(fill);copy.appendChild(track);}
      cover.appendChild(copy);if(m.count!=null){const metric=el("div","nb-metric");metric.append(el("strong",null,m.count+(m.target!=null?" / "+m.target:"")),el("small",null,m.unit));if(m.optional)metric.appendChild(el("small",null,"+"+m.optional+" opcional"));cover.appendChild(metric);}intro.appendChild(cover);
     }
     if(m.sources?.length){
      const sources=el("section","nb-sources");sources.appendChild(el("h4","nb-group-title","Fuentes y referencias"));
      for(const s of m.sources){
       if(s.verified&&s.known){
        const detail=el("details","nb-source"),summary=el("summary");summary.tabIndex=0;summary.append(el("span","nb-check","✓"),el("b",null,s.label),el("small",null,["Verificada",s.scope].filter(Boolean).join(" · ")));detail.append(summary,el("p",null,s.known));sources.appendChild(detail);
       }else{
        const item=el("div","nb-source nb-source-static");item.append(el("span","nb-check",s.verified?"✓":"○"),el("b",null,s.label),el("small",null,s.verified?"Verificada":"Pendiente"));sources.appendChild(item);
       }
      }
      intro.appendChild(sources);
     }
    }
    function render(){
     for(const [i,b] of tabButtons.entries()){const on=tabsDefs[i][0]===pref.tab;b.setAttribute("aria-selected",String(on));b.tabIndex=on?0:-1;}
     content.setAttribute("aria-labelledby","nbTab-"+pref.tab);intro.replaceChildren();body.classList.toggle("nb-case-mode",pref.tab==="cases");body.classList.toggle("nb-diary-mode",pref.tab==="diary");body.classList.toggle("nb-archive-mode",pref.tab==="archive");rail.hidden=pref.tab!=="cases";
     for(const g of groups){g.section.hidden=pref.tab==="diary"?g.type!=="diary":pref.tab==="cases"?g.type!=="case"||g.id!==pref.selected:false;}
     if(pref.tab==="diary"){intro.append(el("div","nb-kicker","Noche en curso"),el("h3","nb-case-title","El precio de la sangre"));}
     else if(pref.tab==="archive"){intro.append(el("h3","nb-case-title","Registro completo"),el("p","nb-rail-note","Todos los textos y acciones originales, en el orden del registro. Si necesitás el formato anterior podés volver a la vista original."),legacyBtn);}
     else{const c=allCases.find(c=>c.id===pref.selected);if(c)buildHeader(c);else intro.append(el("h3","nb-case-title","Sin expedientes en este filtro"));}
     content.scrollTop=0;indexVisibility();if(typeof requestAnimationFrame==="function")requestAnimationFrame(()=>{if(shell.isConnected)indexVisibility()});live.textContent=pref.tab==="cases"?(allCases.find(c=>c.id===pref.selected)?.meta.title||"Sin expedientes"):tabsDefs.find(t=>t[0]===pref.tab)[1];
    }
    function switchTab(id){pref.tab=id;if(id==="cases"){renderIndex();}render();}
    diagnostics.set(root,{total:originals.length,groups:groups.map(g=>({id:g.id,type:g.type,count:g.nodes.length})),cases:allCases.map(c=>({id:c.id,state:c.meta.state,status:c.meta.status})),get mode(){return pref.tab}});
    renderIndex();render();return true;
   }catch(error){console.warn("Notebook fallback:",error);return restore();}
  }
  return Object.freeze({mark,case:caseMark,finish});
 }
 function snapshot(root){const d=diagnostics.get(root);return d?{total:d.total,mode:d.mode,groups:d.groups.map(g=>({...g})),cases:d.cases.map(c=>({...c}))}:null;}
 return Object.freeze({collect,snapshot});
})();
