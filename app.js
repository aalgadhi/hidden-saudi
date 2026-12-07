'use strict';
(() => {
  const experiences = window.HIDDEN_SAUDI_EXPERIENCES || [];
  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
  const icon = name => `<svg aria-hidden="true"><use href="#i-${name}"/></svg>`;
  const escape = value => String(value ?? '').replace(/[&<>"']/g, char => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
  const money = value => new Intl.NumberFormat('en-SA',{maximumFractionDigits:0}).format(value);
  const today = () => {
    const parts = new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Riyadh',year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(new Date());
    const get = type => parts.find(p => p.type === type).value;
    return `${get('year')}-${get('month')}-${get('day')}`;
  };
  const prettyDate = date => date ? new Intl.DateTimeFormat('en-GB',{day:'numeric',month:'long',year:'numeric',timeZone:'UTC'}).format(new Date(`${date}T12:00:00Z`)) : 'Choose a date';
  const find = id => experiences.find(e => e.id === id);
  let saved = new Set();
  let storageAvailable = true;
  try { const data=JSON.parse(localStorage.getItem('hidden-saudi-saved') || '[]'); if(Array.isArray(data)) saved=new Set(data.filter(id=>find(id))); } catch { storageAvailable=false; }
  let theme='all',duration='all',sort='recommended',booking=null,toastTimer,previousFocus;
  const config=window.HIDDEN_SAUDI_CONFIG || {};
  let endpoint='';
  try { if(config.bookingEndpoint && new URL(config.bookingEndpoint).protocol==='https:') endpoint=config.bookingEndpoint; } catch { /* Keep preview mode for an invalid endpoint. */ }
  function toast(message) { const el=$('#toast');el.textContent=message;el.classList.add('visible');clearTimeout(toastTimer);toastTimer=setTimeout(()=>el.classList.remove('visible'),2800); }
  function openDialog(id) { const dialog=$(`#${id}`); previousFocus=document.activeElement;$$('dialog[open]').forEach(d=>d.close());dialog.showModal();dialog.scrollTop=0;document.body.classList.add('dialog-open'); }
  function closeDialog(dialog) { dialog.close();document.body.classList.remove('dialog-open');if(previousFocus?.isConnected) previousFocus.focus({preventScroll:true}); }
  $$('dialog').forEach(dialog=>{
    dialog.addEventListener('click',event=>{if(event.target===dialog){if(dialog.id==='booking-dialog'&&booking?.submitting)return;const box=dialog.getBoundingClientRect();if(event.clientX<box.left||event.clientX>box.right||event.clientY<box.top||event.clientY>box.bottom)closeDialog(dialog);}});
    dialog.addEventListener('close',()=>{if(!document.querySelector('dialog[open]'))document.body.classList.remove('dialog-open');});
    dialog.addEventListener('cancel',event=>{if(booking?.submitting&&dialog.id==='booking-dialog')event.preventDefault();});
  });
  function updateSavedUI() {
    $('#saved-count').textContent=saved.size;
    $('#saved-trigger').setAttribute('aria-label',`Open saved experiences, ${saved.size} saved`);
    $$('[data-save]').forEach(button=>{const active=saved.has(button.dataset.save);button.classList.toggle('is-saved',active);button.setAttribute('aria-pressed',String(active));button.setAttribute('aria-label',`${active?'Unsave':'Save'} ${find(button.dataset.save)?.title || 'experience'}`);});
  }
  function toggleSave(id) {
    if(!find(id))return;
    saved.has(id)?saved.delete(id):saved.add(id);
    try {localStorage.setItem('hidden-saudi-saved',JSON.stringify([...saved]));}catch{storageAvailable=false;}
    updateSavedUI();renderSaved();toast(saved.has(id)?(storageAvailable?'Added to your little list':'Saved for this visit; browser storage is unavailable'):'Removed from your little list');
  }
  function card(e) {
    return `<article class="experience-card"><div class="card-visual"><button class="card-image-button" data-detail="${e.id}" aria-label="Explore ${e.title}"><img class="${e.imageClass}" src="./assets/${e.image}" alt="${e.alt}" width="800" height="650" loading="lazy"></button><span class="card-badge ${e.id==='diriyah'?'signature':''}">${e.tag}</span><button class="save-button ${saved.has(e.id)?'is-saved':''}" data-save="${e.id}" aria-label="Save ${e.title}" aria-pressed="${saved.has(e.id)}">${icon('heart')}</button><span class="card-location">${icon('pin')}${e.location}</span></div><div class="card-body"><div class="card-category"><span>${e.category}</span><span class="card-arabic" lang="ar" dir="rtl">${escape(e.arabic)}</span></div><h3 class="card-title"><button data-detail="${e.id}">${e.title}</button></h3><p class="card-description">${e.short}</p><div class="card-meta"><span>${icon('clock')}${e.hours} hours</span><span>${icon('people')}Up to ${e.group} guests</span><span>${e.id==='diriyah'?'Pilot itinerary':'Concept'}</span></div><div class="card-bottom"><span class="card-price"><span class="currency">SAR</span> ${money(e.price)} <small>/ guest</small></span><button class="card-action" data-detail="${e.id}" aria-label="View ${e.title}">Discover experience</button></div></div></article>`;
  }
  function renderExperiences() {
    let filtered=experiences.filter(e=>(theme==='all'||e.theme===theme)&&(duration==='all'||(duration==='short'?e.hours<=3:e.hours>=4)));
    if(sort==='price-low')filtered.sort((a,b)=>a.price-b.price);
    if(sort==='price-high')filtered.sort((a,b)=>b.price-a.price);
    if(sort==='duration')filtered.sort((a,b)=>a.hours-b.hours);
    $('#experience-grid').innerHTML=filtered.map(card).join('');
    $('#empty-state').hidden=filtered.length>0;
    $('#result-count').textContent=`${filtered.length} ${filtered.length===1?'way':'ways'} to discover something new`;
    $$('.theme-tab').forEach(tab=>{const active=tab.dataset.theme===theme;tab.classList.toggle('active',active);tab.setAttribute('aria-pressed',String(active));});
    $('#search-theme').value=theme;$('#search-duration').value=duration;updateSavedUI();
  }
  function renderSaved() {
    const list=[...saved].map(find).filter(Boolean);
    $('#saved-list').innerHTML=list.length?list.map(e=>`<article class="saved-item"><img src="./assets/${e.image}" alt="${e.alt}" width="90" height="90"><div><h3>${e.title}</h3><p>${e.hours} hours · SAR ${money(e.price)} / guest</p><button class="card-action" data-detail="${e.id}">Explore experience</button></div><button class="remove-saved" data-save="${e.id}" aria-label="Remove ${e.title} from saved">${icon('close')}</button></article>`).join(''):`<div class="saved-empty">${icon('heart')}<h3>Every good journey starts somewhere.</h3><p>Tap the heart on an experience and keep your favorite ideas here.</p><button class="button" data-browse>Explore experiences</button></div>`;
  }
  function openDetails(id) {
    const e=find(id);if(!e)return;
    $('#detail-content').innerHTML=`<div class="detail-hero"><img src="./assets/${e.image}" alt="${e.alt}"><span>${icon('pin')}${e.location}</span></div><div class="detail-body"><div class="detail-title-row"><div><p class="eyebrow">${e.category} · ${e.id==='diriyah'?'Proposed pilot':'Concept experience'}</p><p class="detail-arabic" lang="ar" dir="rtl">${escape(e.arabic)}</p><h2 id="detail-title">${e.title}</h2></div><div class="card-price"><span><small>SAR</small> ${money(e.price)}</span><small>per guest · sample price</small></div></div><div class="detail-meta"><span>${icon('clock')}${e.hours} hours</span><span>${icon('people')}Up to ${e.group} guests</span><span>${icon('compass')}Arabic or English</span></div><p class="detail-description">${e.description}</p><aside class="cultural-note"><span class="cultural-note-arabic" lang="ar" dir="rtl">من حكاياتنا</span><div><h3>${escape(e.cultureTitle)}</h3><p>${escape(e.culture)}</p></div></aside><div class="detail-columns"><div><h3>A little look at your day</h3><ol class="mini-itinerary">${e.itinerary.map(([title,text])=>`<li><strong>${title}</strong>${text}</li>`).join('')}</ol></div><div><h3>Thoughtfully included</h3><ul class="includes-list">${e.includes.map(text=>`<li>${icon('check')}${text}</li>`).join('')}</ul></div></div><div class="detail-bottom"><p>${e.note}</p><button class="button" data-book="${e.id}">${endpoint?'Request this experience':'Plan this experience'}</button></div></div>`;
    openDialog('experience-dialog');
  }
  function startBooking(id) {
    if(!find(id))return;
    booking={id,step:1,date:'',guests:2,language:'English',name:'',email:'',hotel:'',notes:'',consent:false,submitting:false,requestId:globalThis.crypto?.randomUUID?.()||`request-${Date.now()}`};
    renderBooking();openDialog('booking-dialog');
  }
  function bookingSummary(e) {
    return `<aside class="booking-side"><img src="./assets/${e.image}" alt="${e.alt}"><h3>${e.title}</h3><div class="summary-row"><span>Duration</span><span>${e.hours} hours</span></div><div class="summary-row"><span>Guests</span><span>${booking.guests}</span></div><div class="summary-row"><span>Guide</span><span>${escape(booking.language)}</span></div><hr><div class="summary-row"><span>SAR ${money(e.price)} × ${booking.guests}</span><span>SAR ${money(e.price*booking.guests)}</span></div><div class="summary-row summary-total"><span>Sample total</span><span>SAR ${money(e.price*booking.guests)}</span></div><p>${e.id==='diriyah'?'Sample price includes VAT.':'Illustrative pricing; final taxes and inclusions are unconfirmed.'} ${endpoint?'Availability and final price must be confirmed.':'No payment. No reservation.'}</p></aside>`;
  }
  function reviewRows(e) {
    return [['Experience',e.title],['Preferred date',prettyDate(booking.date)],['Group',`${booking.guests} guests`],['Guide language',booking.language],['Name',booking.name],['Email',booking.email],['Hotel / pickup',booking.hotel||'To be arranged'],...(booking.notes?[['Your notes',booking.notes]]:[]),['Sample total',`SAR ${money(e.price*booking.guests)}`]].map(([key,value])=>`<div><dt>${key}</dt><dd>${escape(value)}</dd></div>`).join('');
  }
  function renderBooking(focus=false) {
    const e=find(booking.id);let fields='';
    if(booking.step===1) fields=`<h3 class="booking-step-title">Make a little room for discovery.</h3><label class="form-field">Preferred date<input type="date" name="date" aria-label="Preferred date" min="${today()}" value="${escape(booking.date)}" required><small>A preferred date is not confirmed availability.</small></label><div class="form-field"><span id="guest-label">Your group</span><div class="guest-stepper" role="group" aria-labelledby="guest-label"><button type="button" data-guests="-1" aria-label="Remove one guest" ${booking.guests<=1?'disabled':''}>${icon('minus')}</button><span aria-live="polite">${booking.guests} ${booking.guests===1?'guest':'guests'}</span><button type="button" data-guests="1" aria-label="Add one guest" ${booking.guests>=e.group?'disabled':''}>${icon('plus')}</button></div><small>A small group of up to ${e.group} guests.</small></div><label class="form-field">Guide language<select name="language" aria-label="Guide language"><option value="English" ${booking.language==='English'?'selected':''}>English · الإنجليزية</option><option value="Arabic" ${booking.language==='Arabic'?'selected':''}>Arabic · العربية</option></select></label><p class="form-note">${endpoint?escape(config.bookingNotice||'Your request will need confirmation.'):"You’re creating a trip plan. This preview doesn’t check availability, reserve places, or take payment."}</p>`;
    if(booking.step===2) fields=`<h3 class="booking-step-title">A few details for your visit.</h3><label class="form-field">Your name<input name="name" autocomplete="name" maxlength="100" value="${escape(booking.name)}" required></label><label class="form-field">Email address<input name="email" type="email" autocomplete="email" maxlength="180" value="${escape(booking.email)}" required></label><label class="form-field">Hotel or pickup preference <small>Optional</small><input name="hotel" maxlength="180" value="${escape(booking.hotel)}" placeholder="Hotel name or area in Riyadh"></label><label class="form-field">Anything we should know? <small>Optional</small><textarea name="notes" maxlength="1000" placeholder="Dietary needs, accessibility, or a special occasion">${escape(booking.notes)}</textarea></label><p class="form-note">${endpoint?'Your details will be sent only when you submit the request.':'Your details stay in this open planner. They are not saved on the site or sent anywhere.'} Avoid including sensitive personal information.</p>`;
    if(booking.step===3) fields=`<h3 class="booking-step-title">Your evening, at a glance.</h3><dl class="review-list">${reviewRows(e)}</dl><label class="consent-label"><input name="consent" type="checkbox" required ${booking.consent?'checked':''}><span>${endpoint?'I agree to send these details as a booking request. I understand that availability and the final price require confirmation.':'I understand this is a sample trip plan. It does not reserve a place or confirm an experience.'}</span></label>`;
    $('#booking-content').innerHTML=`<p class="eyebrow">${endpoint?'YOUR EXPERIENCE REQUEST':'YOUR NEXT LITTLE ADVENTURE'} · ${booking.step} OF 3</p><h2 id="booking-title">${booking.step===1?'Make it <em>your evening.</em>':booking.step===2?'A little more <em>about you.</em>':'Almost <em>on your way.</em>'}</h2><p class="booking-arabic" lang="ar" dir="rtl">${escape(e.arabic)}</p><p class="booking-subtitle">${e.title} · ${endpoint?'Booking request':'Trip-planning preview'}</p><div class="booking-progress" aria-label="Step ${booking.step} of 3">${[1,2,3].map(i=>`<span class="${i<=booking.step?'done':''}"></span>`).join('')}</div><form id="booking-form"><div class="booking-layout"><div>${fields}<p class="form-error" id="booking-error" role="alert" hidden></p></div>${bookingSummary(e)}</div><div class="form-actions">${booking.step===1?`<small>Sample total · SAR ${money(e.price*booking.guests)}</small>`:'<button type="button" class="back-button" data-back>Back</button>'}<button class="button" type="submit">${booking.step<3?'Continue':endpoint?'Send booking request':'Create my trip plan'}</button></div></form>`;
    if(focus){$('#booking-dialog').scrollTop=0;$('#booking-title').setAttribute('tabindex','-1');$('#booking-title').focus({preventScroll:true});}
  }
  function captureBooking() {
    const form=$('#booking-form');if(!form)return;
    const data=new FormData(form);
    for(const key of ['date','language','name','email','hotel','notes'])if(data.has(key))booking[key]=String(data.get(key)).trim();
    if(data.has('consent')||booking.step===3)booking.consent=data.has('consent');
  }
  function showBookingError(message) {const el=$('#booking-error');el.textContent=message;el.hidden=false;}
  async function submitBooking(event) {
    event.preventDefault();if(!booking||booking.submitting)return;
    const form=event.target;if(!form.reportValidity())return;captureBooking();
    if(booking.step===1&&(booking.date<today()||!/^\d{4}-\d{2}-\d{2}$/.test(booking.date))){showBookingError('Please choose today or a future date in Saudi Arabia.');return;}
    if(booking.step===2&&(!booking.name.trim()||!booking.email.trim())){showBookingError('Please add your name and email address.');return;}
    if(booking.step<3){booking.step++;renderBooking(true);return;}
    if(!booking.consent)return;
    if(!endpoint){renderSuccess(false);return;}
    booking.submitting=true;const submit=$('button[type="submit"]',form);submit.disabled=true;submit.textContent='Sending your request…';
    $$('button[data-back], #booking-dialog > [data-close]').forEach(button=>button.disabled=true);
    const e=find(booking.id);const controller=new AbortController();const timer=setTimeout(()=>controller.abort(),15000);
    try {
      const response=await fetch(endpoint,{method:'POST',headers:{'Content-Type':'application/json','Accept':'application/json'},signal:controller.signal,body:JSON.stringify({request_id:booking.requestId,experience_id:e.id,experience:e.title,date:booking.date,guests:booking.guests,language:booking.language,name:booking.name,email:booking.email,hotel:booking.hotel,notes:booking.notes,currency:'SAR',sample_total:e.price*booking.guests,consent:true,source:'hidden-saudi-website'})});
      if(!response.ok)throw new Error('request-failed');renderSuccess(true);
    }catch {showBookingError('We could not verify delivery. Please check with the operator before trying again. Your details are still here.');submit.disabled=false;submit.textContent='Send booking request';}
    finally {clearTimeout(timer);booking.submitting=false;$$('button[data-back], #booking-dialog > [data-close]').forEach(button=>button.disabled=false);}
  }
  function renderSuccess(sent) {
    const e=find(booking.id);booking.sent=sent;
    $('#booking-content').innerHTML=`<div class="plan-success"><span class="success-mark">${icon('check')}</span><p class="eyebrow">${sent?'REQUEST RECEIVED':'A LITTLE CURIOSITY, ALL PLANNED OUT'}</p><h2 id="booking-title">${sent?'Your request is <em>on its way.</em>':'Your trip plan is <em>ready.</em>'}</h2><p>${sent?'The receiving service accepted your request. This is not a confirmed reservation; availability and the final price still need confirmation.':'A thoughtful evening starts with a little plan. Save yours below — no places have been reserved and no payment has been taken.'}</p><div class="plan-summary"><div class="summary-row"><span>Experience</span><span>${e.title}</span></div><div class="summary-row"><span>Preferred date</span><span>${prettyDate(booking.date)}</span></div><div class="summary-row"><span>Your group</span><span>${booking.guests} guests · ${booking.language}</span></div><div class="summary-row summary-total"><span>Sample total</span><span>SAR ${money(e.price*booking.guests)}</span></div></div><div class="success-actions"><button class="button" data-download>Download trip plan</button><button class="button button-outline" data-browse>Keep exploring</button></div><button class="back-button" data-edit-plan>Review or edit details</button></div>`;
    $('#booking-dialog').scrollTop=0;$('#booking-title').setAttribute('tabindex','-1');$('#booking-title').focus({preventScroll:true});
  }
  function downloadPlan() {
    if(!booking)return;const e=find(booking.id);
    const text=['HIDDEN SAUDI','YOUR TRIP PLAN','',booking.sent?'BOOKING REQUEST — awaiting confirmation.':'PREVIEW ONLY — this is not a reservation.','No payment has been taken. Availability and final pricing are unconfirmed.','',`Experience: ${e.title}`,`التجربة: ${e.arabic}`,`Preferred date: ${prettyDate(booking.date)}`,`Guests: ${booking.guests}`,`Guide language: ${booking.language}`,`Duration: ${e.hours} hours`,`Sample total: SAR ${money(e.price*booking.guests)}`,'',`Guest: ${booking.name}`,`Email: ${booking.email}`,`Hotel / pickup: ${booking.hotel||'To be arranged'}`,`Notes: ${booking.notes||'None'}`,'','SAMPLE ITINERARY',...e.itinerary.map(([title,text])=>`${title}\n${text}`),'','THE CULTURAL STORY',e.cultureTitle,e.culture,'','PROPOSED INCLUSIONS',...e.includes.map(item=>`- ${item}`),'',e.note].join('\n');
    const url=URL.createObjectURL(new Blob([text],{type:'text/plain;charset=utf-8'}));const link=document.createElement('a');link.href=url;link.download=`Hidden-Saudi-${e.id}-trip-plan.txt`;document.body.append(link);link.click();link.remove();setTimeout(()=>URL.revokeObjectURL(url),10000);toast('Your trip plan is ready to download');
  }
  document.addEventListener('click',event=>{
    const target=event.target.closest('button,[data-detail]');if(!target)return;
    if(target.hasAttribute('data-close')){if(!booking?.submitting)closeDialog(target.closest('dialog'));}
    if(target.dataset.detail)openDetails(target.dataset.detail);
    if(target.dataset.save)toggleSave(target.dataset.save);
    if(target.dataset.book)startBooking(target.dataset.book);
    if(target.dataset.theme){theme=target.dataset.theme;renderExperiences();}
    if(target.dataset.guests){captureBooking();const e=find(booking.id);booking.guests=Math.max(1,Math.min(e.group,booking.guests+Number(target.dataset.guests)));renderBooking();const direction=target.dataset.guests;const button=$(`[data-guests="${direction}"]`);if(button&&!button.disabled)button.focus();else $(`[data-guests="${-Number(direction)}"]`)?.focus();}
    if(target.hasAttribute('data-back')){captureBooking();booking.step=Math.max(1,booking.step-1);renderBooking(true);}
    if(target.hasAttribute('data-download'))downloadPlan();
    if(target.hasAttribute('data-edit-plan')){booking.step=1;booking.consent=false;booking.requestId=globalThis.crypto?.randomUUID?.()||`request-${Date.now()}`;renderBooking(true);}
    if(target.hasAttribute('data-browse')){const dialog=target.closest('dialog');if(dialog)closeDialog(dialog);$('#experiences').scrollIntoView({behavior:'smooth'});}
  });
  document.addEventListener('submit',event=>{if(event.target.id==='booking-form')submitBooking(event);});
  $('#discovery-form').addEventListener('submit',event=>{event.preventDefault();theme=$('#search-theme').value;duration=$('#search-duration').value;renderExperiences();$('#experiences').scrollIntoView({behavior:'smooth'});});
  $('#sort-order').addEventListener('change',event=>{sort=event.target.value;renderExperiences();});
  $('#reset-filters').addEventListener('click',()=>{theme='all';duration='all';renderExperiences();});
  $('#saved-trigger').addEventListener('click',()=>{renderSaved();openDialog('saved-dialog');});
  $('#open-notice').addEventListener('click',()=>openDialog('notice-dialog'));
  $('#open-culture-credits').addEventListener('click',()=>openDialog('culture-credits-dialog'));
  $('#menu-trigger').addEventListener('click',()=>{const expanded=$('#header').classList.toggle('menu-open');$('#menu-trigger').setAttribute('aria-expanded',String(expanded));$('#menu-trigger').setAttribute('aria-label',expanded?'Close menu':'Open menu');});
  $$('.nav a').forEach(link=>link.addEventListener('click',()=>{$('#header').classList.remove('menu-open');$('#menu-trigger').setAttribute('aria-expanded','false');$('#menu-trigger').setAttribute('aria-label','Open menu');}));
  if(endpoint){
    $('.catalog-note').innerHTML=icon('info')+' Experience concepts and prices are illustrative. Requests require availability and final price confirmation.';
    $('.faq details p').textContent='Choose an experience, select a preferred date and group size, and submit your booking request. The receiving service accepts the details for follow-up; availability, final pricing, and the reservation still need confirmation. No payment is taken here.';
    $('#notice-dialog p:nth-of-type(3)').textContent='Submitting a booking request sends the details you enter to the configured receiving service. The request does not reserve places or process payments. Saved experience IDs stay in this browser; guest details are not saved by this site.';
  }
  $('#year').textContent=new Date().getFullYear();renderExperiences();renderSaved();
})();
