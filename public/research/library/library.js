// Research Library catalog (moved out of the page, 12-26-2026)
const catalog=document.getElementById('catalog');
const statusEl=document.getElementById('status');
const search=document.getElementById('search');
const sort=document.getElementById('sort');
const sourceCount=document.getElementById('sourceCount');
const noteCount=document.getElementById('noteCount');
let data=[];

const text=(v)=>v==null?'':String(v);
const humanize=(v)=>text(v).replaceAll('_',' ');
const digitalLabel=(v)=>({
  unknown:'Not yet checked',
  none_found:'No complete copy found',
  partial:'Partial digital copy',
  complete_unverified:'Complete copy — not yet verified',
  complete_verified:'Complete digital copy verified',
  owned_digital:'Owned digital copy'
}[v]||humanize(v)||'Not yet checked');
const physicalLabel=(v)=>({currently_owned:'Owned when cataloged',previously_owned:'Previously owned',borrowed:'Borrowed',unknown:'Ownership unknown'}[v]||humanize(v));

function add(parent,tag,className,value){
  const el=document.createElement(tag);
  if(className)el.className=className;
  if(value!=null)el.textContent=value;
  parent.appendChild(el);
  return el;
}
function badge(parent,value){if(value)add(parent,'span','badge',value)}
function row(parent,label,value){
  if(value==null||value===''||(Array.isArray(value)&&!value.length))return;
  const wrap=document.createElement('div');wrap.className='row';
  add(wrap,'dt','',label);
  const dd=add(wrap,'dd','');
  dd.textContent=Array.isArray(value)?value.join(' · '):String(value);
  parent.appendChild(wrap);
}
function searchHaystack(s){
  return [
    s.entry_number,s.chronology_year,s.author,s.title,s.subtitle,s.publisher,s.edition_label,
    ...(s.tags||[]),...(s.subjects||[]),s.catalog_notes,
    ...(s.special_notes||[]).flatMap(n=>[n.label,n.text,n.type])
  ].filter(Boolean).join(' ').toLowerCase();
}
function render(){
  const q=search.value.trim().toLowerCase();
  let items=data.filter(s=>!q||searchHaystack(s).includes(q));
  if(sort.value==='catalog')items.sort((a,b)=>a.entry_number-b.entry_number);
  else if(sort.value==='title')items.sort((a,b)=>a.title.localeCompare(b.title));
  else items.sort((a,b)=>(a.chronology_year??99999)-(b.chronology_year??99999)||a.author.localeCompare(b.author)||a.title.localeCompare(b.title));

  catalog.replaceChildren();
  statusEl.textContent=items.length===data.length?'':`${items.length} of ${data.length} sources match.`;
  statusEl.className=items.length===data.length?'loading':'loading';
  if(!items.length){add(catalog,'div','empty','No catalog entries match that search.');return;}

  for(const s of items){
    const card=add(catalog,'article','book');card.id=s.id;
    const head=add(card,'div','bookhead');
    const year=add(head,'div','year',s.chronology_year??'—');
    add(year,'span','entryno',`ENTRY ${String(s.entry_number).padStart(4,'0')}`);
    const core=add(head,'div','');
    add(core,'div','author',s.author||'Unknown author');
    add(core,'div','title',s.title);
    if(s.subtitle)add(core,'div','subtitle',s.subtitle);

    const meta=add(core,'div','meta');
    if(s.original_publication_year)badge(meta,`work ${s.original_publication_year}`);
    if(s.edition_year&&s.edition_year!==s.original_publication_year)badge(meta,`edition ${s.edition_year}`);
    if(s.coverage_start_year)badge(meta,`${s.coverage_start_year}–${s.coverage_end_year||''}`);
    badge(meta,physicalLabel(s.physical_copy_status));
    badge(meta,`digital: ${digitalLabel(s.digital_copy?.status)}`);

    const tags=add(card,'div','tags');
    for(const tag of (s.tags||[]).slice(0,12))add(tags,'span','tag',tag);

    const specials=add(card,'div','specials');
    for(const note of (s.special_notes||[])){
      const n=add(specials,'div','special');
      const top=add(n,'div','specialtop');
      add(top,'strong','',note.label||humanize(note.type));
      add(top,'span','noteclass',humanize(note.type));
      add(n,'p','',note.text);
      add(n,'div','evidence',note.verification_status==='interpretive'?'cataloging interpretation':note.verification_status==='user_clarified'?'user clarified':note.verification_status==='mixed'?'mixed evidence + interpretation':'photograph / cataloging-session grounded');
    }

    const details=add(card,'details','');
    add(details,'summary','','Full catalog record');
    const record=add(details,'dl','record');
    row(record,'Canonical work title',s.canonical_work_title);
    row(record,'Contributors',(s.contributors||[]).map(v=>typeof v==='string'?v:(v.name+(v.role?` — ${v.role}`:''))));
    row(record,'Chronology basis',humanize(s.chronology_basis));
    row(record,'Original publication',s.original_publication_year);
    row(record,'Edition year',s.edition_year);
    row(record,'Edition',s.edition_label);
    row(record,'Printing',s.printing_label);
    row(record,'Publisher',s.publisher);
    row(record,'Imprint',s.imprint);
    row(record,'Publication place',s.publication_place);
    row(record,'ISBN',s.isbn);
    row(record,'LCCN',s.lccn);
    row(record,'LC classification',s.lc_classification);
    row(record,'Dewey classification',s.dewey_classification);
    row(record,'Subjects',s.subjects||[]);
    row(record,'Catalog notes',s.catalog_notes);
    row(record,'Verification',humanize(s.verification_status));
    row(record,'Digital copy',digitalLabel(s.digital_copy?.status));
    if(s.digital_copy?.url){
      const wrap=document.createElement('div');wrap.className='row';add(wrap,'dt','','Digital source');
      const dd=add(wrap,'dd','');const a=add(dd,'a','',s.digital_copy.url);a.href=s.digital_copy.url;a.target='_blank';a.rel='noopener noreferrer';record.appendChild(wrap);
    }
    if(s.contents&&s.contents.length){
      const wrap=document.createElement('div');wrap.className='row';add(wrap,'dt','','Contents / structure');
      const dd=add(wrap,'dd','');const pre=add(dd,'pre','contents');pre.textContent=JSON.stringify(s.contents,null,2);record.appendChild(wrap);
    }
  }
}
async function load(){
  const initial=new URLSearchParams(location.search).get('q')||'';
  search.value=initial;
  try{
    const r=await fetch('/api/research/library',{headers:{accept:'application/json'}});
    const payload=await r.json();
    if(!r.ok)throw new Error(payload.error||'Library request failed');
    data=payload.sources||[];
    sourceCount.textContent=payload.source_count;
    noteCount.textContent=payload.special_note_count;
    statusEl.textContent=payload.provenance_statement||'';
    render();
  }catch(error){
    statusEl.className='error';
    statusEl.textContent='The live library could not be opened: '+error.message;
  }
}
search.addEventListener('input',render);
sort.addEventListener('change',render);
load();
