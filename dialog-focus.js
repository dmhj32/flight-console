// Keyboard and focus handling for the existing overlays.
let returnControl;
function openDialogFocus(overlay) {
  returnControl=document.activeElement;
  for(const el of document.querySelectorAll('body > header,body > main,body > footer'))el.inert=true;
  overlay.querySelector('button')?.focus({preventScroll:true});
  overlay.firstElementChild.scrollTop=0;
}
function restoreDialogFocus() {
  for(const el of document.querySelectorAll('body > header,body > main,body > footer'))el.inert=false;
  if(returnControl?.isConnected)returnControl.focus({preventScroll:true});
  returnControl=null;
}
document.addEventListener('keydown',e=>{
  const overlay=document.querySelector('[role="dialog"]:not(.hidden)');
  if(!overlay)return;
  if(e.key==='Escape'){e.preventDefault();closeModal(overlay.id);return}
  if(e.key!=='Tab')return;
  const items=Array.from(overlay.querySelectorAll('button:not([disabled]),input:not([disabled]),a[href]')).filter(el=>el.getClientRects().length);
  if(!items.length)return;
  const first=items[0],last=items[items.length-1];
  if(e.shiftKey&&document.activeElement===first){e.preventDefault();last.focus()}
  else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first.focus()}
});
