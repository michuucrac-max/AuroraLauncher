(() => {
"use strict";
const $=id=>document.getElementById(id),storageKey="aurora.preferences.v2";
const defaults={dynamicImages:[],language:"en",theme:"system",wallpaper:"mist",accent:"#9a8bd0",wallpaperUrl:"",wallpaperData:"",wallpaperFit:"cover",wallpaperMediaType:"image",iconStyle:"squircle",font:"system",textScale:100,fontWeight:"400",timeFormat:"24",showDate:true,showClock:true,columns:4,iconSize:56,gridGap:18,showLabels:true,greeting:"A little space for everything.",sort:"alpha",hiddenApps:[],favorites:[],appOverrides:{},doubleTap:false,mollyUrl:"",weatherMood:"auto",widgets:[{id:"clock",type:"clock",title:"Local time",icon:"◷",size:"wide",font:"system",style:"glass"},{id:"weather",type:"weather",title:"Weather",icon:"☁",size:"medium",font:"system",style:"glass"},{id:"molly",type:"molly",title:"Molly's Heaven",icon:"M",size:"wide",font:"rounded",style:"gradient"}]};
const strings={
en:{favorites:"Favorites",everyday:"Your everyday apps",mollyLink:"Community and website",gestureHint:"Swipe up for apps · Swipe down for web search · Swipe right for news",library:"YOUR LIBRARY",allApps:"All apps",widgets:"Widgets",widgetsSoon:"Personal dashboard",localTime:"LOCAL TIME",weather:"WEATHER",weatherSetup:"Choose a weather mood in settings. Live weather will be added later.",mollyWidget:"Your community, one tap away.",openWebsite:"Open website",latest:"THE LATEST",discover:"Discover",auroraNewsTitle:"A calmer space for your everyday apps.",auroraNewsBody:"Personalize your home screen, organize your apps and make the launcher feel like yours.",mollyNewsBody:"Updates and information from the Molly community.",home:"Home",drawer:"Drawer",searchWeb:"Search the web",searchApps:"Search apps",noApps:"No apps in this category.",noFavorites:"Your favorite apps will appear here.",searchPrompt:"Enter a search term."},
es:{favorites:"Favoritas",everyday:"Tus aplicaciones de siempre",mollyLink:"Comunidad y sitio web",gestureHint:"Desliza arriba para apps · Abajo para buscar · Derecha para noticias",library:"TU BIBLIOTECA",allApps:"Todas las apps",widgets:"Widgets",widgetsSoon:"Panel personal",localTime:"HORA LOCAL",weather:"CLIMA",weatherSetup:"Elige un ambiente climático en ajustes. El clima en vivo llegará más adelante.",mollyWidget:"Tu comunidad, a un toque de distancia.",openWebsite:"Abrir sitio web",latest:"LO MÁS RECIENTE",discover:"Descubrir",auroraNewsTitle:"Un espacio más tranquilo para tus aplicaciones.",auroraNewsBody:"Personaliza tu inicio, organiza tus aplicaciones y haz que Aurora sea tuyo.",mollyNewsBody:"Novedades e información de la comunidad Molly.",home:"Inicio",drawer:"Cajón",searchWeb:"Buscar en Internet",searchApps:"Buscar aplicaciones",noApps:"No hay aplicaciones en esta categoría.",noFavorites:"Tus aplicaciones favoritas aparecerán aquí.",searchPrompt:"Escribe algo para buscar."}
};
let prefs=load(),apps=[],active="home",category="All",drawerPage=0,touch=null,lastTap={id:"",time:0},wallpaperObjectUrl="";
const clock=$("clock"),date=$("date"),search=$("app-search"),grid=$("app-grid"),drawer=$("news-drawer");
function load(){try{return {...defaults,...JSON.parse(localStorage.getItem(storageKey)||"{}")}}catch(_){return {...defaults}}}
function save(){try{localStorage.setItem(storageKey,JSON.stringify(prefs));$("saved-indicator").textContent="Saved on this device"}catch(_){$("saved-indicator").textContent="Storage limit reached"}}
function tr(key){return (strings[prefs.language]||strings.en)[key]||strings.en[key]||key}
function translate(){document.documentElement.lang=prefs.language;document.querySelectorAll("[data-i18n]").forEach(el=>{el.textContent=tr(el.dataset.i18n)});search.placeholder=tr("searchApps")}
function fontStack(n){return ({rounded:'"Trebuchet MS","Arial Rounded MT Bold",system-ui,sans-serif',serif:'Georgia,"Times New Roman",serif',mono:'ui-monospace,Consolas,monospace',system:'system-ui,-apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif'})[n]||"system-ui"}
function applyWallpaper(){
 let preset=prefs.wallpaper;
 if(preset==="dynamic"){const h=new Date().getHours();preset=h>=6&&h<11?"mist":h>=11&&h<17?"ocean":h>=17&&h<20?"rose":"midnight";if(prefs.weatherMood!=="auto")preset=({sunny:"ocean",cloudy:"mist",rainy:"ocean",night:"midnight"})[prefs.weatherMood]||preset}
 document.body.dataset.wallpaper=preset;
 const dynamic=prefs.wallpaper==="dynamic"&&Array.isArray(prefs.dynamicImages)&&prefs.dynamicImages.length?prefs.dynamicImages[(new Date().getHours()<6?3:new Date().getHours()<12?0:new Date().getHours()<18?1:2)%prefs.dynamicImages.length]:"";
 const custom=dynamic||prefs.wallpaperData||wallpaperObjectUrl||prefs.wallpaperUrl;
 const video=$("wallpaper-video");
 const mediaType=wallpaperObjectUrl?"video":(dynamic||prefs.wallpaperData?"image":(prefs.wallpaperMediaType||"image"));
 if(custom&&mediaType==="video"){
   if(video.src!==custom){video.src=custom;video.load()}
   video.hidden=false;video.play().catch(()=>{});
   document.body.classList.add("video-wallpaper");
   document.body.classList.remove("custom-wallpaper");
   document.body.style.removeProperty("--custom-wallpaper");
 }else if(custom){
   video.pause();video.removeAttribute("src");video.load();video.hidden=true;
   document.body.classList.remove("video-wallpaper");
   document.body.classList.add("custom-wallpaper");
   document.body.style.setProperty("--custom-wallpaper",'url("'+custom.replace(/["\\)]/g,"")+'")');
   document.body.style.setProperty("--wallpaper-fit",prefs.wallpaperFit);
 }else{
   video.pause();video.removeAttribute("src");video.load();video.hidden=true;
   document.body.classList.remove("video-wallpaper","custom-wallpaper");
   document.body.style.removeProperty("--custom-wallpaper");
 }
}
function apply(){
 const root=document.documentElement;
 if(prefs.theme==="system")root.removeAttribute("data-theme");else root.dataset.theme=prefs.theme;
 root.style.setProperty("--accent",prefs.accent);root.style.setProperty("--font-family",fontStack(prefs.font));root.style.setProperty("--text-scale",String(prefs.textScale/100));root.style.setProperty("--columns",prefs.columns);root.style.setProperty("--icon-size",prefs.iconSize+"px");root.style.setProperty("--grid-gap",prefs.gridGap+"px");root.style.setProperty("--app-font-weight",prefs.fontWeight);root.dataset.iconStyle=prefs.iconStyle||"squircle";
 document.body.classList.toggle("hide-labels",!prefs.showLabels);$("date").hidden=!prefs.showDate;$("clock").hidden=!prefs.showClock;$("greeting").textContent=prefs.greeting;
 applyWallpaper();translate();updateClock();
}
function updateClock(){const now=new Date(),fmt={hour:"2-digit",minute:"2-digit",hour12:prefs.timeFormat==="12"};const time=new Intl.DateTimeFormat(prefs.language==="es"?"es":"en",fmt).format(now);const day=new Intl.DateTimeFormat(prefs.language==="es"?"es":"en",{weekday:"long",day:"numeric",month:"long"}).format(now);clock.textContent=time;date.textContent=day;const wc=$("widget-clock"),wd=$("widget-date");if(wc)wc.textContent=time;if(wd)wd.textContent=day}
function classify(app){
 const s=(app.label+" "+app.packageName).toLowerCase();
 if(/game|play|roblox|minecraft|clash|pubg|fortnite|steam/.test(s))return "Games";
 if(/camera|photo|gallery|video|music|spotify|youtube|netflix|media/.test(s))return "Media";
 if(/discord|telegram|whatsapp|messenger|instagram|facebook|social|snapchat|tiktok/.test(s))return "Social";
 if(/calendar|clock|calculator|file|drive|docs|office|note|mail|gmail|settings|browser/.test(s))return "Productivity";
 return "Other";
}
function appData(app){const o=prefs.appOverrides[app.packageName]||{};return {...app,label:o.name||app.label,icon:o.icon||app.icon||"",category:o.category||classify(app)}}
function visibleApps(){return apps.filter(a=>!prefs.hiddenApps.includes(a.packageName)).map(appData)}
function openExternal(url){try{if(window.AuroraAndroid&&window.AuroraAndroid.openExternal(url))return true;window.open(url,"_blank","noopener");return true}catch(_){return false}}
function launch(app){
 const now=Date.now(),id=app.packageName;
 if(prefs.doubleTap&&!(lastTap.id===id&&now-lastTap.time<450)){lastTap={id,time:now};$("status").textContent=prefs.language==="es"?"Toca otra vez para abrir":"Tap again to open";return}
 lastTap={id,time:now};
 if(window.AuroraAndroid&&window.AuroraAndroid.launchApp(app.packageName))$("status").textContent="Opening "+app.label;else $("status").textContent="Unable to open app";
}
function appButton(app){
 const b=document.createElement("button");b.type="button";b.className="app-item";b.setAttribute("aria-label","Open "+app.label);
 let icon;if(app.icon){icon=document.createElement("img");icon.src=app.icon;icon.alt="";icon.loading="lazy";icon.className="app-icon";icon.onerror=()=>{icon.replaceWith(fallbackIcon(app.label))}}else icon=fallbackIcon(app.label);
 const label=document.createElement("span");label.className="app-name";label.textContent=app.label;label.style.fontWeight=prefs.fontWeight;b.append(icon,label);
 if(prefs.favorites.includes(app.packageName)){const star=document.createElement("span");star.className="app-favorite";star.textContent="★";b.append(star)}
 b.addEventListener("click",()=>launch(app));return b;
}
function fallbackIcon(label){const e=document.createElement("span");e.className="app-icon";e.textContent=label.trim().split(/\s+/).slice(0,2).map(x=>x[0]||"").join("").toUpperCase();return e}
function renderHome(){const target=$("favorite-grid"),all=visibleApps(),selected=prefs.favorites.length?all.filter(a=>prefs.favorites.includes(a.packageName)):all.slice(0,8);const frag=document.createDocumentFragment();if(!selected.length){const p=document.createElement("p");p.className="empty-state";p.textContent=tr("noFavorites");frag.append(p)}else selected.slice(0,8).forEach(a=>frag.append(appButton(a)));target.replaceChildren(frag)}
function renderCategories(){
 const icons={All:"✨",Social:"💬",Games:"🎮",Productivity:"🗂️",Media:"🎵",Other:"📦"};
 const host=$("category-strip");
 const all=["All",...new Set(visibleApps().map(a=>a.category))];
 if(!all.includes(category))category="All";
 host.replaceChildren();
 all.forEach(cat=>{
   const b=document.createElement("button");
   b.type="button";
   b.className="category-chip"+(category===cat?" active":"");
   b.textContent=icons[cat]||"📁";
   b.title=cat;
   b.setAttribute("aria-label",cat);
   b.setAttribute("aria-pressed",String(category===cat));
   b.addEventListener("click",()=>{category=cat;drawerPage=0;renderCategories();renderApps()});
   host.append(b);
 });
 host.hidden=false;
 $("apps-screen").dataset.categoriesReady="true";
}
function renderApps(){
 const q=search.value.trim().toLocaleLowerCase();
 let list=visibleApps().filter(a=>(category==="All"||a.category===category)&&a.label.toLocaleLowerCase().includes(q));
 list.sort((a,b)=>prefs.sort==="favorites"?(Number(prefs.favorites.includes(b.packageName))-Number(prefs.favorites.includes(a.packageName))||a.label.localeCompare(b.label)):a.label.localeCompare(b.label));
 const pageSize=16,pageCount=Math.max(1,Math.ceil(list.length/pageSize));
 drawerPage=Math.min(drawerPage,pageCount-1);
 const start=drawerPage*pageSize,shown=list.slice(start,start+pageSize);
 $("app-count").textContent=String(list.length);
 const frag=document.createDocumentFragment();
 if(!shown.length){const p=document.createElement("p");p.className="empty-state";p.textContent=tr("noApps");frag.append(p)}
 else shown.forEach(a=>frag.append(appButton(a)));
 grid.replaceChildren(frag);
 $("drawer-page-label").textContent=(drawerPage+1)+" / "+pageCount;
 $("drawer-pagination").hidden=pageCount<=1;
 $("drawer-page-prev").disabled=drawerPage===0;
 $("drawer-page-next").disabled=drawerPage>=pageCount-1;
 $("drawer-content").scrollTop=0;
 requestAnimationFrame(syncRail);
}
$("drawer-page-prev").addEventListener("click",()=>{if(drawerPage>0){drawerPage--;renderApps()}});
$("drawer-page-next").addEventListener("click",()=>{drawerPage++;renderApps()});
function renderAppPreferences(){
 const host=$("app-preferences");host.replaceChildren();
 apps.map(appData).forEach(app=>{
 const row=document.createElement("div");row.className="app-edit-row";
 const name=document.createElement("input");name.type="text";name.value=app.label;name.placeholder="Display name";name.setAttribute("aria-label","Display name for "+app.label);
 const icon=document.createElement("input");icon.type="url";const savedCover=(prefs.appOverrides[app.packageName]||{}).icon||"";icon.value=savedCover.startsWith("http")?savedCover:"";icon.placeholder="Cover image URL";icon.setAttribute("aria-label","Cover image URL for "+app.label);
 const coverFile=document.createElement("input");coverFile.type="file";coverFile.accept="image/*";coverFile.setAttribute("aria-label","Upload app cover for "+app.label);
 coverFile.addEventListener("change",e=>{const file=e.target.files&&e.target.files[0];if(!file)return;if(file.size>500000){$("saved-indicator").textContent="Cover image must be under 500 KB";return}const reader=new FileReader();reader.onload=()=>{prefs.appOverrides[app.packageName]={...(prefs.appOverrides[app.packageName]||{}),icon:String(reader.result)};save();renderAll();renderAppPreferences()};reader.readAsDataURL(file)});
 const fav=document.createElement("button");fav.type="button";fav.className="favorite-toggle";fav.textContent=prefs.favorites.includes(app.packageName)?"★":"☆";
 fav.addEventListener("click",()=>{prefs.favorites=prefs.favorites.includes(app.packageName)?prefs.favorites.filter(x=>x!==app.packageName):[...prefs.favorites,app.packageName];save();renderAppPreferences();renderHome()});
 const hide=document.createElement("button");hide.type="button";hide.className="favorite-toggle";const isHidden=prefs.hiddenApps.includes(app.packageName);hide.textContent=isHidden?"＋":"−";hide.title=isHidden?"Show app":"Hide app";hide.addEventListener("click",()=>{prefs.hiddenApps=isHidden?prefs.hiddenApps.filter(x=>x!==app.packageName):[...prefs.hiddenApps,app.packageName];save();renderAll()});
 const categorySelect=document.createElement("select");categorySelect.setAttribute("aria-label","App category");["Social","Games","Productivity","Media","Other"].forEach(cat=>{const opt=document.createElement("option");opt.value=cat;opt.textContent=cat;opt.selected=app.category===cat;categorySelect.append(opt)});
 const saveRow=()=>{prefs.appOverrides[app.packageName]={...(prefs.appOverrides[app.packageName]||{}),name:name.value.trim()||app.label,icon:icon.value.trim()||((prefs.appOverrides[app.packageName]||{}).icon||""),category:categorySelect.value};save();renderAll()};
 name.addEventListener("change",saveRow);icon.addEventListener("change",saveRow);categorySelect.addEventListener("change",saveRow);
 row.append(name,icon,coverFile,categorySelect,fav,hide);host.append(row);
 });
}

function ensureWidgets(){if(!Array.isArray(prefs.widgets))prefs.widgets=defaults.widgets.map(w=>({...w}));if(!prefs.widgets.some(w=>w.id==="molly"))prefs.widgets.push({...defaults.widgets.find(w=>w.id==="molly")})}
function renderWidgets(){
 ensureWidgets();const host=$("widget-grid");if(!host)return;host.replaceChildren();
 prefs.widgets.forEach(w=>{
  const card=document.createElement("article");card.className="widget-card widget-size-"+(w.size||"medium")+" widget-style-"+(w.style||"glass");card.style.setProperty("--widget-font",({rounded:'"Trebuchet MS",system-ui,sans-serif',serif:"Georgia,serif",mono:"ui-monospace,monospace",system:"system-ui,sans-serif"})[w.font]||"system-ui");
  const head=document.createElement("div");head.className="widget-card-heading";const icon=document.createElement("span");icon.className="widget-icon";icon.textContent=w.icon||"✦";const title=document.createElement("p");title.className="eyebrow";title.textContent=w.title||"Widget";head.append(icon,title);card.append(head);
  if(w.type==="clock"){const v=document.createElement("strong");v.id="widget-clock";v.textContent=clock.textContent;const d=document.createElement("span");d.id="widget-date";d.textContent=date.textContent;card.append(v,d)}
  else if(w.type==="weather"){const v=document.createElement("strong");v.textContent="Weather";const d=document.createElement("span");d.textContent="A calm space for your day.";card.append(v,d)}
  else if(w.type==="molly"){const v=document.createElement("strong");v.textContent="Molly's Heaven";const d=document.createElement("span");d.textContent="Your community, one tap away.";const b=document.createElement("button");b.type="button";b.textContent="Open Molly";b.addEventListener("click",openMolly);card.append(v,d,b)}
  else{const p=document.createElement("p");p.className="widget-text-content";p.textContent=w.body||"Your text";card.append(p)}
  const controls=document.createElement("div");controls.className="widget-controls";
  [["up","↑","Move up"],["down","↓","Move down"],["size","↗","Resize"],["edit","✎","Edit"]].forEach(([a,l,t])=>{const b=document.createElement("button");b.type="button";b.dataset.action=a;b.dataset.id=w.id;b.textContent=l;b.setAttribute("aria-label",t);controls.append(b)});
  if(w.type==="text"){const b=document.createElement("button");b.type="button";b.dataset.action="delete";b.dataset.id=w.id;b.textContent="×";b.setAttribute("aria-label","Delete widget");controls.append(b)}
  const font=document.createElement("select");font.dataset.widgetFont=w.id;font.setAttribute("aria-label","Widget font");[["system","System"],["rounded","Rounded"],["serif","Serif"],["mono","Mono"]].forEach(([v,l])=>{const o=document.createElement("option");o.value=v;o.textContent=l;o.selected=(w.font||"system")===v;font.append(o)});
  const style=document.createElement("select");style.dataset.widgetStyle=w.id;style.setAttribute("aria-label","Widget style");[["glass","Glass"],["soft","Soft"],["outline","Outline"],["gradient","Gradient"]].forEach(([v,l])=>{const o=document.createElement("option");o.value=v;o.textContent=l;o.selected=(w.style||"glass")===v;style.append(o)});
  controls.append(font,style);card.append(controls);host.append(card);
 });
}
function addTextWidget(){const title=window.prompt("Widget title","My note");if(title===null)return;const body=window.prompt("Text to display","Write something…");if(body===null)return;prefs.widgets.push({id:"text-"+Date.now(),type:"text",title:title.trim()||"My note",body,icon:"✎",size:"medium",font:"system",style:"glass"});save();renderWidgets()}
$("widget-add-text").addEventListener("click",addTextWidget);
$("widget-grid").addEventListener("click",e=>{
 const b=e.target.closest("button[data-action]");if(!b)return;const i=prefs.widgets.findIndex(w=>w.id===b.dataset.id);if(i<0)return;const w=prefs.widgets[i],a=b.dataset.action;
 if(a==="up"&&i>0)[prefs.widgets[i-1],prefs.widgets[i]]=[prefs.widgets[i],prefs.widgets[i-1]];
 if(a==="down"&&i<prefs.widgets.length-1)[prefs.widgets[i+1],prefs.widgets[i]]=[prefs.widgets[i],prefs.widgets[i+1]];
 if(a==="size")w.size=({small:"medium",medium:"wide",wide:"small"})[w.size||"medium"];
 if(a==="edit"){const t=window.prompt("Widget title",w.title||"");if(t===null)return;w.title=t;if(w.type==="text"){const p=window.prompt("Widget text",w.body||"");if(p===null)return;w.body=p}const ic=window.prompt("Widget icon",w.icon||"✦");if(ic!==null)w.icon=ic}
 if(a==="delete"&&w.type==="text")prefs.widgets.splice(i,1);save();renderWidgets();
});
$("widget-grid").addEventListener("change",e=>{const id=e.target.dataset.widgetFont||e.target.dataset.widgetStyle,w=prefs.widgets.find(x=>x.id===id);if(!w)return;if(e.target.dataset.widgetFont)w.font=e.target.value;if(e.target.dataset.widgetStyle)w.style=e.target.value;save();renderWidgets()});
function renderAll(){renderCategories();renderApps();renderHome();renderAppPreferences();renderWidgets();requestAnimationFrame(syncRail)}
function go(screen){
 if(!["home","apps","news","widgets"].includes(screen)||screen===active)return;
 const order=["apps","widgets","home","news"],direction=order.indexOf(screen)>order.indexOf(active)?"next":"previous";
 active=screen;
 document.querySelectorAll(".screen").forEach(el=>{el.classList.toggle("active",el.dataset.screen===screen);el.dataset.direction=direction});
 if(screen==="apps"){$("drawer-content").scrollTop=0;requestAnimationFrame(syncRail)}
 if(screen==="widgets")renderWidgets();
 syncRail();
}
$("drawer-search-toggle").addEventListener("click",()=>{$("drawer-search-field").hidden=false;$("app-search").focus()});
$("drawer-search-close").addEventListener("click",()=>{$("drawer-search-field").hidden=true;search.value="";renderApps()});
function showNews(){drawer.classList.add("open");drawer.setAttribute("aria-hidden","false")}
function hideNews(){drawer.classList.remove("open");drawer.setAttribute("aria-hidden","true")}
$("news-close").addEventListener("click",hideNews);$("news-open").addEventListener("click",showNews);
const MOLLY_INVITE="https://discord.gg/Ep5PucrYQP";function openMolly(){openExternal(MOLLY_INVITE)}
["molly-open","molly-news-open","molly-info-open"].forEach(id=>$(id).addEventListener("click",openMolly));
$("web-search-form").addEventListener("submit",e=>{e.preventDefault();const q=$("web-search-input").value.trim();if(!q){$("web-search-input").placeholder=tr("searchPrompt");return}openExternal($("search-engine").value+encodeURIComponent(q));$("web-search-panel").hidden=true});
const openWebSearch=()=>{$("web-search-panel").hidden=false;requestAnimationFrame(()=>$("web-search-input").focus())};const closeWebSearch=()=>{$("web-search-panel").hidden=true;$("web-search-input").blur()};$("web-search-open").addEventListener("click",openWebSearch);$("web-search-close").addEventListener("click",closeWebSearch);
const backdrop=$("settings-backdrop");const openConfig=()=>{backdrop.hidden=false;renderAppPreferences()};$("settings-open").addEventListener("click",openConfig);$("aurora-config-open").addEventListener("click",openConfig);$("settings-close").addEventListener("click",()=>backdrop.hidden=true);backdrop.addEventListener("click",e=>{if(e.target===backdrop)backdrop.hidden=true});document.addEventListener("keydown",e=>{if(e.key==="Escape"){backdrop.hidden=true;hideNews();$("web-search-panel").hidden=true}});
document.querySelectorAll(".settings-tab").forEach(tab=>tab.addEventListener("click",()=>{document.querySelectorAll(".settings-tab").forEach(x=>x.classList.toggle("active",x===tab));document.querySelectorAll(".settings-page").forEach(x=>x.classList.toggle("active",x.dataset.page===tab.dataset.tab))}));
const map={language:"language",theme:"theme",wallpaper:"wallpaper",accent:"accent","wallpaper-fit":"wallpaperFit","icon-style":"iconStyle",font:"font","text-scale":"textScale","font-weight":"fontWeight","time-format":"timeFormat","show-date":"showDate","show-clock":"showClock",columns:"columns","icon-size":"iconSize","grid-gap":"gridGap","show-labels":"showLabels","greeting-text":"greeting",sort:"sort","double-tap":"doubleTap","weather-mood":"weatherMood"};
function sync(){Object.entries(map).forEach(([id,key])=>{const el=$(id);if(el){if(el.type==="checkbox")el.checked=!!prefs[key];else el.value=prefs[key]??""}});$("wallpaper-url").value=prefs.wallpaperUrl||"";$("text-scale-value").textContent=prefs.textScale+"%";$("icon-size-value").textContent=prefs.iconSize+" px";$("grid-gap-value").textContent=prefs.gridGap+" px"}
Object.entries(map).forEach(([id,key])=>$(id).addEventListener("input",e=>{const el=e.currentTarget;prefs[key]=el.type==="checkbox"?el.checked:(["textScale","iconSize","gridGap","columns"].includes(key)?Number(el.value):el.value);if(id==="text-scale")$("text-scale-value").textContent=prefs.textScale+"%";if(id==="icon-size")$("icon-size-value").textContent=prefs.iconSize+" px";if(id==="grid-gap")$("grid-gap-value").textContent=prefs.gridGap+" px";apply();save();if(key==="language")renderAll()}));
function detectMediaType(raw){
 try{const path=new URL(raw,location.href).pathname.toLowerCase();if(/\.(mp4|webm|ogv|mov|m4v|m3u8)$/.test(path))return "video";if(/\.(gif|apng|png|jpe?g|webp|avif|bmp|svg)$/.test(path))return "image"}catch(_){}
 return new Promise(resolve=>{const img=new Image();let settled=false;const done=v=>{if(!settled){settled=true;resolve(v)}};img.onload=()=>done("image");img.onerror=()=>{const v=document.createElement("video");v.preload="metadata";v.onloadedmetadata=()=>done("video");v.onerror=()=>done("image");v.src=raw;setTimeout(()=>done("image"),5000)};img.src=raw;setTimeout(()=>done("image"),5000)});
}
$("wallpaper-url").addEventListener("change",async e=>{const url=e.target.value.trim();if(wallpaperObjectUrl){URL.revokeObjectURL(wallpaperObjectUrl);wallpaperObjectUrl=""}prefs.wallpaperUrl=url;prefs.wallpaperData="";if(!url){prefs.wallpaperMediaType="image";apply();save();return}try{prefs.wallpaperMediaType=await detectMediaType(url);apply();save();$("saved-indicator").textContent=prefs.wallpaperMediaType==="video"?"Video background detected":"Image / GIF background detected"}catch(_){prefs.wallpaperMediaType="image";apply();save()}});
$("wallpaper-file").addEventListener("change",e=>{
 const file=e.target.files&&e.target.files[0];if(!file)return;
 if(file.type.startsWith("video/")){
   const video=$("wallpaper-video");if(wallpaperObjectUrl)URL.revokeObjectURL(wallpaperObjectUrl);wallpaperObjectUrl=URL.createObjectURL(file);video.src=wallpaperObjectUrl;video.hidden=false;video.play().catch(()=>{});document.body.classList.add("video-wallpaper");document.body.classList.remove("custom-wallpaper");prefs.wallpaperData="";prefs.wallpaperUrl="";prefs.wallpaperMediaType="image";save();$("saved-indicator").textContent="Video wallpaper active for this session";return;
 }
 if(file.size>1100000){$("saved-indicator").textContent="Image too large (max 1.1 MB)";return}
 const reader=new FileReader();reader.onload=()=>{if(wallpaperObjectUrl){URL.revokeObjectURL(wallpaperObjectUrl);wallpaperObjectUrl=""}prefs.wallpaperData=String(reader.result);prefs.wallpaperUrl="";prefs.wallpaperMediaType="image";$("wallpaper-url").value="";apply();save()};reader.readAsDataURL(file)
});
$("dynamic-images").addEventListener("change",e=>{
 const files=Array.from(e.target.files||[]).slice(0,4);if(!files.length)return;
 if(wallpaperObjectUrl){URL.revokeObjectURL(wallpaperObjectUrl);wallpaperObjectUrl=""}prefs.wallpaperUrl="";prefs.wallpaperData="";prefs.wallpaperMediaType="image";$("wallpaper-url").value="";
 Promise.all(files.map(file=>new Promise(resolve=>{if(file.size>450000){resolve(null);return}const r=new FileReader();r.onload=()=>resolve(String(r.result));r.onerror=()=>resolve(null);r.readAsDataURL(file)}))).then(items=>{
 const valid=items.filter(Boolean);if(!valid.length){$("saved-indicator").textContent="Choose images under 450 KB each";return}
 prefs.dynamicImages=valid; prefs.wallpaper="dynamic";apply();save();$("saved-indicator").textContent="Dynamic images saved in time order"
 })
});
$("settings-reset").addEventListener("click",()=>{if(wallpaperObjectUrl){URL.revokeObjectURL(wallpaperObjectUrl);wallpaperObjectUrl=""}prefs={...defaults};sync();apply();save();renderAll()});
function loadApps(){try{if(!window.AuroraAndroid){apps=[];$("status").textContent="Preview mode"}else{apps=JSON.parse(window.AuroraAndroid.getApps()).map(x=>({label:String(x.label||"App"),packageName:String(x.packageName||""),icon:String(x.icon||"")})).filter(x=>x.packageName);$("status").textContent="Apps loaded"}}catch(_){apps=[];$("status").textContent="Could not load apps"}renderAll()}
$("refresh-button").addEventListener("click",loadApps);search.addEventListener("input",()=>{drawerPage=0;renderApps()});
const launcher=$("launcher");
launcher.addEventListener("touchstart",e=>{
 if(e.touches.length!==1)return;
 const target=e.target;
 if(target.closest("button,a,input,select,textarea,.topbar,.drawer-content,.drawer-category-dock,.settings-backdrop,.news-drawer,.web-search-panel,.widget-controls")){touch=null;return}
 touch={x:e.touches[0].clientX,y:e.touches[0].clientY,at:Date.now()};
},{passive:true});
launcher.addEventListener("touchend",e=>{
 if(!touch||e.changedTouches.length!==1)return;
 const dx=e.changedTouches[0].clientX-touch.x,dy=e.changedTouches[0].clientY-touch.y,duration=Date.now()-touch.at;touch=null;
 const ax=Math.abs(dx),ay=Math.abs(dy);
 if(duration>900||Math.max(ax,ay)<100)return;
 if(!$("web-search-panel").hidden){if(ay>120&&dy<0&&ay>ax*1.6)closeWebSearch();return}
 if(drawer.classList.contains("open")){if(ax>120&&dx<0&&ax>ay*1.7)hideNews();return}
 if(ax>ay*1.7&&ax>100){
  const order=["apps","widgets","home","news"],index=order.indexOf(active),next=dx<0?index+1:index-1;
  if(next>=0&&next<order.length)go(order[next]);return;
 }
 if(active==="home"&&ay>ax*1.8&&ay>140){if(dy<0)go("apps");else openWebSearch()}
},{passive:true});
launcher.addEventListener("touchcancel",()=>{touch=null},{passive:true});
const rail=$("scroll-rail"),thumb=$("scroll-thumb");
function syncRail(){
 const el=$("drawer-content");
 const max=el.scrollHeight-el.clientHeight;
 if(max<=2){rail.style.opacity="0";rail.setAttribute("aria-hidden","true");return}
 rail.style.opacity="1";rail.setAttribute("aria-hidden","false");
 const ratio=el.clientHeight/el.scrollHeight;
 const thumbPercent=Math.max(12,ratio*100);
 thumb.style.height=thumbPercent+"%";
 thumb.style.top=(el.scrollTop/max)*(100-thumbPercent)+"%";
}
$("drawer-content").addEventListener("scroll",syncRail,{passive:true});
window.addEventListener("resize",syncRail);
let railDrag=false;
rail.addEventListener("pointerdown",e=>{railDrag=true;rail.setPointerCapture(e.pointerId);moveRail(e)});
rail.addEventListener("pointermove",e=>{if(railDrag)moveRail(e)});
rail.addEventListener("pointerup",()=>railDrag=false);
function moveRail(e){
 const r=rail.getBoundingClientRect(),p=Math.max(0,Math.min(1,(e.clientY-r.top)/r.height));
 const el=$("drawer-content");
 el.scrollTop=p*(el.scrollHeight-el.clientHeight);
}

sync();apply();loadApps();updateClock();syncRail();setInterval(()=>{updateClock();if(prefs.wallpaper==="dynamic")applyWallpaper()},60000);
window.matchMedia("(prefers-color-scheme: dark)").addEventListener?.("change",()=>{if(prefs.theme==="system")apply()});
})();