/* SecureWork Hub — static demonstration only.
   Never treat browser-side checks or localStorage as security controls. */
const $ = (id) => document.getElementById(id);
const STORE = {
  read(key, fallback) {
    try { const value = localStorage.getItem("swh:" + key); return value ? JSON.parse(value) : fallback; }
    catch { return fallback; }
  },
  write(key, value) {
    try { localStorage.setItem("swh:" + key, JSON.stringify(value)); }
    catch { notify("Browser storage is unavailable."); }
  }
};
const uid = () => (crypto.randomUUID ? crypto.randomUUID() : String(Date.now()) + Math.random().toString(16).slice(2));
const dateLabel = (value) => new Date(value).toLocaleDateString(undefined, {month:"short",day:"numeric",year:"numeric"});
const escapeText = (value) => String(value ?? "");
const demoPeople = [
  ["Team Member 01","Leadership","Executive"],["Team Member 02","Engineering","Technology"],
  ["Team Member 03","Security","Security"],["Team Member 04","Platform Engineer","Technology"],
  ["Team Member 05","People Operations","People"],["Team Member 06","Finance","Operations"],
  ["Team Member 07","Product Designer","Product"],["Team Member 08","Support","Operations"]
].map(([name,role,department]) => ({name,role,department}));
const defaults = {
  announcements:[
    {id:"a1",title:"Welcome to SecureWork Hub",body:"This is a sample workspace. Explore the dashboard and private-notes demo.",date:"2026-12-01",by:"Workspace team"},
    {id:"a2",title:"Security reminder",body:"Use approved accounts and report suspicious activity through your organisation's security process.",date:"2026-12-02",by:"Security team"}
  ],
  tasks:[
    {id:"t1",title:"Review access policy checklist",owner:"Security team",priority:"High",status:"todo"},
    {id:"t2",title:"Prepare staging test plan",owner:"Platform team",priority:"Medium",status:"doing"},
    {id:"t3",title:"Update onboarding guide",owner:"People team",priority:"Low",status:"done"}
  ],
  notes:[
    {id:"n1",title:"Staging review checklist",body:"Confirm Access policies, verify allowed and denied identities, and test logout behaviour.",category:"Security",level:"Internal",pinned:true,favourite:false,archived:false,deleted:false,createdAt:"2026-11-28T09:00:00Z",updatedAt:"2026-12-01T09:00:00Z"},
    {id:"n2",title:"Weekly team sync",body:"Review open tasks, blockers, upcoming milestones, and ownership.",category:"Meetings",level:"Internal",pinned:false,favourite:true,archived:false,deleted:false,createdAt:"2026-11-29T09:00:00Z",updatedAt:"2026-12-01T11:00:00Z"},
    {id:"n3",title:"Product ideas",body:"Collect feedback and prioritise improvements for the next prototype iteration.",category:"Projects",level:"Public",pinned:false,favourite:false,archived:false,deleted:false,createdAt:"2026-11-25T09:00:00Z",updatedAt:"2026-11-25T09:00:00Z"}
  ]
};
let data = {
  announcements:STORE.read("announcements",defaults.announcements),
  tasks:STORE.read("tasks",defaults.tasks),
  notes:STORE.read("notes",defaults.notes)
};
let currentPage = "dashboard";
let noteFilter = "all";
let editingNote = null;
let identity = {email:"demo@example.invalid",name:"Demo User",demo:true};
function persist(key){ STORE.write(key,data[key]); }
function notify(message){
  let node=$("toast");
  if(!node){node=document.createElement("div");node.id="toast";node.className="toast";node.setAttribute("role","status");document.body.append(node);}
  node.textContent=message;node.classList.add("show");
  clearTimeout(node.timer);node.timer=setTimeout(()=>node.classList.remove("show"),2400);
}
function element(tag,cls,text){
  const node=document.createElement(tag);
  if(cls)node.className=cls;
  if(text!==undefined)node.textContent=escapeText(text);
  return node;
}
function button(label,action,kind="secondary"){
  const node=element("button","button "+kind,label);
  node.type="button";node.addEventListener("click",action);return node;
}
function card(title,content){
  const node=element("section","card");
  if(title)node.append(element("h3","card-title",title));
  if(content)node.append(content);
  return node;
}
function setPage(page){
  currentPage=page;
  document.querySelectorAll("[data-page]").forEach(b=>b.classList.toggle("active",b.dataset.page===page));
  $("page-title").textContent=({dashboard:"Overview",notes:"Private notes",tasks:"Tasks",announcements:"Announcements",team:"Team directory",security:"Security centre"})[page]||"Workspace";
  $("sidebar").classList.remove("open");
  render();
}
function renderDashboard(){
  const root=element("div","page-stack");
  const hero=element("section","hero");
  const copy=element("div","");
  copy.append(element("span","eyebrow","SECUREWORK WORKSPACE"),element("h2","","A clearer way to work."),element("p","","A simple space for team updates, tasks and organised notes."));
  hero.append(copy);
  const stats=element("div","stat-grid");
  [["Open tasks",data.tasks.filter(t=>t.status!=="done").length],["Announcements",data.announcements.length],["Team members",demoPeople.length],["Active notes",data.notes.filter(n=>!n.archived&&!n.deleted).length]].forEach(([label,value])=>{
    const item=element("div","stat-card");item.append(element("span","muted",label),element("strong","stat-value",value));stats.append(item);
  });
  root.append(hero,stats);
  const recent=element("div","list");
  data.tasks.slice(0,4).forEach(t=>{const row=element("div","list-row");row.append(element("div","",t.title),element("span","pill",t.status));recent.append(row);});
  root.append(card("Recent tasks",recent));
  return root;
}
function renderAnnouncements(){
  const list=element("div","page-stack");
  data.announcements.forEach(a=>{
    const body=element("div","");body.append(element("p","",a.body),element("span","muted",dateLabel(a.date)+" · "+a.by));
    list.append(card(a.title,body));
  });
  return list;
}
function renderTasks(){
  const root=element("div","page-stack");
  const form=element("form","card form-grid");
  const title=element("input","");title.placeholder="Add a task";title.required=true;title.maxLength=100;
  const owner=element("input","");owner.placeholder="Owner or team";owner.maxLength=60;
  const priority=element("select","");["Low","Medium","High"].forEach(x=>{const o=element("option","",x);priority.append(o);});
  const submit=button("Add task",()=>{}, "primary");submit.type="submit";
  form.append(element("h3","card-title","Create a task"),title,owner,priority,submit);
  form.addEventListener("submit",e=>{e.preventDefault();if(!title.value.trim())return;data.tasks.unshift({id:uid(),title:title.value.trim(),owner:owner.value.trim()||"Unassigned",priority:priority.value,status:"todo"});persist("tasks");render();notify("Task added.");});
  root.append(form);
  const board=element("div","task-board");
  [["todo","To do"],["doing","In progress"],["done","Done"]].forEach(([status,label])=>{
    const column=card(label+" · "+data.tasks.filter(t=>t.status===status).length,element("div","task-list"));
    const list=column.querySelector(".task-list");
    data.tasks.filter(t=>t.status===status).forEach(t=>{
      const item=element("article","task-card");item.append(element("strong","",t.title),element("span","muted",t.owner+" · "+t.priority));
      const controls=element("div","button-row");
      const next=status==="todo"?"doing":status==="doing"?"done":"todo";
      controls.append(button(status==="done"?"Reopen":"Move forward",()=>{t.status=next;persist("tasks");render();},"small"));
      controls.append(button("Delete",()=>{data.tasks=data.tasks.filter(x=>x.id!==t.id);persist("tasks");render();},"small danger"));
      item.append(controls);list.append(item);
    });
    board.append(column);
  });
  root.append(board);return root;
}
function renderTeam(){
  const root=element("div","page-stack");
  const search=element("input","search");search.placeholder="Search demo team";search.setAttribute("aria-label","Search demo team");
  const grid=element("div","team-grid");
  const draw=()=>{grid.replaceChildren();demoPeople.filter(p=>(p.name+p.role+p.department).toLowerCase().includes(search.value.toLowerCase())).forEach(p=>{
    const item=card("",element("div",""));const inner=item.lastChild;
    inner.append(element("div","avatar",p.name.slice(-2)),element("strong","",p.name),element("p","muted",p.role+" · "+p.department));grid.append(item);
  });};
  search.addEventListener("input",draw);draw();root.append(search,grid);return root;
}
function renderNotes(){
  const root=element("div","page-stack");
  const hero=element("section","hero notes-hero");hero.append(element("div","", "YOUR PRIVATE WORKSPACE"),element("h2","","Ideas, organised."),element("p","","Capture, find and organise your notes in one place."));
  root.append(hero);
  const editor=element("form","card");
  const heading=element("h3","card-title",editingNote?"Edit note":"Create a note");
  const title=element("input","");title.placeholder="Note title";title.maxLength=90;title.required=true;
  const body=element("textarea","");body.placeholder="Write your note…";body.required=true;body.rows=5;
  const category=element("select","");["Personal","Meetings","Projects","Security","HR","Engineering","General"].forEach(x=>category.append(element("option","",x)));
  const level=element("select","");["Public","Internal","Confidential","Highly Confidential"].forEach(x=>level.append(element("option","",x)));
  if(editingNote){const n=data.notes.find(x=>x.id===editingNote);if(n){title.value=n.title;body.value=n.body;category.value=n.category;level.value=n.level;}}
  const options=element("div","form-grid");options.append(labelled("Category",category),labelled("Classification",level));
  const actions=element("div","button-row");const save=element("button","button primary",editingNote?"Update note":"Save note");save.type="submit";actions.append(save,button("Clear",()=>{editingNote=null;render();},"secondary"));
  editor.append(heading,title,body,options,actions);
  editor.addEventListener("submit",e=>{
    e.preventDefault();if(!title.value.trim()||!body.value.trim())return;
    const now=new Date().toISOString();
    if(editingNote){const n=data.notes.find(x=>x.id===editingNote);if(n)Object.assign(n,{title:title.value.trim(),body:body.value.trim(),category:category.value,level:level.value,updatedAt:now});}
    else data.notes.unshift({id:uid(),title:title.value.trim(),body:body.value.trim(),category:category.value,level:level.value,pinned:false,favourite:false,archived:false,deleted:false,createdAt:now,updatedAt:now});
    editingNote=null;persist("notes");render();notify("Note saved.");
  });
  root.append(editor);
  const toolbar=element("div","toolbar");
  const search=element("input","search");search.placeholder="Search notes";search.setAttribute("aria-label","Search notes");
  const sort=element("select","");[["updated","Recently updated"],["created","Date created"],["az","Title A–Z"]].forEach(([v,l])=>{const o=element("option","",l);o.value=v;sort.append(o);});
  toolbar.append(search,sort);root.append(toolbar);
  const tabs=element("div","tabs");
  [["all","All notes"],["pinned","Pinned"],["favourite","Favourites"],["archived","Archived"],["deleted","Trash"]].forEach(([v,l])=>tabs.append(button(l,()=>{noteFilter=v;render();},"tab "+(noteFilter===v?"selected":""))));
  root.append(tabs);
  const grid=element("div","notes-grid");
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
    grid.replaceChildren();
    if(!items.length){grid.append(element("div","empty-state","No notes in this view yet."));return;}
    items.forEach(n=>{
      const item=element("article","note-card");const meta=element("div","note-meta");meta.append(element("span","pill",n.category),element("span","classification",n.level));
      item.append(meta,element("h3","",n.title),element("p","note-preview",n.body),element("span","muted","Updated "+dateLabel(n.updatedAt)));
      const controls=element("div","button-row");
      if(n.deleted){
        controls.append(button("Restore",()=>{n.deleted=false;persist("notes");render();},"small"));
        controls.append(button("Delete forever",()=>{if(confirm("Permanently delete this demo note?")){data.notes=data.notes.filter(x=>x.id!==n.id);persist("notes");render();}},"small danger"));
      }else{
        controls.append(button("Edit",()=>{editingNote=n.id;render();},"small"));
        controls.append(button(n.pinned?"Unpin":"Pin",()=>{n.pinned=!n.pinned;persist("notes");render();},"small"));
        controls.append(button(n.favourite?"Unfavourite":"Favourite",()=>{n.favourite=!n.favourite;persist("notes");render();},"small"));
        controls.append(button(n.archived?"Unarchive":"Archive",()=>{n.archived=!n.archived;persist("notes");render();},"small"));
        controls.append(button("Trash",()=>{n.deleted=true;persist("notes");render();},"small danger"));
      }
      item.append(controls);grid.append(item);
    });
  };
  search.addEventListener("input",draw);sort.addEventListener("change",draw);draw();root.append(grid);
  root.append(element("p","disclaimer","Demo only: notes are stored in this browser's localStorage. Classification labels are visual and do not enforce permissions or encryption."));
  return root;
}
function labelled(text,node){const wrap=element("label","field");wrap.append(element("span","muted",text),node);return wrap;}
function renderSecurity(){
  const root=element("div","page-stack");
  const panel=card("Access status",element("p","muted",identity.demo?"Demo identity · Cloudflare Access is not active on this local preview.":"Identity information was returned by the Cloudflare Access endpoint."));
  const details=element("dl","details");
  [["Identity",identity.email],["Display name",identity.name],["Session mode",identity.demo?"Local demo":"Access-protected hostname"]].forEach(([k,v])=>{details.append(element("dt","muted",k),element("dd","",v));});
  panel.append(details);
  root.append(panel,card("Important security notes",element("ul","security-list")));
  const list=root.querySelector(".security-list");
  ["Configure allow/deny rules and MFA in Cloudflare Access.","Keep Tunnel credentials and API tokens outside Git.","Frontend JavaScript is not a trusted authorization boundary.","LocalStorage notes are not encrypted or shared between users.","Use a Worker/API with server-side authorization before storing real confidential data."].forEach(x=>list.append(element("li","",x)));
  return root;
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
  try{
    const response=await fetch("/cdn-cgi/access/get-identity",{headers:{Accept:"application/json"}});
    if(response.ok){const info=await response.json();if(info.email)identity={email:info.email,name:info.name||info.email.split("@")[0],demo:false};}
  }catch{/* Local demo mode */}
  $("identity-label").textContent=identity.demo?"Demo mode":identity.email;
  setPage("dashboard");
}
init();
