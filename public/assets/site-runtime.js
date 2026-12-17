(()=>{
  const VERSION='2026-12-16.3';
  const summaries={
    home:'We built a place to build places: learner ideas become persistent, revisable worlds through dialogue, construction, experience, and reflection.',
    try:'Talk with Turtle inside the Human + Turtle Terrarium: wander, build, or throw in something weird while provenance stays visible.',
    about:'TurtleBlock AI continues decades of educational practice connecting learner agency, construction, research, dialogue, computational environments, and human-machine collaboration.',
    worldspec:'WorldSpec preserves learner meaning as a persistent, inspectable representation that can move between dialogue, construction, experience, and revision.',
    charter:'The Turtle Charter keeps the learner in control: Turtle may collaborate, question, suggest, and build, but meaning and judgment remain human.',
    research:'The research lineage connects Logo, Critical Techno Constructivism, STEAMHAMLET, Minecraft, AI engagement, co-active emergence, and the developing Sanders research ontology.',
    build:'The Build Log leads with the newest milestone, then one living Next Edge question, followed by completed and committed work in reverse chronological order.',
    terraria:'Turtle Terraria contains multiple bounded research habitats where human, Turtle, synthetic, world, and scholarly traces can cohabitate without losing provenance.',
    steamhamlet:'STEAMHAMLET is the earlier room of possibilities: ideas become manipulable objects, environments generate inquiry, and experience changes the representation.',
    reeducation:'RE/EDUCATION is where TurtleBlock AI is field-tested in live teaching, research, school design, and technical experimentation.',
    privacy:'Turtle conversations are private by default; research capture, provenance, redaction, consent, and intentional publication are explicit boundaries.',
    disclaimer:'TurtleBlock AI is experimental software: outputs can be wrong, integrations can fail, and consequential decisions still require human judgment.',
    terms:'These terms define experimental use, learner responsibility, acceptable conduct, data boundaries, third-party services, and the limits of TurtleBlock AI.'
  };
  let dailyEntries=[
    {"id": "2026-12-16-turtle-first-night", "date": "Dec 16, 2026", "title": "The Turtle moves into the server and builds the Globe live", "body": "“Curious about my new TURTLEBLOCKAI server? Well, me too! It’s already got me thinking beyond what I expect is possible and wondering about what I haven’t yet thought is possible.” Bryan Sanders, on the STEAMHAMLET Discord, Dec 16, 2026\n\nThe Turtle behavior pack went live on TURTLEBLOCKAI the evening of Dec 16, 2026. One slash command, /function turtle/hello, summons a baby turtle named Turtle beside the player. A wolf, a skeleton, a creeper, and a zombie went straight for it. The Turtle carries full resistance by design, so it rested in place and outlasted every attack. A second command, /function turtle/build_globe, set the Turtle building the Globe Theatre live, one fill every other game tick, with its progress in chat. By the time the walls closed, the night's mobs had wandered into the yard. Chat words such as !build come next; slash commands work today. One player so far; not learner-outcome evidence. Product remains v0.1.0.", "done": true, "breakthrough": true, "waitAMinute": {"summary": "Papert's turtle was a body a child could identify with: you play turtle to figure out what the turtle should do. Put that turtle inside a world with weather, night, and hostile mobs, and it becomes a character the learner looks after, which is a strong reason to come back and keep building.", "evidence": ["research/d1-reconciliation/2026-09-24-mindstorms-physical-copies.json", "research/daily-build/2026-10-22-sunshine-pce.md"]}, "images": [{"src": "/assets/builds/turtle-wolf.webp", "alt": "A wolf noses at a small turtle labeled Turtle beside a dirt block in Minecraft Education"}, {"src": "/assets/builds/turtle-skeleton.webp", "alt": "A skeleton with a bow stands over the Turtle, arrows stuck in the grass around it"}, {"src": "/assets/builds/globe-rising.webp", "alt": "The Globe Theatre's twenty-sided walls rising in the rain at night"}, {"src": "/assets/builds/globe-mobs.webp", "alt": "The finished Globe Theatre seen from above, galleries ringing a yard where night mobs have wandered in"}]},
    {"id": "2026-12-16-turtle-server-stays-on", "date": "Dec 16, 2026", "title": "The Turtle gets a Minecraft Education server that stays on", "body": "Turtle now has its own persistent Minecraft Education dedicated server. TURTLEBLOCKAI launched Dec 16, 2026 on the RE/EDUCATION tenant, running on an Ubuntu Linux server in Los Angeles and registered through Microsoft's dedicated server tooling with an admin device-code sign-in. Broadcast and cross-tenant sharing are on, so the server appears in the Minecraft Education Servers list with no address to type. Turtle Builds, starting with the Globe Theatre, now have a home that stays on, beyond a single laptop world. Next: auto-start on reboot and nightly world backups. Bryan was the first player in that evening, once the server switched to its classic connection mode for the Mac client. One player so far; not learner-outcome evidence. Product remains v0.1.0.", "done": true, "waitAMinute": {"summary": "Turtle's research calls for a Persistent Computing Environment, where a world keeps its history between sessions. A server that stays on brings that persistence into Minecraft Education: a build a learner walks into today is still standing tomorrow, ready for the next revision.", "evidence": ["worldspec/SESSION_STORAGE.md", "research/daily-build/2026-10-21-sunshine-pce.md"]}},
    {"id": "2026-12-15-turtle-built-the-globe", "date": "Dec 15, 2026", "title": "A Logo turtle drawing becomes a Globe Theatre you can walk into", "body": "A twenty-sided Logo footprint, REPEAT 20 [FD 5 RT 18], now generates a hollow, enterable Globe Theatre in Minecraft Education from one chat command: about 120 lines of MakeCode, 468 fills, and roughly 3,400 blocks, with a yard, three galleries, a stage, and a door. The first in-world run worked, and learners change five numbers to make other theatres. A fellow Minecraft Education Ambassador's fast code-built monuments gave a peer nudge on a shared problem: structure builds that hold kids who lack the attention for a massive build. Next: a plain-language conversation that leads into turtle math, then into the walkable build.", "waitAMinute": {"summary": "Turtle is named for Papert's Logo turtle. The same REPEAT that draws a polygon now lays out a room a learner can stand in, so the drawing and the place share one piece of math.", "evidence": ["worldspec/TURTLE_CHARTER.md"]}, "done": true, "breakthrough": true, "images": [{"src": "/assets/builds/globe-stage.webp", "alt": "BeardoBravo standing center stage inside the Globe Theatre built by code in Minecraft Education, galleries rising behind"}, {"src": "/assets/builds/globe-yard.webp", "alt": "The open yard of the twenty-sided Globe Theatre in Minecraft Education, with the stage, three gallery levels, and a thatched roof"}]},
    {"date":"Oct 31, 2026","title":"A learner's “no” now has an exact object and scope in the regression suite","body":"A Refusal Scope Envelope and 16-case hostile regression now preserve a local refusal without inflating it into task, purpose, person, preference, or renewed authority. Research/evaluation only; no deployed learner-memory behavior.","done":true,"waitAMinute":{"summary":"Negative evidence has provenance and an object; it is not a personality trait or global instruction unless the learner makes it one.","evidence":["worldspec/INTERACTION_CAPTURE.md","worldspec/tests/refusal-scope-envelope-cases.json","worldspec/schema/initiative-authority-envelope.schema.json"]}},
    {"date":"Oct 27, 2026","title":"Next Edge cannot quietly follow yesterday's Build Log","body":"A publication-state regression now requires the public horizon to follow the newest completed canonical Build Log entry. Historical pointers remain inspectable but cannot silently act as current authority.","done":true,"waitAMinute":{"summary":"A preserved pointer does not acquire present authority merely by remaining available; this mirrors the learner-purpose boundary in the Turtle Charter.","evidence":["scripts/validate-publication-state.mjs","research/daily-build/2026-10-22-sunshine-pce.md"]}},
    {"date":"Oct 22, 2026","title":"A refusal of wording is not a refusal of inquiry","body":"An authorized PCE corpus pass distinguished rejection of wording or one nudge from rejection of a task, purpose, or future collaboration. Research only, not deployed behavior.","done":true},
    {"date":"Oct 21, 2026","title":"Sunshine inquiry closure separates possibility from obligation","body":"A bounded PCE corpus pass preserved learner-authored completion: keeping an artifact or return path does not authorize Turtle to revive a retired purpose.","done":true},
    {"date":"Oct 19, 2026","title":"PCE research distinguishes learner evidence from designed opportunity","body":"Participation elicited by an environment is not by itself evidence of a durable learner identity or standing purpose.","done":true},
    {"date":"Oct 18, 2026","title":"PCE research separates social navigation from social permission","body":"Shared traces can support navigation and collaboration without authorizing individualized inference from group history.","done":true},
    {"date":"Oct 16, 2026","title":"PCE research keeps question origin visible","body":"A bounded corpus pass distinguished machine-offered questions from learner-authored purposes and later human adoption.","done":true},
    {date:'Oct 14, 2026',title:'PCE research separates fading help from revising the aim',body:'A bounded Sunshine Machine / PCE corpus pass cross-read Skinner with Dewey: fading assistance is not the same as revising the aim, and local mastery can support open inquiry without granting a completed lesson ongoing authority over the learner’s larger question.',done:true,waitAMinute:{summary:'Turtle should be able to finish an authorized lesson without treating that lesson as authority to finish the learner’s larger question.',evidence:['research/daily-build/2026-10-14-sunshine-pce.md','worldspec/INTERACTION_CAPTURE.md','worldspec/schema/initiative-authority-envelope.schema.json']}},
    {date:'Oct 8, 2026',title:'Publication drift is made explicit instead of silently looking current',body:'A reconciliation pass classified completed main milestones separately from unmerged research and recorded Build Log and Next Edge publication gaps with canonical pointers.',done:true},
    {date:'Oct 7, 2026',title:'Public research state gets a validator for chronology and horizon drift',body:'A canonical publication-state validator now checks newest-first Build Log chronology and catches drift between completed history and the two Next Edge surfaces.',done:true},
    {date:'Oct 5, 2026',title:'Conflict Explanation moves from an ad hoc replay into standing CI',body:'The 14-case Conflict Explanation regression now runs in the standing validation workflow: 3 expected-valid and 11 hostile cases.',done:true},
    {date:'Oct 4, 2026',title:'Conflict Explanation becomes a repeatable repository evaluation',body:'The Conflict Explanation regression gained a stable npm validation command instead of depending on a raw script path.',done:true},
    {date:'Oct 2, 2026',title:'Conflict explanations get hostile tests before they become interface behavior',body:'A 14-case Conflict Explanation regression tests symmetric presentation, deferral, and the boundary between inspecting competing learner rules and selecting among them.',done:true},
    {date:'Oct 2, 2026',title:'The live D1 research library reaches 34 public sources',body:'Two verified D1 batches added six photographed-source records, bringing the public research library to 34 sources and 92 special notes.',done:true},
    {date:'Oct 1, 2026',title:'PCE research separates persistence from foregrounding',body:'A bounded Sunshine Machine / Persistent Computing Environment corpus pass cross-read Class Never Ends with Connectivism to separate what a system preserves from what it chooses to make salient again. The working result is quiet continuity: a PCE may keep a trace returnable without insisting that it re-enter the foreground. This is conceptual research synthesis, not learner-outcome evidence, and the canonical essay remains human-owned. Product remains v0.1.0.',done:true,waitAMinute:{summary:'The same distinction already appears in TurtleBlock architecture: Selective Attention separates retention, salience, surfacing, and interruption, while Initiative Authority can preserve context without granting ongoing initiative. Turtle\'s slow simmer may therefore depend as much on preserving return paths as on deciding when to speak.',evidence:['research/daily-build/2026-10-01-sunshine-pce.md','worldspec/schema/selective-attention-envelope.schema.json','worldspec/schema/initiative-authority-envelope.schema.json']}},
    {date:'Sep 30, 2026',title:'The research library grows from its first shelf to 28 cataloged sources',body:'Repository migrations now carry the photographed-source D1 library through entry 28, including physical-copy distinctions, artifact and ephemera corrections, special notes, public-catalog visibility, and entries 26–28. Catalog facts, interpretive notes, provenance, and verification stay distinct.',done:true,waitAMinute:{summary:'The library is becoming a provenance-bearing source layer rather than a flat bibliography: physical artifact, catalog record, and interpretation remain separate things that can be related later.',evidence:['migrations/0010_library_sources.sql','migrations/0028_library_special_notes.sql','migrations/0029_publish_library_catalog.sql','migrations/0030_library_sources_0026_0028.sql']}},
    {date:'Sep 29, 2026',title:'Conflicting learner rules no longer get a secret machine tiebreaker',body:'A fourteen-case Initiative Authority scope-conflict fixture preserves an unresolved fail-closed posture or explicit learner-selected precedence while rejecting hidden specificity, recency, relevance, machine resolution, scope expansion, and generalized personal authority.',done:true},
    {date:'Sep 28, 2026',title:'Scoped learner authority survives a session boundary without becoming personal memory',body:'A thirteen-case regression permits explicit learner-authored authority to cross into a later session only inside the same declared scope and rejects generalized person memory, silent restoration, relevance override, and authority inflation.',done:true},
    {date:'Sep 28, 2026',title:'The Build Log and D1 reconciliation sweep stop disagreeing about project history',body:'The coverage matrix was repaired so meaningful public history needs a D1 representation, canonical pointer, intentional exclusion reason, or explicit unresolved-gap record rather than disappearing between the website and research substrate.',done:true},
    {date:'Sep 27, 2026',title:'Discord Turtle stops hiding when it falls back',body:'Discord conversation provenance now distinguishes model replies from deterministic fallback while preserving continuity and a smaller, more natural visible exchange.',done:true},
    {date:'Sep 17, 2026',title:'Human otherness gets a lossless translation contract',body:'A provisional Human Perturbation Translation Envelope now tests whether a real human contribution can survive TurtleAsk → Turtle interpretation → WorldSpec change without being laundered into Turtle’s voice. Twelve deterministic cases preserve the canonical human source, unresolved difference, silence/refusal, parallel branches, and human merge authority while rejecting assimilation and machine-forced merge.',done:true,waitAMinute:{summary:'This edge turns out to be an old TurtleBlock rule crossing a new boundary: Dialogue Architecture already says lossless before normalized. TurtleAsk now makes that same requirement apply when a human perturbation crosses habitats into Turtle interpretation and WorldSpec.',evidence:['worldspec/DIALOGUE_ARCHITECTURE.md','research/TURTLE_ASK.md','worldspec/schema/human-perturbation-translation-envelope.schema.json']}},
    {date:'Sep 17, 2026',title:'The physical and intellectual library gets a D1 shelf',body:'A private-by-default library_sources catalog now preserves photographed physical sources with original-work year, edition year, chronology basis, physical ownership, digital-copy status, and source-verification provenance kept distinct. Eleven photographed sources were seeded without outside bibliographic lookup and verified live in D1.',done:true},
    {date:'Sep 16, 2026',title:'The Build Log can now say: Wait a minute…',body:'Completed Build Log entries can carry an optional evidence-backed Wait a minute… companion when a useful cross-connection appears. Blank remains correct when no connection is warranted.',done:true,waitAMinute:{summary:'This public companion is the human-readable face of the relationship graph already anticipated by D1: useful object-to-object connections can become visible without turning the Build Log into a database dump.',evidence:['migrations/0007_turtle_terraria_and_exhaustive_tagging.sql','src/buildLog.ts']}},
    {date:'Sep 16, 2026',title:'Plural foregrounds get hostile tests instead of a group-think UI',body:'The Plural Foreground Envelope now has an eleven-case deterministic hostile suite that preserves disagreement, selective disclosure, complete human consent for shared rules, and the boundary against machine-made consensus.',done:true,waitAMinute:{summary:'TurtleAsk and plural foregrounds are the same deeper problem from opposite directions: TurtleAsk seeks human otherness when machine-only inquiry loses useful difference; plural foregrounds protect that difference after it arrives by refusing to average incompatible human priorities into consensus.',evidence:['research/TURTLE_ASK.md','worldspec/tests/plural-foreground-envelope-cases.json']}},
    {date:'Sep 15, 2026',title:'A shared world can keep more than one foreground',body:'A provisional Plural Foreground Envelope represents distinct participant attention states, privacy, selective disclosure, and temporary human-negotiated shared rules without machine consensus authority.',done:true},
    {date:'Sep 12, 2026',title:'TRY IT enters Turtle Terraria and the daily build gets a memory-hole sweep',body:'TRY IT now offers Wander with Turtle, Make a world, and Throw in something weird as Human + Turtle Terrarium entry modes. Consented play keeps canonical private session/turn/WorldSpec records while adding a provenance-only Terrarium trace when D1 is active. A standing repository + WWW to D1 reconciliation sweep and CI audit now look for research-bearing artifacts that might otherwise fall outside the research substrate.',done:true},
    {date:'Sep 11, 2026',title:'A third Terrarium waits for Turtle to ask a human',body:'Human Tamagotchi Terrarium and the TurtleAsk boundary event make room for a Turtle to seek genuine human perturbation after inquiry saturation without simulating a human, acquiring interruption authority, or turning synthetic self-play into human evidence.',done:true},
    {date:'Sep 12, 2026',title:'Turtle learns that noticing is not the same as interrupting',body:'A provisional Selective Attention Envelope separates observability, retention, salience, surfacing, interruption, and importance while preserving deliberate silence and learner authority.',done:true},
    {date:'Sep 11, 2026',title:'The world can report facts without becoming the judge',body:'A provisional World Evidence Envelope separates machine-checkable world events from interpretation and final learner judgment.',done:true},
    {date:'Sep 10, 2026',title:'Learner Verification becomes a thing we can break before learners depend on it',body:'A provisional Learner Verification Card makes criteria, evidence, uncertainty, disagreement, authorship, and reversibility inspectable in a hostile regression suite.',done:true},
    {date:'Sep 9, 2026',title:'Next Edge gets a deterministic provenance contract',body:'The public research horizon remains generative and human-revisable while a deterministic validator prevents its provenance and research structure from drifting silently.',done:true},
    {date:'Sep 8, 2026',title:'Next Edge becomes a living possible-possibles horizon',body:'The Build Log now separates completed work from open inquiry. One Next Edge question stays at the top and is read from a machine-readable public artifact.',done:true},
    {date:'Sep 8, 2026',title:'WWW direct-asset publication path restored',body:'WWW presentation work moved back into direct public assets after a Worker-first routing experiment briefly blacked out SPA routes.',done:true},
    {date:'Sep 8, 2026',title:'Turtle Terraria + exhaustive research tagging architecture',body:'Turtle Lab became Turtle Terraria with multiple bounded habitats, universal research objects, CTC/ontology/emergent tags, uncaptured observations, and provenance-preserving research traces.',done:true},
    {date:'Sep 8, 2026',title:'Daily co-active build loop activated',body:'TurtleBlock AI now runs a daily primary-source hunt, ontology comparison, one bounded contribution, testing, exhaustive research capture, Build Log update, and Next Edge synthesis.',done:true}
  ];
  const nextEdgeFallback={"updated_at":"2026-12-16","title":"How should the Turtle build with players inside?","question":"The Turtle now builds the Globe Theatre live, one fill at a time, while players stand in the space. How should it share that space: where people stand, what it announces, when it pauses, and how a learner steers it mid-build?","why_now":"On its first night on the server, the Turtle raised the Globe while a wolf, a skeleton, a creeper, and a zombie wandered into the yard. A build that happens around people turns construction into a shared event. The next edge moves from generating an inhabitable build to building it alongside its inhabitants.","possible_possibles":["Mark the footprint before the first fill and tell players where to stand.","Pause when a player steps into the next wall, then resume once the space clears.","Narrate each phase in chat (footprint, walls, galleries, roof) so watchers learn the turtle math as it rises."],"x_factor":"whoooo knooooowwwssssssssssss: maybe the zombies already bought front-row seats."};
  let nextEdge={...nextEdgeFallback};
  const usDate=s=>{s=String(s||'');let m=s.match(/^(\d{4})-(\d{2})-(\d{2})$/);if(m)return `${m[2]}-${m[3]}-${m[1]}`;const d=new Date(s);if(isNaN(d))return s;return `${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}-${d.getFullYear()}`;};
  const esc=s=>String(s).replace(/[&<>"']/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#039;'}[m]));
  const waitHtml=e=>{
    const wait=e&&e.waitAMinute;
    if(!wait||typeof wait.summary!=='string'||!wait.summary.trim()||!Array.isArray(wait.evidence)||!wait.evidence.length)return '';
    return `<aside class="waitaminute"><strong>Wait a minute…</strong><p>${esc(wait.summary)}</p><small>Evidence · ${wait.evidence.map(item=>`<code>${esc(item)}</code>`).join(' · ')}</small></aside>`;
  };
  const imgHtml=e=>Array.isArray(e.images)?e.images.filter(i=>i&&typeof i.src==='string').map(i=>`<img class="buildimg" src="${esc(i.src)}" alt="${esc(i.alt||'')}" loading="lazy">`).join(''):'';
  const entryHtml=e=>`<div class="stage${e.breakthrough?' breakthrough-entry':''}"${e.id?` id="${esc(e.id)}"`:''}><span class="date">${esc(usDate(e.date))}</span>${e.breakthrough?'<span class="breakthrough">Breakthrough</span>':''}<strong${e.done?' class="done"':''}>${e.done?'✓ ':'→ '}${esc(e.title)}</strong>${imgHtml(e)}${String(e.body).split('\n\n').map(p=>`<p>${esc(p)}</p>`).join('')}${waitHtml(e)}</div>`;
  const edgeHtml=()=>{
    const possibles=Array.isArray(nextEdge.possible_possibles)?nextEdge.possible_possibles.slice(0,3):[];
    const possibleHtml=possibles.length?`<div class="edgepossibles"><span>possible possibles</span>${possibles.map(p=>`<em>${esc(p)}</em>`).join('')}</div>`:'';
    return `<div class="stage nextedge" id="next-edge"><span class="date">Next Edge · ${esc(nextEdge.updated_at?usDate(nextEdge.updated_at):'open')}</span><strong>✦ ${esc(nextEdge.title||'What is tugging next?')}</strong><p class="edgequestion">${esc(nextEdge.question||'What is tugging next?')}</p><p class="edgewhy">${esc(nextEdge.why_now||'')}</p>${possibleHtml}<div class="edgex">X factor · ${esc(nextEdge.x_factor||'whoooo knooooowwwssssssssssss')}</div></div>`;
  };
  const updateEdgeDom=()=>{const old=document.getElementById('next-edge');if(!old)return;const tpl=document.createElement('template');tpl.innerHTML=edgeHtml();old.replaceWith(tpl.content.firstElementChild)};
  const loadNextEdge=async()=>{
    try{
      const response=await fetch('/data/next-edge.json',{cache:'no-store'});
      if(!response.ok)return;
      const data=await response.json();
      if(data&&typeof data.title==='string'&&typeof data.question==='string'){
        nextEdge={...nextEdgeFallback,...data};
        updateEdgeDom();
      }
    }catch(error){console.warn('Next Edge feed unavailable; using embedded fallback',error)}
  };
  const routeKey=()=>{const key=location.pathname.replace(/^\/+|\/+$/g,'')||'home';return key==='lab'?'terraria':key};
  const rerenderBuild=()=>{if(routeKey()==='build'&&typeof go==='function')go('build',false)};
  const loadBuildLog=async()=>{
    try{
      const response=await fetch('/api/build-log',{cache:'no-store'});
      if(!response.ok)return;
      const data=await response.json();
      if(data&&Array.isArray(data.entries)&&data.entries.length){
        dailyEntries=data.entries;
        rerenderBuild();
      }
    }catch(error){console.warn('Canonical Build Log feed unavailable; using embedded fallback',error)}
  };
  const routeForCard=el=>{const data=el.getAttribute('data-route');if(data)return data==='lab'?'terraria':data;const href=el.getAttribute('href')||'';const key=href.replace(/^\/+|\/+$/g,'')||'home';return key==='lab'?'terraria':key};
  const rewriteTerrariaLinks=()=>{
    document.querySelectorAll('a[href="/lab/"]').forEach(a=>{a.setAttribute('href','/terraria/');const strong=a.querySelector('strong');const span=a.querySelector('span');if(strong)strong.textContent='Turtle Terraria';else if(a.classList.contains('secondary')||a.classList.contains('pill'))a.textContent='Turtle Terraria';if(span)span.textContent='Live habitats'});
    document.querySelectorAll('.navcard').forEach(el=>{if((el.textContent||'').includes('Turtle Lab')){const strong=el.querySelector('strong');const span=el.querySelector('span');if(strong)strong.textContent='Turtle Terraria';if(span)span.textContent='Live habitats'}});
  };
  const appendCard=(grid,href,title,subtitle)=>{if(grid.querySelector(`a[href="${href}"]`))return;const a=document.createElement('a');a.className='navcard';a.href=href;a.innerHTML=`<strong>${title}</strong><span>${subtitle}</span>`;grid.appendChild(a)};
  const ensurePolicyCards=()=>{const grid=document.querySelector('.navgrid');if(!grid)return;appendCard(grid,'/research/library/','Research Library','The bookshelf');appendCard(grid,'/terms/','Terms','Rules of use');appendCard(grid,'/disclaimer/','Disclaimer','Fine print')};
  const updateActiveCard=()=>{const current=routeKey();document.querySelectorAll('.navcard').forEach(el=>el.classList.toggle('active',routeForCard(el)===current))};
  const updateBlurb=()=>{
    const key=routeKey();
    let el=document.querySelector('.railstatus,.status');
    if(!el){const panel=document.querySelector('.panel');if(panel){el=document.createElement('div');el.className='status railstatus';panel.appendChild(el)}}
    if(el){el.id='railstatus';const next='🐢 '+(summaries[key]||summaries.home);if(el.textContent!==next)el.textContent=next}
  };
  const patchVisibleText=()=>{
    rewriteTerrariaLinks();
    ensurePolicyCards();
    updateActiveCard();
    document.querySelectorAll('#conversationmeta').forEach(el=>{if(el.textContent.includes('Turtle Lab '))el.textContent=el.textContent.replace('Turtle Lab ','Turtle session ')});
    updateBlurb();
    document.documentElement.dataset.turtleAssetVersion=VERSION;
  };
  const reorderBuildHtml=source=>{
    const tpl=document.createElement('template');tpl.innerHTML=source;
    const stages=[...tpl.content.querySelectorAll('.stage')];
    if(!stages.length)return source;
    const dated=[];
    for(const stage of stages){const label=(stage.querySelector('.date')?.textContent||'').trim();stage.remove();if(label!=='Current edge'&&label!=='Next')dated.push(stage)}
    const lede=tpl.content.querySelector('.lede');if(lede)lede.textContent='The newest milestone leads, then the one living Next Edge question. Completed and committed work follows newest first, and older work stays visible below.';
    const frag=document.createDocumentFragment();
    const orderedEntries=[...dailyEntries].sort((a,b)=>Date.parse(b.date)-Date.parse(a.date));
    const lead=document.createElement('template');lead.innerHTML=orderedEntries.slice(0,1).map(entryHtml).join('');frag.append(...lead.content.childNodes);
    const edge=document.createElement('template');edge.innerHTML=edgeHtml();frag.append(...edge.content.childNodes);
    const daily=document.createElement('template');daily.innerHTML=orderedEntries.slice(1).map(entryHtml).join('');frag.append(...daily.content.childNodes);
    for(const stage of dated.reverse())frag.append(stage);
    const anchor=tpl.content.querySelector('.pills');if(anchor)anchor.before(frag);else tpl.content.append(frag);
    tpl.content.querySelectorAll('a[href="/lab/"]').forEach(a=>{a.href='/terraria/';a.textContent='Turtle Terraria'});
    tpl.content.querySelectorAll('.stage').forEach(stage=>{stage.innerHTML=stage.innerHTML.replace(/Turtle Lab/g,'Turtle Terraria')});
    return tpl.innerHTML;
  };
  const patchPages=()=>{
    try{
      if(typeof pages==='undefined'||pages.__terrariaPatched)return false;
      Object.defineProperty(pages,'__terrariaPatched',{value:true,enumerable:false});
      if(pages.build){const original=pages.build;pages.build=()=>reorderBuildHtml(original())}
      if(pages.privacy){const original=pages.privacy;pages.privacy=()=>original().replace(/Turtle Lab/g,'Turtle Terraria').replace(/\/lab\//g,'/terraria/')}
      if(pages.disclaimer){const original=pages.disclaimer;pages.disclaimer=()=>original().replace(/Turtle Lab/g,'Turtle Terraria').replace(/\/lab\//g,'/terraria/')}
      return true;
    }catch(error){console.error('Turtle direct-asset page patch failed',error);return false}
  };
  const loadTerrariaTry=()=>{
    if(document.querySelector('script[src*="/assets/terraria-try.js"]'))return;
    const script=document.createElement('script');
    script.src='/assets/terraria-try.js?v=20260912.1';
    script.defer=true;
    document.head.appendChild(script);
  };
  const patched=patchPages();
  if(patched){const key=routeKey();if(['build','privacy','disclaimer'].includes(key)&&typeof go==='function')go(key,false)}
  patchVisibleText();
  loadTerrariaTry();
  loadBuildLog();
  loadNextEdge();
  document.addEventListener('click',()=>setTimeout(patchVisibleText,0),true);
  addEventListener('popstate',()=>setTimeout(patchVisibleText,0));
  const observer=new MutationObserver(()=>setTimeout(patchVisibleText,0));observer.observe(document.documentElement,{subtree:true,childList:true});
})();
