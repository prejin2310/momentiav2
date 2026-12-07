(async () => {
  const sleep = ms => new Promise(r => setTimeout(r,ms));
  for(let i=0;i<60&&!document.querySelector('.studio-toolbar-actions');i++) await sleep(100);
  const welcome=document.querySelector('.studio-guide-welcome');
  [...(welcome?.querySelectorAll('button') ?? [])].find(b=>b.textContent.includes('Explore on my own'))?.click();
  const drafts=[...document.querySelectorAll('.studio-toolbar-actions button')].find(b=>b.textContent.trim()==='Drafts');
  if(!drafts) return {status:'FAIL',reason:'Drafts button unavailable'};
  drafts.click();
  for(let i=0;i<60&&!document.querySelector('.studio-drafts-modal[open]');i++) await sleep(100);
  await sleep(300);
  const modal=document.querySelector('.studio-drafts-modal[open]');
  if(!modal) return {status:'FAIL',reason:'Draft dialog unavailable'};
  const bounds=modal.getBoundingClientRect();
  const checks={withinViewport:bounds.left>=0&&bounds.right<=innerWidth,
    noHorizontalOverflow:modal.scrollWidth<=modal.clientWidth+1,
    privacyCopy:modal.textContent.includes('Your moments. Your privacy.'),
    clearingWarning:modal.textContent.includes('Clearing your browser'),
    nativeDialog:modal instanceof HTMLDialogElement,
    activeDeleteProtected:[...modal.querySelectorAll('[data-current] .studio-draft-delete')].every(b=>b.disabled),
    touchTargets:[...modal.querySelectorAll('button')].filter(b=>!b.disabled).every(b=>b.getBoundingClientRect().height>=44)};
  return {status:Object.values(checks).every(Boolean)?'PASS':'FAIL',width:innerWidth,checks,
    rows:modal.querySelectorAll('.studio-draft-row').length, cssSnapshot:btoa(unescape(encodeURIComponent([...document.styleSheets].flatMap(sheet=>{try{return [...sheet.cssRules].map(rule=>rule.cssText)}catch{return []}}).join(String.fromCharCode(10))))), snapshot:btoa(unescape(encodeURIComponent(document.documentElement.outerHTML)))};
})()
