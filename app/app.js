/* SecureWork Hub frontend.
   Notes are fetched from the authenticated Worker API; no note content is stored in localStorage. */
const $ = (id) => document.getElementById(id);
const STORE = {
  read(key, fallback) { try { const value=localStorage.getItem("swh:"+key); return value ? JSON.parse(value) : fallback; } catch { return fallback; } },
  write(key, value) { try { localStorage.setItem("swh:"+key,JSON.stringify(value)); } catch { notify("Browser storage is unavailable."); } }
};
const uid=()=>crypto.randomUUID();
const dateLabel=value=>new Date(value).toLocaleDateString(undefined,{month:"short",day:"numeric",year:"numeric"});
const demoPeople=[
 ["Team Member 01","Leadership","Executive"],["Team Member 02","Engineering","Technology"],
 ["Team Member 03","Security","Security"],["Team Member 04","Platform Engineer","Technology"],
 ["Team Member 05","People Operations","People"],["Team Member 06","Finance","Operations"],
 ["Team Member 07","Product Designer","Product"],["Team Member 08","Support","Operations"]
].map(([name,role,department])=>({name,role,department}));
let data={
 announcements:STORE.read("announcements",[
  {id:"a1",title:"Welcome to SecureWork Hub",body:"This is a sample workspace. Explore the dashboard and private-notes area.",date:"2026-12-01",by:"Workspace team"},
  {id:"a2",title:"Security reminder",body:"Use approved accounts and report suspicious activity through your organisation's security process.",date:"2026-12-02",by:"Security team"}
 ]),
 tasks:STORE.read("tasks",[
  {id:"t1",title:"Review access policy checklist",owner:"Security team",priority:"High",status:"todo"},
  {id:"t2",title:"Prepare staging test plan",owner:"Platform team",priority:"Medium",status:"doing"},
  {id:"t3",title:"Update onboarding guide",owner:"People team",priority:"Low",status:"done"}
 ]),
 notes:[]
};
let currentPage="dashboard",noteFilter="all",editingNote=null,notesReady=false,notesError="",identity={name:"Workspace member"};
function persist(key){STORE.write(key,data[key]);}
async function api(path,options={}){
 const response=await fetch(path,{...options,credentials:"same-origin",headers:{"Accept":"application/json",...(options.body?{"Content-Type":"application/json"}:{}),...(options.headers||{})}});
 if(response.status===401||response.status===403){throw new Error("Your secure session has expired. Sign in again.");}
 const result=await response.json().catch(()=>({error:"Unexpected server response"}));
 if(!response.ok)throw new Error(result.error||"The request could not be completed.");
 return result;
}
async function loadNotes(){
 notesReady=false;notesError="";
 try{const result=await api("/api/notes");data.notes=result.notes||[];notesReady=true;}
 catch(error){notesError=error.message;notesReady=false;}
}
function notify(message){
 let node=$("toast");if(!node){node=document.createElement("div");node.id="toast";node.className="toast";node.setAttribute("role","status");document.body.append(node);}
 node.textContent=message;node.classList.add("show");clearTimeout(node.timer);node.timer=setTimeout(()=>node.classList.remove("show"),2600);
}
function element(tag,cls,text){
 const node=document.createElement(tag);if(cls)node.className=cls;if(text!==undefined)node.textContent=String(text??"");return node;
}
function button(label,action,kind="secondary"){
 const node=element("button","button "+kind,label);node.type="button";node.addEventListener("click",action);return node;
}
function card(title,content){
 const node=element("section","card");if(title)node.append(element("h3","card-title",title));if(content)node.append(content);return node;
}
function setPage(page){
 currentPage=page;document.querySelectorAll("[data-page]").forEach(b=>b.classList.toggle("active",b.dataset.page===page));
 $("page-title").textContent=({dashboard:"Overview",notes:"Private notes",tasks:"Tasks",announcements:"Announcements",team:"Team directory",security:"Security centre"})[page]||"Workspace";
 $("sidebar").classList.remove("open");render();
}
function renderDashboard(){
 const root=element("div","page-stack"),hero=element("section","hero"),copy=element("div","");
 copy.append(element("span","eyebrow","SECUREWORK WORKSPACE"),element("h2","","A clearer way to work."),element("p","","A simple space for team updates, tasks and organised notes."));
 hero.append(copy);const stats=element("div","stat-grid");
 [["Open tasks",data.tasks.filter(t=>t.status!=="done").length],["Announcements",data.announcements.length],["Team members",demoPeople.length],["Your active notes",data.notes.filter(n=>!n.archived&&!n.deleted).length]].forEach(([label,value])=>{
  const item=element("div","stat-card");item.append(element("span","muted",label),element("strong","stat-value",value));stats.append(item);
 });
 root.append(hero,stats);const recent=element("div","list");
 data.tasks.slice(0,4).forEach(t=>{const row=element("div","list-row");row.append(element("div","",t.title),element("span","pill",t.status));recent.append(row);});
 root.append(card("Recent tasks",recent));return root;
}
function renderAnnouncements(){
 const list=element("div","page-stack");
 data.announcements.forEach(a=>{const body=element("div","");body.append(element("p","",a.body),element("span","muted",dateLabel(a.date)+" · "+a.by));list.append(card(a.title,body));});
 return list;
}
function renderTasks(){
 const root=element("div","page-stack"),form=element("form","card form-grid");
 const title=element("input","");title.placeholder="Add a task";title.required=true;title.maxLength=100;
 const owner=element("input","");owner.placeholder="Owner or team";owner.maxLength=60;
 const priority=element("select","");["Low","Medium","High"].forEach(x=>priority.append(element("option","",x)));
 const submit=element("button","button primary","Add task");submit.type="submit";
 form.append(element("h3","card-title","Create a task"),title,owner,priority,submit);
 form.addEventListener("submit",e=>{e.preventDefault();if(!title.value.trim())return;data.tasks.unshift({id:uid(),title:title.value.trim(),owner:owner.value.trim()||"Unassigned",priority:priority.value,status:"todo"});persist("tasks");render();notify("Task added.");});
 root.append(form);const board=element("div","task-board");
 [["todo","To do"],["doing","In progress"],["done","Done"]].forEach(([status,label])=>{
  const column=card(label+" · "+data.tasks.filter(t=>t.status===status).length,element("div","task-list")),list=column.querySelector(".task-list");
  data.tasks.filter(t=>t.status===status).forEach(t=>{
   const item=element("article","task-card");item.append(element("strong","",t.title),element("span","muted",t.owner+" · "+t.priority));
   const controls=element("div","button-row"),next=status==="todo"?"doing":status==="doing"?"done":"todo";
   controls.append(button(status==="done"?"Reopen":"Move forward",()=>{t.status=next;persist("tasks");render();},"small"));
   controls.append(button("Delete",()=>{data.tasks=data.tasks.filter(x=>x.id!==t.id);persist("tasks");render();},"small danger"));
   item.append(controls);list.append(item);
  });board.append(column);
 });root.append(board);return root;
}
function renderTeam(){
 const root=element("div","page-stack"),search=element("input","search"),grid=element("div","team-grid");
 search.placeholder="Search demo team";search.setAttribute("aria-label","Search demo team");
 const draw=()=>{grid.replaceChildren();demoPeople.filter(p=>(p.name+p.role+p.department).toLowerCase().includes(search.value.toLowerCase())).forEach(p=>{
  const item=card("",element("div","")),inner=item.lastChild;inner.append(element("div","avatar",p.name.slice(-2)),element("strong","",p.name),element("p","muted",p.role+" · "+p.department));grid.append(item);
 });};
 search.addEventListener("input",draw);draw();root.append(search,grid);return root;
}
function labelled(text,node){const wrap=element("label","field");wrap.append(element("span","muted",text),node);return wrap;}
function renderNotes(){
 const root=element("div","page-stack"),hero=element("section","hero notes-hero");
 hero.append(element("div","","YOUR PRIVATE WORKSPACE"),element("h2","","Ideas, organised."),element("p","","Your notes are saved to your secure workspace and scoped to your signed-in identity."));
 root.append(hero);
 if(!notesReady){
  root.append(card("Private notes",element("p","muted",notesError||"Loading your securely stored notes…")));
  if(notesError)root.append(button("Retry loading notes",async()=>{await loadNotes();render();},"primary"));
  return root;
 }
 const editor=element("form","card"),heading=element("h3","card-title",editingNote?"Edit note":"Create a note");
 const title=element("input","");title.placeholder="Note title";title.maxLength=120;title.required=true;
 const body=element("textarea","");body.placeholder="Write your note…";body.maxLength=10000;body.required=true;body.rows=5;
 const category=element("select","");["Personal","Meetings","Projects","Security","HR","Engineering","General"].forEach(x=>category.append(element("option","",x)));
 const level=element("select","");["Public","Internal","Confidential","Highly Confidential"].forEach(x=>level.append(element("option","",x)));
 if(editingNote){const n=data.notes.find(x=>x.id===editingNote);if(n){title.value=n.title;body.value=n.body;category.value=n.category;level.value=n.classification;}}
 const options=element("div","form-grid");options.append(labelled("Category",category),labelled("Classification",level));
 const actions=element("div","button-row"),save=element("button","button primary",editingNote?"Update note":"Save note");save.type="submit";
 actions.append(save,button("Clear",()=>{editingNote=null;render();},"secondary"));editor.append(heading,title,body,options,actions);
 editor.addEventListener("submit",async e=>{
  e.preventDefault();if(!title.value.trim()||!body.value.trim())return;save.disabled=true;
  try{
   const payload={title:title.value.trim(),body:body.value.trim(),category:category.value,classification:level.value};
   if(editingNote)await api("/api/notes/"+encodeURIComponent(editingNote),{method:"PATCH",body:JSON.stringify(payload)});
   else await api("/api/notes",{method:"POST",body:JSON.stringify(payload)});
   editingNote=null;await loadNotes();render();notify("Note saved securely.");
  }catch(error){notify(error.message);save.disabled=false;}
 });
 root.append(editor);
 const toolbar=element("div","toolbar"),search=element("input","search"),sort=element("select","");
 search.placeholder="Search your notes";search.setAttribute("aria-label","Search your notes");
 [["updated","Recently updated"],["created","Date created"],["az","Title A–Z"]].forEach(([v,l])=>{const o=element("option","",l);o.value=v;sort.append(o);});
 toolbar.append(search,sort);root.append(toolbar);
 const tabs=element("div","tabs");
 [["all","All notes"],["pinned","Pinned"],["favourite","Favourites"],["archived","Archived"],["deleted","Trash"]].forEach(([v,l])=>tabs.append(button(l,()=>{noteFilter=v;render();},"tab "+(noteFilter===v?"selected":""))));
 root.append(tabs);const grid=element("div","notes-grid");
 const act=async(id,method,pathSuffix="",payload=null)=>{
  try{await api("/api/notes/"+encodeURIComponent(id)+pathSuffix,{method,...(payload?{body:JSON.stringify(payload)}:{})});await loadNotes();render();}
  catch(error){notify(error.message);}
 };
 const draw=()=>{
  let items=data.notes.filter(n=>{
   if(noteFilter==="deleted")return n.deleted;
   if(n.deleted)return false;
   if(noteFilter==="archived")return n.archived;
   if(n.archived)return false;
   if(noteFilter==="pinned")return n.pinned;
   if(noteFilter==="favourite")return n.favourite;
   return true;
  }).filter(n=>(n.title+" "+n.body).toLowerCase().includes(search.value.toLowerCase()));
  if(sort.value==="az")items.sort((a,b)=>a.title.localeCompare(b.title));
  else items.sort((a,b)=>new Date(sort.value==="created"?b.createdAt:b.updatedAt)-new Date(sort.value==="created"?a.createdAt:a.updatedAt));
  grid.replaceChildren();if(!items.length){grid.append(element("div","empty-state","No notes in this view yet."));return;}
  items.forEach(n=>{
   const item=element("article","note-card"),meta=element("div","note-meta");
   meta.append(element("span","pill",n.category),element("span","classification",n.classification));
   item.append(meta,element("h3","",n.title),element("p","note-preview",n.body),element("span","muted","Updated "+dateLabel(n.updatedAt)));
   const controls=element("div","button-row");
   if(n.deleted){
    controls.append(button("Restore",()=>act(n.id,"POST","/restore"),"small"));
    controls.append(button("Delete forever",()=>{if(confirm("Permanently delete this note?"))act(n.id,"DELETE","/permanent");},"small danger"));
   }else{
    controls.append(button("Edit",()=>{editingNote=n.id;render();},"small"));
    controls.append(button(n.pinned?"Unpin":"Pin",()=>act(n.id,"PATCH","",{pinned:!n.pinned}),"small"));
    controls.append(button(n.favourite?"Unfavourite":"Favourite",()=>act(n.id,"PATCH","",{favourite:!n.favourite}),"small"));
    controls.append(button(n.archived?"Unarchive":"Archive",()=>act(n.id,"PATCH","",{archived:!n.archived}),"small"));
    controls.append(button("Trash",()=>act(n.id,"DELETE"),"small danger"));
   }
   item.append(controls);grid.append(item);
  });
 };
 search.addEventListener("input",draw);sort.addEventListener("change",draw);draw();root.append(grid);
 root.append(element("p","disclaimer","Notes are stored in Cloudflare D1. Each API request verifies your Cloudflare Access token and limits database operations to your own account. Classification labels describe sensitivity; they are not a substitute for your organisation's data-handling policy."));
 return root;
}
function renderSecurity(){
 const root=element("div","page-stack"),panel=card("Access status",element("p","muted","Authenticated through Cloudflare Access. The Worker verifies the signed identity token before serving the workspace or notes API."));
 const details=element("dl","details");[["Identity",identity.name],["Session mode","Cloudflare Access"],["Notes storage","Cloudflare D1"],["Authorization","Server-side, per-user"]].forEach(([k,v])=>details.append(element("dt","muted",k),element("dd","",v)));
 panel.append(details);const list=element("ul","security-list");
 ["Access allow policy restricts the development hostname to approved identities.","The Worker validates token signature, issuer, audience and expiry.","Every note query is scoped to a hash of the authenticated subject.","Write requests require same-origin JSON and validated fields.","No API keys or Tunnel credentials are stored in this repository."].forEach(x=>list.append(element("li","",x)));
 root.append(panel,card("Security controls",list));return root;
}
function render(){
 const view=$("view");view.replaceChildren();
 const pages={dashboard:renderDashboard,notes:renderNotes,tasks:renderTasks,announcements:renderAnnouncements,team:renderTeam,security:renderSecurity};
 view.append((pages[currentPage]||renderDashboard)());
}
async function init(){
 $("nav").querySelectorAll("[data-page]").forEach(b=>b.addEventListener("click",()=>setPage(b.dataset.page)));
 $("menu-toggle").addEventListener("click",()=>$("sidebar").classList.toggle("open"));
 $("theme-toggle").addEventListener("click",()=>{const next=document.documentElement.dataset.theme==="dark"?"light":"dark";document.documentElement.dataset.theme=next;STORE.write("theme",next);});
 document.documentElement.dataset.theme=STORE.read("theme",matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light");
 try{const me=await api("/api/me");identity={name:me.name||"Workspace member"};await loadNotes();}
 catch(error){notesError=error.message;notesReady=false;if(error.message.includes("session"))notify(error.message);}
 $("identity-label").textContent=identity.name;setPage("dashboard");
}
init();
