(() => {
  "use strict";
  const $ = id => document.getElementById(id);
  const clock=$("clock"),date=$("date"),search=$("app-search"),grid=$("app-grid");
  const count=$("app-count"),status=$("status"),refreshButton=$("refresh-button");
  const backdrop=$("settings-backdrop");
  const STORAGE_KEY="aurora.preferences.v1";
  const defaults={
    theme:"system",wallpaper:"mist",accent:"#9a8bd0",font:"system",textScale:100,
    fontWeight:"400",timeFormat:"24",showDate:true,showClock:true,columns:4,
    iconSize:56,gridGap:18,showLabels:true,showSearch:true,
    greeting:"A little space for everything.",sort:"alpha",hiddenApps:[],favorites:[]
  };
  let prefs=loadPreferences(),apps=[],activeScreen="home",lastTouch=null;
  function loadPreferences(){
    try{return {...defaults,...JSON.parse(localStorage.getItem(STORAGE_KEY)||"{}")};}
    catch(_){return {...defaults};}
  }
  function savePreferences(){
    try{localStorage.setItem(STORAGE_KEY,JSON.stringify(prefs));$("saved-indicator").textContent="Saved on this device";}
    catch(_){$("saved-indicator").textContent="Could not save settings";}
  }
  function fontStack(name){
    return ({rounded:'"Trebuchet MS","Arial Rounded MT Bold",system-ui,sans-serif',
      serif:'Georgia,"Times New Roman",serif',mono:'ui-monospace,"SFMono-Regular",Consolas,monospace',
      system:'system-ui,-apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif'})[name]||'system-ui,sans-serif';
  }
  function applyPreferences(){
    const root=document.documentElement;
    if(prefs.theme==="system")root.removeAttribute("data-theme");else root.dataset.theme=prefs.theme;
    document.body.dataset.wallpaper=prefs.wallpaper;
    root.style.setProperty("--accent",prefs.accent);
    root.style.setProperty("--font-family",fontStack(prefs.font));
    root.style.setProperty("--text-scale",String(prefs.textScale/100));
    root.style.setProperty("--columns",String(prefs.columns));
    root.style.setProperty("--icon-size",prefs.iconSize+"px");
    root.style.setProperty("--grid-gap",prefs.gridGap+"px");
    root.style.setProperty("--app-font-weight",prefs.fontWeight);
    document.body.classList.toggle("hide-labels",!prefs.showLabels);
    $("search-section").hidden=!prefs.showSearch;
    $("date").hidden=!prefs.showDate;
    $("clock").hidden=!prefs.showClock;
    $("greeting").textContent=prefs.greeting;
    updateClock();
  }
  function updateClock(){
    const now=new Date();
    clock.textContent=new Intl.DateTimeFormat(undefined,{hour:"2-digit",minute:"2-digit",hour12:prefs.timeFormat==="12"}).format(now);
    date.textContent=new Intl.DateTimeFormat(undefined,{weekday:"long",day:"numeric",month:"long"}).format(now);
  }
  function initials(label){return label.trim().split(/\s+/).slice(0,2).map(part=>part[0]||"").join("").toUpperCase();}
  function visibleApps(){return apps.filter(app=>!prefs.hiddenApps.includes(app.packageName));}
  function makeAppButton(app){
    const button=document.createElement("button");button.type="button";button.className="app-item";
    button.setAttribute("aria-label","Open "+app.label);
    const icon=document.createElement("span");icon.className="app-icon";icon.textContent=initials(app.label);
    const label=document.createElement("span");label.className="app-name";label.textContent=app.label;label.style.fontWeight=prefs.fontWeight;
    button.append(icon,label);
    if(prefs.favorites.includes(app.packageName)){const star=document.createElement("span");star.className="app-favorite";star.textContent="★";button.append(star);}
    button.addEventListener("click",()=>{
      if(window.AuroraAndroid&&window.AuroraAndroid.launchApp(app.packageName))status.textContent="Opening "+app.label;
      else status.textContent="Unable to open app";
    });
    return button;
  }
  function renderApps(){
    const query=search.value.trim().toLocaleLowerCase();
    const filtered=visibleApps().filter(app=>app.label.toLocaleLowerCase().includes(query));
    filtered.sort((a,b)=>{
      if(prefs.sort==="favorites"){
        const diff=Number(prefs.favorites.includes(b.packageName))-Number(prefs.favorites.includes(a.packageName));
        if(diff)return diff;
      }
      return a.label.localeCompare(b.label);
    });
    count.textContent=String(filtered.length);
    const fragment=document.createDocumentFragment();
    if(!filtered.length){
      const empty=document.createElement("p");empty.className="empty-state";
      empty.textContent=apps.length?"No applications to show.":"No launcher applications were found.";
      fragment.append(empty);
    }else filtered.forEach(app=>fragment.append(makeAppButton(app)));
    grid.replaceChildren(fragment);
  }
  function renderHome(){
    const target=$("favorite-grid"),visible=visibleApps();
    let selected=prefs.favorites.length?visible.filter(app=>prefs.favorites.includes(app.packageName)):visible.slice(0,8);
    selected=selected.slice(0,8);
    const fragment=document.createDocumentFragment();
    if(!selected.length){
      const empty=document.createElement("p");empty.className="empty-state";
      empty.textContent="Your favorite apps will appear here.";fragment.append(empty);
    }else selected.forEach(app=>fragment.append(makeAppButton(app)));
    target.replaceChildren(fragment);
  }
  function renderAppPreferences(){
    const list=$("app-preferences");list.replaceChildren();
    if(!apps.length){const p=document.createElement("p");p.className="settings-hint";p.textContent="Apps will appear here when Aurora is running on your device.";list.append(p);return;}
    apps.forEach(app=>{
      const row=document.createElement("div");row.className="app-preference-row";
      const label=document.createElement("label");label.className="app-preference-name";
      const visible=document.createElement("input");visible.type="checkbox";visible.checked=!prefs.hiddenApps.includes(app.packageName);
      visible.setAttribute("aria-label","Show "+app.label);
      visible.addEventListener("change",()=>{
        prefs.hiddenApps=visible.checked?prefs.hiddenApps.filter(x=>x!==app.packageName):[...prefs.hiddenApps,app.packageName];
        savePreferences();renderApps();renderHome();
      });
      const name=document.createElement("span");name.textContent=app.label;label.append(visible,name);
      const favorite=document.createElement("button");favorite.type="button";favorite.className="favorite-toggle";
      favorite.textContent=prefs.favorites.includes(app.packageName)?"★":"☆";
      favorite.setAttribute("aria-label",(prefs.favorites.includes(app.packageName)?"Remove favorite ":"Add favorite ")+app.label);
      favorite.addEventListener("click",()=>{
        prefs.favorites=prefs.favorites.includes(app.packageName)?prefs.favorites.filter(x=>x!==app.packageName):[...prefs.favorites,app.packageName];
        savePreferences();renderAppPreferences();renderApps();renderHome();
      });
      row.append(label,favorite);list.append(row);
    });
  }
  function goTo(screen){
    if(!["home","apps","news"].includes(screen))return;
    activeScreen=screen;
    document.querySelectorAll(".screen").forEach(page=>page.classList.toggle("active",page.dataset.screen===screen));
    document.querySelectorAll(".page-tab").forEach(tab=>tab.classList.toggle("active",tab.dataset.go===screen));
    if(screen==="apps")search.focus({preventScroll:true});
  }
  document.querySelectorAll(".page-tab").forEach(tab=>tab.addEventListener("click",()=>goTo(tab.dataset.go)));
  function syncControls(){
    const values={theme:prefs.theme,wallpaper:prefs.wallpaper,accent:prefs.accent,font:prefs.font,
      "text-scale":prefs.textScale,"font-weight":prefs.fontWeight,"time-format":prefs.timeFormat,
      "show-date":prefs.showDate,"show-clock":prefs.showClock,columns:prefs.columns,
      "icon-size":prefs.iconSize,"grid-gap":prefs.gridGap,"show-labels":prefs.showLabels,
      "show-search":prefs.showSearch,"greeting-text":prefs.greeting,sort:prefs.sort};
    Object.entries(values).forEach(([id,value])=>{const el=$(id);if(el){if(el.type==="checkbox")el.checked=Boolean(value);else el.value=String(value);}});
    $("text-scale-value").textContent=prefs.textScale+"%";
    $("icon-size-value").textContent=prefs.iconSize+" px";
    $("grid-gap-value").textContent=prefs.gridGap+" px";
  }
  const controlMap={theme:"theme",wallpaper:"wallpaper",accent:"accent",font:"font","text-scale":"textScale",
    "font-weight":"fontWeight","time-format":"timeFormat","show-date":"showDate","show-clock":"showClock",
    columns:"columns","icon-size":"iconSize","grid-gap":"gridGap","show-labels":"showLabels",
    "show-search":"showSearch","greeting-text":"greeting",sort:"sort"};
  Object.entries(controlMap).forEach(([id,key])=>{
    $(id).addEventListener("input",event=>{
      const el=event.currentTarget;
      prefs[key]=el.type==="checkbox"?el.checked:(["textScale","iconSize","gridGap","columns"].includes(key)?Number(el.value):el.value);
      if(id==="text-scale")$("text-scale-value").textContent=prefs.textScale+"%";
      if(id==="icon-size")$("icon-size-value").textContent=prefs.iconSize+" px";
      if(id==="grid-gap")$("grid-gap-value").textContent=prefs.gridGap+" px";
      applyPreferences();savePreferences();
    });
  });
  function openSettings(){backdrop.hidden=false;renderAppPreferences();}
  function closeSettings(){backdrop.hidden=true;}
  $("settings-open").addEventListener("click",openSettings);
  $("settings-close").addEventListener("click",closeSettings);
  backdrop.addEventListener("click",event=>{if(event.target===backdrop)closeSettings();});
  document.addEventListener("keydown",event=>{if(event.key==="Escape"&&!backdrop.hidden)closeSettings();});
  document.querySelectorAll(".settings-tab").forEach(tab=>tab.addEventListener("click",()=>{
    document.querySelectorAll(".settings-tab").forEach(item=>item.classList.toggle("active",item===tab));
    document.querySelectorAll(".settings-page").forEach(page=>page.classList.toggle("active",page.dataset.page===tab.dataset.page));
  }));
  $("settings-reset").addEventListener("click",()=>{
    prefs={...defaults,hiddenApps:[],favorites:[]};syncControls();applyPreferences();savePreferences();renderAppPreferences();renderHome();renderApps();
  });
  function loadApps(){
    try{
      if(!window.AuroraAndroid){apps=[];status.textContent="Preview mode";}
      else{
        apps=JSON.parse(window.AuroraAndroid.getApps()).map(item=>({label:String(item.label||"Application"),packageName:String(item.packageName||"")})).filter(item=>item.packageName);
        status.textContent="Applications loaded";
      }
    }catch(_){apps=[];status.textContent="Could not load applications";}
    renderApps();renderHome();renderAppPreferences();
  }
  search.addEventListener("input",renderApps);
  refreshButton.addEventListener("click",loadApps);
  const launcher=$("launcher");
  launcher.addEventListener("touchstart",event=>{
    if(event.touches.length===1)lastTouch={x:event.touches[0].clientX,y:event.touches[0].clientY};
  },{passive:true});
  launcher.addEventListener("touchend",event=>{
    if(!lastTouch||event.changedTouches.length!==1)return;
    const dx=event.changedTouches[0].clientX-lastTouch.x,dy=event.changedTouches[0].clientY-lastTouch.y;
    lastTouch=null;
    if(Math.max(Math.abs(dx),Math.abs(dy))<65)return;
    if(Math.abs(dy)>Math.abs(dx)){
      if(dy<0&&activeScreen==="home")goTo("apps");
      else if(dy>0&&activeScreen==="apps")goTo("home");
    }else{
      if(dx<0&&activeScreen==="home")goTo("news");
      else if(dx>0&&activeScreen==="news")goTo("home");
    }
  },{passive:true});
  syncControls();applyPreferences();updateClock();loadApps();
  window.setInterval(updateClock,60000);
  const colorScheme=window.matchMedia("(prefers-color-scheme: dark)");
  colorScheme.addEventListener?.("change",()=>{if(prefs.theme==="system")applyPreferences();});
})();