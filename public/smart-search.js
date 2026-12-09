(() => {
 const trigger=document.querySelector('.smart-search-trigger');if(!trigger)return;
 const platform=navigator.userAgentData?.platform || navigator.platform || navigator.userAgent;
 const modifier=/Mac/i.test(platform)?'⌘':'Ctrl';
 const searchKey = trigger.dataset.searchKey === 'k' ? 'k' : 'f';
 const shortcut=trigger.querySelector('kbd');if(shortcut)shortcut.textContent=modifier+' '+searchKey.toUpperCase();
 trigger.setAttribute('aria-keyshortcuts',(modifier==='⌘'?'Meta+':'Control+')+searchKey.toUpperCase());
 const header=document.querySelector('#main-header');const mobileHeader=document.querySelector('.site-header');const menu=document.querySelector('#menu-button');
 const mobile=window.matchMedia('(max-width:799px)');
 function placeTrigger(){if(mobile.matches&&mobileHeader&&menu)mobileHeader.insertBefore(trigger,menu);else header?.prepend(trigger);}
 placeTrigger();mobile.addEventListener('change',placeTrigger);
 const modal=document.createElement('dialog');modal.className='smart-search-modal';modal.setAttribute('aria-label','Smart Search');
 const close=document.createElement('button');close.type='button';close.className='smart-search-close';close.setAttribute('aria-label','Close Smart Search');
 const closeIcon=document.createElementNS('http://www.w3.org/2000/svg','svg');closeIcon.setAttribute('viewBox','0 0 24 24');closeIcon.setAttribute('aria-hidden','true');closeIcon.setAttribute('focusable','false');
 const closePath=document.createElementNS('http://www.w3.org/2000/svg','path');closePath.setAttribute('d','M6 6l12 12M18 6L6 18');closePath.setAttribute('fill','none');closePath.setAttribute('stroke','currentColor');closePath.setAttribute('stroke-width','2');closePath.setAttribute('stroke-linecap','round');closeIcon.append(closePath);close.append(closeIcon);
 const frame=document.createElement('iframe');frame.title=trigger.dataset.searchTitle || 'Search course materials';frame.className='smart-search-frame';
 modal.append(close,frame);document.body.append(modal);
 let returnFocus;
 const appURL = new URL(trigger.dataset.searchUrl, location.href);
 const pageFind = trigger.dataset.pageFind === 'true';
 if (searchKey === 'k') appURL.searchParams.set('search-key', searchKey);
 if(pageFind)appURL.searchParams.set('page-find','1');
 const appOrigin = appURL.origin;
 const root = document.documentElement;
 const readingColors = ['bg', 'ink', 'muted', 'border', 'hover', 'accent', 'selected'];
 function syncReadingSettings() {
   if (!frame.src || !frame.contentWindow) return;
   const styles = getComputedStyle(root);
   const colors = Object.fromEntries(readingColors.map(name => [name, styles.getPropertyValue(`--reading-${name}`).trim()]));
   frame.contentWindow.postMessage({
     type: 'course-search-font',
     fontFamily: getComputedStyle(document.body).fontFamily,
     appearance: root.dataset.readingAppearance,
     colors,
   }, appOrigin);
 }
 const focusSearch=()=>{syncReadingSettings();frame.contentWindow?.postMessage({type:'course-search-focus'},appOrigin);};
 new MutationObserver(syncReadingSettings).observe(root, {
   attributes: true,
   attributeFilter: ['class', 'data-reading-appearance'],
 });
 function open(){if(!frame.src)frame.src=appURL.href;if(!modal.open){returnFocus=document.activeElement;modal.showModal();document.body.classList.add('smart-search-open');}focusSearch();}
 function dismiss(){if(modal.open)modal.close();}
 close.addEventListener('click',dismiss);trigger.addEventListener('click',open);
 frame.addEventListener('load',focusSearch);
 modal.addEventListener('click',event=>{if(event.target===modal){const r=modal.getBoundingClientRect();if(event.clientX<r.left||event.clientX>r.right||event.clientY<r.top||event.clientY>r.bottom)dismiss();}});
 modal.addEventListener('close',()=>{document.body.classList.remove('smart-search-open');returnFocus?.focus();});
 document.addEventListener('keydown', event => {
   if (!(event.metaKey || event.ctrlKey) || event.altKey || event.shiftKey) return;
   const key = event.key.toLowerCase();
   if (key === 'f' && pageFind && modal.open) {
     if (event.repeat) event.preventDefault();
     else dismiss();
   } else if (key === searchKey) {
     event.preventDefault();
     if (!event.repeat) open();
   }
 });
 window.addEventListener('message',event=>{if(event.origin!==appOrigin||event.source!==frame.contentWindow)return;if(event.data?.type==='course-search-close'||(pageFind&&event.data?.type==='course-search-page-find'))dismiss();if(event.data?.type==='course-search-focus-parent')open();if(event.data?.type==='course-search-font-request'){if(modal.open)focusSearch();else syncReadingSettings();}});
})();
