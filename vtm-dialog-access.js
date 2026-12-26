/* Focus management for modal overlays. Independent of game state and renderer. */
(function () {
 "use strict";
 const doc=document;
 const selector='[role="dialog"][aria-modal="true"]';
 const focusables='button:not([disabled]),a[href],input:not([disabled]):not([type="hidden"]),select:not([disabled]),textarea:not([disabled]),[tabindex]:not([tabindex="-1"]),[contenteditable="true"]';
 const shown=e=>!!e&&e.isConnected&&!e.closest('.hidden,[hidden],[inert],[aria-hidden="true"]')&&e.getClientRects().length>0;
 const controls=modal=>Array.from(modal.querySelectorAll(focusables)).filter(shown);
 let active=null,origin=null,lastOutside=null;
 const focus=e=>{if(shown(e))e.focus({preventScroll:true});};
 function first(modal){
  const headingId=modal.getAttribute("aria-labelledby"),heading=headingId&&doc.getElementById(headingId);
  if(heading&&shown(heading)){
   if(!heading.hasAttribute("tabindex"))heading.setAttribute("tabindex","-1");
   focus(heading);return;
  }
  const items=controls(modal);
  if(items.length)focus(items[0]);
  else{if(!modal.hasAttribute("tabindex"))modal.setAttribute("tabindex","-1");focus(modal);}
 }
 function synchronize(){
  const open=Array.from(doc.querySelectorAll(selector)).filter(shown);
  const next=open.at(-1)||null;
  if(next!==active){
   const old=active;
   if(!old&&next)origin=next.contains(doc.activeElement)?lastOutside:doc.activeElement;
   active=next;
   if(next){first(next);return;}
   if(origin&&origin!==doc.body&&shown(origin))focus(origin);
   else focus(doc.getElementById("world"));
   origin=null;return;
  }
  // A dialogue can replace the selected option and reopen in the same task.
  if(active&&!active.contains(doc.activeElement))first(active);
 }
 function trap(event){
  if(event.key!=="Tab"||!active||!shown(active))return;
  const items=controls(active),current=doc.activeElement,index=items.indexOf(current);
  if(!items.length){event.preventDefault();first(active);return;}
  if(index<0||(event.shiftKey&&index===0)||(!event.shiftKey&&index===items.length-1)){
   event.preventDefault();(event.shiftKey?items.at(-1):items[0]).focus();
  }
 }
 function bind(){
  for(const [id,symbol,label,aria] of [["actionsBtn","✦","Acciones","Acciones de la ficha"],["ep-open","▤","Exped.","Expediente Elizabeth Parker"]]){
   const button=doc.getElementById(id);if(button){button.dataset.mobileSymbol=symbol;button.dataset.mobileLabel=label;button.setAttribute("aria-label",aria);}
  }
  const modals=doc.querySelectorAll(selector);
  if(!modals.length)return;
  const observer=new MutationObserver(synchronize);
  for(const modal of modals){
   observer.observe(modal,{attributes:true,attributeFilter:["class","hidden","aria-hidden"],childList:true,subtree:true});
   if(modal.parentElement)observer.observe(modal.parentElement,{attributes:true,attributeFilter:["class","hidden","aria-hidden"]});
  }
  doc.addEventListener("keydown",trap,true);
  doc.addEventListener("focusin",e=>{
   if(active&&shown(active)&&!active.contains(e.target))first(active);
   else if(!e.target.closest?.(selector))lastOutside=e.target;
  });
  synchronize();
 }
 if(doc.readyState==="loading")doc.addEventListener("DOMContentLoaded",bind,{once:true});else bind();
})();
