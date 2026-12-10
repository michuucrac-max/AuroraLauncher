(() => {
"use strict";
const $=id=>document.getElementById(id),storageKey="aurora.preferences.v2";
const defaults={dynamicImages:[],language:"en",theme:"system",wallpaper:"mist",accent:"#9a8bd0",wallpaperUrl:"",wallpaperData:"",wallpaperFit:"cover",wallpaperMediaType:"image",iconStyle:"squircle",font:"system",textScale:100,fontWeight:"400",timeFormat:"24",showDate:true,showClock:true,columns:4,iconSize:56,gridGap:18,showLabels:true,greeting:"A little space for everything.",sort:"alpha",hiddenApps:[],favorites:[],appOverrides:{},doubleTap:false,mollyUrl:"",weatherMood:"auto",textColor:"#252432",widgets:[],lockWallpaperData:"",lockWallpaperMediaType:"image",lockClockSize:92,lockClockColor:"#ffffff",lockClockFont:"system",lockShowDate:true,lockMessage:"Aurora is locked",lockPanelOpacity:10};
const strings={
en:{favorites:"Favorites",everyday:"Your everyday apps",mollyLink:"Community and website",gestureHint:"Swipe up for apps · Swipe down for web search · Swipe right for news",library:"YOUR LIBRARY",allApps:"All apps",widgets:"Widgets",widgetsSoon:"Personal dashboard",localTime:"LOCAL TIME",weather:"WEATHER",weatherSetup:"Choose a weather mood in settings. Live weather will be added later.",mollyWidget:"Your community, one tap away.",openWebsite:"Open website",latest:"THE LATEST",discover:"Discover",auroraNewsTitle:"A calmer space for your everyday apps.",auroraNewsBody:"Personalize your home screen, organize your apps and make the launcher feel like yours.",mollyNewsBody:"Updates and information from the Molly community.",home:"Home",drawer:"Drawer",searchWeb:"Search the web",searchApps:"Search apps",noApps:"No apps found.",noFavorites:"Your favorite apps will appear here.",searchPrompt:"Enter a search term.",unlockFingerprint:"Unlock with fingerprint",useFingerprint:"Use fingerprint"},
es:{favorites:"Favoritas",everyday:"Tus aplicaciones de siempre",mollyLink:"Comunidad y sitio web",gestureHint:"Desliza arriba para apps · Abajo para buscar · Derecha para noticias",library:"TU BIBLIOTECA",allApps:"Todas las apps",widgets:"Widgets",widgetsSoon:"Panel personal",localTime:"HORA LOCAL",weather:"CLIMA",weatherSetup:"Elige un ambiente climático en ajustes. El clima en vivo llegará más adelante.",mollyWidget:"Tu comunidad, a un toque de distancia.",openWebsite:"Abrir sitio web",latest:"LO MÁS RECIENTE",discover:"Descubrir",auroraNewsTitle:"Un espacio más tranquilo para tus aplicaciones.",auroraNewsBody:"Personaliza tu inicio, organiza tus aplicaciones y haz que Aurora sea tuyo.",mollyNewsBody:"Novedades e información de la comunidad Molly.",home:"Inicio",drawer:"Cajón",searchWeb:"Buscar en Internet",searchApps:"Buscar aplicaciones",noApps:"No se encontraron aplicaciones.",noFavorites:"Tus aplicaciones favoritas aparecerán aquí.",searchPrompt:"Escribe algo para buscar.",unlockFingerprint:"Desbloquear con huella",useFingerprint:"Usar huella"}
};
let prefs=load(),apps=[],active="home",category="All",drawerPage=0,touch=null,lastTap={id:"",time:0},wallpaperObjectUrl="";
const clock=$("clock"),date=$("date"),search=$("app-search"),grid=$("app-grid"),drawer=$("news-drawer");
const iconCache=new Map();let iconQueue=[],iconHydrationActive=false;
function load(){try{return {...defaults,...JSON.parse(localStorage.getItem(storageKey)||"{}")}}catch(_){return {...defaults}}}
function save(){try{localStorage.setItem(storageKey,JSON.stringify(prefs));$("saved-indicator").textContent=prefs.language==="es"?"Guardado en este dispositivo":"Saved on this device"}catch(_){$("saved-indicator").textContent=prefs.language==="es"?"Se alcanzó el límite de almacenamiento":"Storage limit reached"}}
function tr(key){return (strings[prefs.language]||strings.en)[key]||uiTranslations[key]||strings.en[key]||key}
const originalText=new WeakMap();
const uiTranslations={
"Personalize your launcher":"Personaliza tu launcher","Personalize your home screen":"Personaliza tu pantalla de inicio",
"Personalize your launcher settings":"Personaliza los ajustes del launcher","Personalize your launcher.":"Personaliza tu launcher.",
"Refresh apps":"Actualizar aplicaciones","Application drawer":"Cajón de aplicaciones","Information and news":"Información y novedades",
"YOUR SPACE":"TU ESPACIO","Add your own cards or use real widgets from installed Android apps.":"Añade tus propias tarjetas o usa widgets de las aplicaciones Android instaladas.",
"Apps":"Aplicaciones","Text":"Texto","Search apps":"Buscar aplicaciones","Close search":"Cerrar búsqueda",
"Search anything…":"Busca cualquier cosa…","Ready":"Listo","AURORA · CONFIGURATION":"AURORA · CONFIGURACIÓN",
"Appearance":"Apariencia","Layout":"Diseño","General":"General","Atmosphere":"Ambiente","Language":"Idioma",
"Color theme":"Tema de color","Follow device":"Seguir al dispositivo","Light":"Claro","Dark":"Oscuro",
"Glass background":"Fondo de cristal","System live wallpaper (Zedge / Android)":"Fondo animado del sistema (Zedge / Android)","Choose Android live wallpaper":"Elegir fondo animado de Android","Choose System live wallpaper to show the animated wallpaper already applied in Android or Zedge, instead of covering it with an Aurora background.":"Elige Fondo animado del sistema para mostrar el fondo aplicado en Android o Zedge, sin cubrirlo con el fondo de Aurora.","Soft mist":"Niebla suave","Lavender haze":"Bruma lavanda","Blue hour":"Hora azul","Rose glow":"Resplandor rosa","Midnight":"Medianoche","Dynamic · time of day":"Dinámico · hora del día",
"Accent color":"Color de acento","Custom background URL":"URL del fondo personalizado","Background image / video":"Imagen o vídeo de fondo",
"Choose background":"Elegir fondo","Sound in video wallpaper":"Sonido en el fondo de vídeo",
"Video sound is off by default. Turn it on only when you want the background audio.":"El sonido del vídeo está desactivado por defecto. Actívalo cuando quieras escuchar el audio del fondo.",
"Lock screen wallpaper":"Fondo de la pantalla de bloqueo","Preview lock screen":"Previsualizar pantalla de bloqueo",
"Aurora uses its own lock screen inside the launcher. Images and videos can be used as its background.":"Aurora utiliza su propia pantalla de bloqueo dentro del launcher. Puedes usar imágenes y vídeos como fondo.",
"Dynamic images (morning, day, sunset, night)":"Imágenes dinámicas (mañana, día, atardecer, noche)",
"Add dynamic images":"Añadir imágenes dinámicas","Background fit":"Ajuste del fondo","Cover":"Cubrir","Contain":"Contener","Stretch":"Estirar",
"Typography":"Tipografía","General font":"Fuente general","Title font":"Fuente de títulos","Description font":"Fuente de descripciones",
"System":"Sistema","Rounded":"Redondeada","Serif":"Serif","Monospace":"Monoespaciada","Humanist":"Humanista","Geometric":"Geométrica","Condensed":"Condensada","Elegant":"Elegante",
"Text size":"Tamaño del texto","Font weight":"Grosor de fuente","Regular":"Normal","Medium":"Medio","Semibold":"Seminegrita",
"Clock":"Reloj","Time format":"Formato de hora","24-hour":"24 horas","12-hour":"12 horas","Show date":"Mostrar fecha","Show clock":"Mostrar reloj",
"Home screen":"Pantalla de inicio","App columns":"Columnas de aplicaciones","3 columns":"3 columnas","4 columns":"4 columnas","5 columns":"5 columnas","6 columns":"6 columnas",
"Icon size":"Tamaño de icono","Icon style":"Estilo de icono","Squircle":"Cuadrado redondeado","Circle":"Círculo","Square":"Cuadrado","Teardrop":"Gota",
"Grid spacing":"Espaciado de cuadrícula","Show app names":"Mostrar nombres de aplicaciones","Greeting":"Saludo","Require double tap to open apps":"Exigir dos toques para abrir aplicaciones",
"App organization":"Organización de aplicaciones","Sort applications":"Ordenar aplicaciones","Alphabetical":"Alfabéticamente","Favorites first":"Favoritas primero",
"Change an app's display name, icon URL, visibility and favorites.":"Cambia el nombre, la URL del icono, la visibilidad y los favoritos de una aplicación.",
"Aurora lock screen":"Pantalla de bloqueo de Aurora","Create a password of at least 4 characters. Aurora will lock automatically when the phone screen turns off.":"Crea una contraseña de al menos 4 caracteres. Aurora se bloqueará automáticamente cuando se apague la pantalla del teléfono.",
"New password":"Nueva contraseña","Confirm password":"Confirmar contraseña","Current password (to disable)":"Contraseña actual (para desactivar)",
"At least 4 characters":"Al menos 4 caracteres","Repeat password":"Repite la contraseña","Current password":"Contraseña actual",
"Enable / update lock":"Activar / actualizar bloqueo","Disable lock":"Desactivar bloqueo","Lock now":"Bloquear ahora",
"Lock screen is disabled.":"La pantalla de bloqueo está desactivada.","Default launcher":"Launcher predeterminado",
"Set Aurora as the app that opens when you press the Home button. Android will ask you to confirm.":"Establece Aurora como la aplicación que se abre al pulsar el botón de inicio. Android te pedirá confirmación.",
"Set Aurora as default":"Establecer Aurora como predeterminado","Protected mode":"Modo protegido",
"Use Android screen pinning to keep Aurora in front. Android may ask you to confirm; this is not Device Owner mode and can still be exited using the system's screen-pinning controls.":"Usa la fijación de pantalla de Android para mantener Aurora en primer plano. Android puede pedir confirmación; esto no es el modo Propietario del dispositivo y se puede salir mediante los controles del sistema.",
"Start protected mode":"Iniciar modo protegido","Stop":"Detener","Protected mode is not active.":"El modo protegido no está activo.",
"Web integrations":"Integraciones web","The Molly community widget is built in and opens the official Molly's Heaven server.":"El widget de la comunidad Molly está integrado y abre el servidor oficial Molly's Heaven.",
"Dynamic background":"Fondo dinámico","Weather mood":"Ambiente del clima","Time of day":"Hora del día","Sunny":"Soleado","Cloudy":"Nublado","Rainy":"Lluvioso","Night":"Noche",
"Automatic live weather needs a weather service and location permission. This selector lets you preview a mood without sharing your location.":"El clima en directo requiere un servicio meteorológico y permiso de ubicación. Este selector permite previsualizar un ambiente sin compartir tu ubicación.",
"Saved on this device":"Guardado en este dispositivo","Reset defaults":"Restablecer valores","Close settings":"Cerrar ajustes",
"Aurora is locked":"Aurora está bloqueado","Enter your password":"Introduce tu contraseña","Password":"Contraseña","Unlock":"Desbloquear",
"Where should this wallpaper appear?":"¿Dónde quieres mostrar este fondo?","Choose which screen receives the selected background.":"Elige en qué pantalla se mostrará el fondo seleccionado.",
"Home screen only":"Solo pantalla de inicio","Lock screen only":"Solo pantalla de bloqueo","Both screens":"Ambas pantallas","Cancel":"Cancelar",
"Preview · Lock screen":"Vista previa · Pantalla de bloqueo","Swipe up to unlock":"Desliza hacia arriba para desbloquear",
"Edit application":"Editar aplicación","Display name":"Nombre visible","Custom icon image URL":"URL de imagen del icono","Favorite on Home":"Favorita en inicio","Hide from app drawer":"Ocultar del cajón de aplicaciones","Save":"Guardar",
"Text widget":"Widget de texto","Title":"Título","Icon or emoji":"Icono o emoji","Write your text…":"Escribe tu texto…","Save widget":"Guardar widget",
"Open website":"Abrir sitio web","Personalize your launcher":"Personaliza tu launcher","Molly's Heaven":"Molly's Heaven",
"Local time":"Hora local","Weather":"Clima","Your text":"Tu texto","Open Molly":"Abrir Molly",
"Open app":"Abrir aplicación","Show app":"Mostrar aplicación","Hide app":"Ocultar aplicación",
"Your favorite apps will appear here.":"Tus aplicaciones favoritas aparecerán aquí.","No apps found.":"No se encontraron aplicaciones.",
"Tap again to open":"Toca otra vez para abrir","Unable to open app":"No se pudo abrir la aplicación","Opening":"Abriendo",
"Incorrect password":"Contraseña incorrecta","Aurora unlocked":"Aurora desbloqueado",
"Choose a video smaller than 8 MB":"Elige un vídeo de menos de 8 MB","Image too large (max 1.1 MB)":"La imagen es demasiado grande (máx. 1,1 MB)",
"Could not read this wallpaper":"No se pudo leer este fondo","Dynamic images saved in time order":"Imágenes dinámicas guardadas en orden horario",
"All":"Todo","Utilities":"Utilidades","Productivity":"Productividad","Social":"Social","Entertainment":"Entretenimiento","Games":"Juegos","System":"Sistema","Other":"Otros",
"Change name":"Cambiar nombre","Change icon":"Cambiar icono","Remove from Home":"Quitar del inicio","More options":"Más opciones","Move to screen":"Mover a pantalla","Move application":"Mover aplicación","Add to favorites":"Añadir a favoritos","Hide from app drawer":"Ocultar del cajón","App information":"Información de la aplicación","Uninstall application":"Desinstalar aplicación",
"Choose from gallery":"Elegir de la galería","No matching applications.":"No hay aplicaciones que coincidan.","Main workspace":"Pantalla principal","YOUR LIBRARY":"TUS APLICACIONES",
"Open app drawer":"Abrir cajón de aplicaciones","Open feed":"Abrir Feed","Return home":"Volver al inicio","Refresh applications":"Actualizar aplicaciones","Search apps…":"Buscar aplicaciones…",
"Home screens & widgets":"Pantallas y widgets","Screen & appearance":"Pantalla y apariencia","System & security":"Sistema y seguridad","Applications":"Aplicaciones",
"Edit application":"Editar aplicación","Application icon":"Icono de aplicación","Show on Home":"Mostrar en inicio","Place on screen":"Colocar en pantalla","No apps found.":"No se encontraron aplicaciones.",
"At a glance":"De un vistazo","＋ Add widget":"＋ Añadir widget","＋ Android widget":"＋ Widget de Android","＋ Add screen":"＋ Añadir pantalla","Edit home":"Editar inicio","Done":"Listo",
"Widget size":"Tamaño del widget","Small":"Pequeño","Medium":"Mediano","Wide":"Ancho","Appearance":"Apariencia","Glass":"Cristal","Gradient":"Degradado","Solid":"Sólido","Place on screen":"Colocar en pantalla","Main workspace":"Pantalla principal","Main":"Principal","Delete":"Eliminar",
"Apps you add to this workspace will appear here.":"Las aplicaciones que añadas a este espacio aparecerán aquí.","Add widget":"Añadir widget","Android widget":"Widget de Android","Workspace 2":"Espacio 2",
"Rendering profile":"Perfil de rendimiento","Adaptive (recommended)":"Adaptativo (recomendado)","Balanced":"Equilibrado","Battery saver":"Ahorro de batería","Visual quality":"Calidad visual",
"Performance and battery":"Rendimiento y batería","System & security":"Sistema y seguridad","Home screens":"Pantallas de inicio","Personal space":"Espacio personal","Your information, all in one place.":"Tu información, en un solo lugar.",
"Lock screen appearance":"Apariencia de la pantalla de bloqueo","Lock screen background":"Fondo de pantalla de bloqueo","Glass panel opacity":"Opacidad del panel de cristal","Fingerprint authentication uses Android biometric authentication. Your fingerprint data never leaves Android.":"La autenticación biométrica usa Android. Tus datos de huella nunca salen de Android.","Clear search":"Limpiar búsqueda","Aurora locked":"Aurora bloqueado","Cover image URL":"URL de imagen de portada","Close":"Cerrar",
"Font color":"Color de fuente","Lock screen appearance":"Apariencia de la pantalla de bloqueo","Lock screen background":"Fondo de pantalla de bloqueo","Glass panel opacity":"Opacidad del panel de cristal","Fingerprint authentication uses Android biometric authentication. Your fingerprint data never leaves Android.":"La autenticación biométrica usa Android. Tus datos de huella nunca salen de Android.","Clear search":"Limpiar búsqueda","Aurora locked":"Aurora bloqueado",
"Protected mode":"Modo protegido","Start protected mode":"Iniciar modo protegido","Stop":"Detener","Protected mode is not active.":"El modo protegido no está activo.","Use Android screen pinning to keep Aurora in front. Android may ask you to confirm. This is not Device Owner mode and can be exited with Android's screen-pinning controls.":"Usa la fijación de pantalla de Android para mantener Aurora en primer plano. Android puede pedirte confirmación. No es modo Device Owner y puedes salir con los controles de fijación de Android.","Clock size":"Tamaño del reloj","Clock color":"Color del reloj","Clock font":"Fuente del reloj","Lock screen message":"Mensaje de la pantalla de bloqueo","Message":"Mensaje",
"Create a password of at least 4 characters. Aurora will lock automatically when the phone screen turns off. This is an additional launcher lock, not a replacement for Android's secure lock screen.":"Crea una contraseña de al menos 4 caracteres. Aurora se bloqueará automáticamente cuando se apague la pantalla del teléfono. Este bloqueo pertenece al launcher y no sustituye el bloqueo seguro de Android.","Fingerprint authentication uses Android's biometric prompt. Your fingerprint data never leaves Android.":"La autenticación por huella utiliza el cuadro biométrico de Android. Tus datos biométricos nunca salen del dispositivo."
};
function translate(){
 const spanish=prefs.language==="es";
 document.documentElement.lang=spanish?"es":"en";
 document.querySelectorAll("[data-i18n]").forEach(el=>{el.textContent=tr(el.dataset.i18n)});
 if(spanish){
  const walker=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT);
  let node;while(node=walker.nextNode()){
   if(node.parentElement?.closest("[data-i18n],.app-name,.app-preferences"))continue;
   const raw=originalText.has(node)?originalText.get(node):node.nodeValue;
   if(!originalText.has(node))originalText.set(node,raw);
   const key=raw.trim();if(uiTranslations[key])node.nodeValue=raw.replace(key,uiTranslations[key]);
  }
  document.querySelectorAll("input[placeholder],textarea[placeholder]").forEach(el=>{if(!el.dataset.originalPlaceholder)el.dataset.originalPlaceholder=el.placeholder;const v=uiTranslations[el.dataset.originalPlaceholder];if(v)el.placeholder=v});
  document.querySelectorAll("[aria-label],[title]").forEach(el=>["aria-label","title"].forEach(attr=>{const v=el.getAttribute(attr);if(v&&!el.dataset["original"+attr])el.dataset["original"+attr]=v;const original=el.dataset["original"+attr];if(uiTranslations[original])el.setAttribute(attr,uiTranslations[original])}));
 }else{
  const walker=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT);let node;while(node=walker.nextNode())if(!node.parentElement?.closest("[data-i18n],.app-name,.app-preferences")&&originalText.has(node))node.nodeValue=originalText.get(node);
  document.querySelectorAll("input[placeholder],textarea[placeholder]").forEach(el=>{if(el.dataset.originalPlaceholder)el.placeholder=el.dataset.originalPlaceholder});
  document.querySelectorAll("[aria-label],[title]").forEach(el=>["aria-label","title"].forEach(attr=>{const original=el.dataset["original"+attr];if(original)el.setAttribute(attr,original)}));
 }
 search.placeholder=tr("searchApps");
 const isSpanish=prefs.language==="es";
 if(prefs.greeting==="A little space for everything."){$("greeting").textContent=isSpanish?"Un espacio para todo.":"A little space for everything.";if($("greeting-text"))$("greeting-text").value=$("greeting").textContent}
 if(prefs.lockMessage==="Aurora is locked"&&$("lock-message"))$("lock-message").value=isSpanish?"Aurora está bloqueado":"Aurora is locked";
 if(typeof refreshLockStatus==="function")refreshLockStatus();
}
function fontStack(n){return ({rounded:'"Trebuchet MS","Arial Rounded MT Bold",system-ui,sans-serif',serif:'Georgia,"Times New Roman",serif',mono:'ui-monospace,Consolas,monospace',humanist:'"Segoe UI",Roboto,sans-serif',geometric:'"Century Gothic",Futura,sans-serif',condensed:'"Arial Narrow",sans-serif',elegant:'"Palatino Linotype",Georgia,serif',system:'system-ui,-apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif'})[n]||"system-ui"}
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
 root.style.setProperty("--accent",prefs.accent);root.style.setProperty("--text",prefs.textColor||"#252432");root.style.setProperty("--font-family",fontStack(prefs.font));root.style.setProperty("--lock-clock-size",(prefs.lockClockSize||92)+"px");root.style.setProperty("--lock-clock-color",prefs.lockClockColor||"#ffffff");root.style.setProperty("--lock-clock-font",fontStack(prefs.lockClockFont||"system"));root.style.setProperty("--lock-panel-opacity",String((prefs.lockPanelOpacity||0)/100));root.style.setProperty("--text-scale",String(prefs.textScale/100));root.style.setProperty("--columns",prefs.columns);root.style.setProperty("--icon-size",prefs.iconSize+"px");root.style.setProperty("--grid-gap",prefs.gridGap+"px");root.style.setProperty("--app-font-weight",prefs.fontWeight);root.dataset.iconStyle=prefs.iconStyle||"squircle";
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
 if(window.AuroraAndroid&&window.AuroraAndroid.launchApp(app.packageName))$("status").textContent=(prefs.language==="es"?"Abriendo ":"Opening ")+app.label;else $("status").textContent=prefs.language==="es"?"No se pudo abrir la aplicación":"Unable to open app";
}
function appButton(app){
 const b=document.createElement("button");b.type="button";b.className="app-item";b.dataset.package=app.packageName;b.setAttribute("aria-label",(prefs.language==="es"?"Abrir ":"Open ")+app.label);
 let icon;if(app.icon){icon=document.createElement("img");icon.src=app.icon;icon.alt="";icon.loading="lazy";icon.className="app-icon";icon.onerror=()=>{icon.replaceWith(fallbackIcon(app.label))}}else{icon=fallbackIcon(app.label);icon.classList.add("app-icon-fallback");}
 const label=document.createElement("span");label.className="app-name";label.textContent=app.label;label.style.fontWeight=prefs.fontWeight;b.append(icon,label);
 if(prefs.favorites.includes(app.packageName)){const star=document.createElement("span");star.className="app-favorite";star.textContent="★";b.append(star)}
 b.addEventListener("click",()=>launch(app));return b;
}
function fallbackIcon(label){const e=document.createElement("span");e.className="app-icon app-icon-fallback";e.textContent=label.trim().split(/\s+/).slice(0,2).map(x=>x[0]||"").join("").toUpperCase();return e}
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
 const list=visibleApps().filter(a=>a.label.toLocaleLowerCase().includes(q)).sort((a,b)=>prefs.sort==="favorites"?(Number(prefs.favorites.includes(b.packageName))-Number(prefs.favorites.includes(a.packageName))||a.label.localeCompare(b.label)):a.label.localeCompare(b.label));
 $("app-count").textContent=String(list.length);
 const frag=document.createDocumentFragment();
 if(!list.length){const p=document.createElement("p");p.className="empty-state";p.textContent=tr("noApps");frag.append(p)}else list.forEach(a=>frag.append(appButton(a)));
 grid.replaceChildren(frag);requestAnimationFrame(()=>{scheduleIconHydration();syncRail();translate()});
}
function hydrateVisibleIcons(){
 if(!window.AuroraAndroid?.getAppIcon)return;
 const pending=[];
 document.querySelectorAll(".app-item[data-package]").forEach(button=>{
  if(!button.closest(".screen.active"))return;
  const rect=button.getBoundingClientRect();if(rect.bottom<0||rect.top>window.innerHeight)return;
  const pkg=button.dataset.package;if(!pkg)return;
  if(iconCache.has(pkg)){const cached=iconCache.get(pkg);if(cached&&button.querySelector(".app-icon-fallback"))replaceFallbackIcon(button,cached);return}
  if(button.querySelector(".app-icon-fallback")&&!iconQueue.includes(pkg))pending.push(pkg);
 });
 iconQueue.push(...pending);if(iconHydrationActive||!iconQueue.length)return;iconHydrationActive=true;
 const next=()=>{
  const pkg=iconQueue.shift();if(!pkg){iconHydrationActive=false;return}
  let icon="";try{icon=window.AuroraAndroid.getAppIcon(pkg)||""}catch(_){}
  iconCache.set(pkg,icon);
  if(icon){apps.forEach(app=>{if(app.packageName===pkg)app.icon=icon});document.querySelectorAll(".app-item[data-package]").forEach(button=>{if(button.dataset.package===pkg)replaceFallbackIcon(button,icon)})}
  setTimeout(next,42);
 };
 setTimeout(next,180);
}
let iconHydrationFrame=0;
function scheduleIconHydration(){
 if(iconHydrationFrame)return;
 iconHydrationFrame=requestAnimationFrame(()=>{iconHydrationFrame=0;hydrateVisibleIcons()});
}
$("drawer-content").addEventListener("scroll",()=>{scheduleIconHydration();syncRail()},{passive:true});
function replaceFallbackIcon(button,src){const p=button.querySelector(".app-icon-fallback");if(!p)return;const img=document.createElement("img");img.className="app-icon";img.alt="";img.loading="lazy";img.src=src;img.onerror=()=>img.replaceWith(fallbackIcon(button.querySelector(".app-name")?.textContent||"App"));p.replaceWith(img)}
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

function ensureWidgets(){prefs.widgets=[]}
function renderWidgets(){return}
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
function updateLockClock(){
 const now=new Date(),locale=prefs.language==="es"?"es":"en",hourCycle=prefs.timeFormat==="12"?"h12":"h23";
 $("aurora-lock-date").hidden=!prefs.lockShowDate;$("aurora-lock-message").textContent=prefs.lockMessage==="Aurora is locked"&&prefs.language==="es"?"Aurora está bloqueado":(prefs.lockMessage||"");
 $("aurora-lock-clock").textContent=new Intl.DateTimeFormat(locale,{hour:"2-digit",minute:"2-digit",hourCycle}).format(now);
 $("aurora-lock-date").textContent=new Intl.DateTimeFormat(locale,{weekday:"long",day:"numeric",month:"long"}).format(now);
}
function showAuroraLock(){
 const screen=$("aurora-lock-screen");if(!screen)return;
 screen.hidden=false;screen.classList.add("visible");$("aurora-unlock-password").value="";$("aurora-unlock-error").textContent="";updateLockClock();$("wallpaper-video").pause();
 $("aurora-unlock-biometric").hidden=!window.AuroraAndroid?.isBiometricUnlockEnabled?.();
 const lockVideo=$("aurora-lock-video");
 if(prefs.lockWallpaperMediaType==="video"&&prefs.lockWallpaperData){lockVideo.src=prefs.lockWallpaperData;lockVideo.preload="metadata";lockVideo.hidden=false;lockVideo.muted=true;lockVideo.play().catch(()=>{})}
 else{lockVideo.pause();lockVideo.removeAttribute("src");lockVideo.hidden=true}
 screen.style.backgroundImage=prefs.lockWallpaperMediaType==="video"?"linear-gradient(160deg,rgba(12,10,24,.35),rgba(18,12,35,.48))":(prefs.lockWallpaperData?'linear-gradient(160deg,rgba(12,10,24,.38),rgba(18,12,35,.52)),url("'+prefs.lockWallpaperData+'")':"linear-gradient(160deg,rgba(12,10,24,.42),rgba(18,12,35,.58))");
}
function hideAuroraLock(){
 const screen=$("aurora-lock-screen");screen.classList.remove("visible");screen.hidden=true;
 $("aurora-unlock-password").value="";$("aurora-unlock-error").textContent="";
 $("aurora-lock-video").pause();$("aurora-lock-video").removeAttribute("src");$("aurora-lock-video").hidden=true;applyWallpaper();
}
const lockQuickBackdrop=$("lock-quick-editor-backdrop");
function openLockQuickEditor(){
 $("quick-lock-clock-size").value=prefs.lockClockSize||92;$("quick-lock-clock-color").value=prefs.lockClockColor||"#ffffff";$("quick-lock-clock-font").value=prefs.lockClockFont||"system";$("quick-lock-show-date").checked=!!prefs.lockShowDate;$("quick-lock-message").value=prefs.lockMessage==="Aurora is locked"&&prefs.language==="es"?"Aurora está bloqueado":(prefs.lockMessage||"");
 lockQuickBackdrop.hidden=false;
}
["aurora-lock-clock","aurora-lock-date","aurora-lock-message"].forEach(id=>{
 let hold=null;const target=$(id);
 target.addEventListener("pointerdown",()=>{hold=setTimeout(()=>{hold=null;openLockQuickEditor()},620)});
 ["pointerup","pointercancel","pointerleave"].forEach(type=>target.addEventListener(type,()=>{if(hold){clearTimeout(hold);hold=null}}));
 target.addEventListener("contextmenu",e=>e.preventDefault());
});
$("lock-quick-editor-close").addEventListener("click",()=>lockQuickBackdrop.hidden=true);
$("lock-quick-editor-save").addEventListener("click",()=>{
 prefs.lockClockSize=Number($("quick-lock-clock-size").value);prefs.lockClockColor=$("quick-lock-clock-color").value;prefs.lockClockFont=$("quick-lock-clock-font").value;prefs.lockShowDate=$("quick-lock-show-date").checked;const editedLockMessage=$("quick-lock-message").value.trim();prefs.lockMessage=editedLockMessage===(prefs.language==="es"?"Aurora está bloqueado":"Aurora is locked")?"Aurora is locked":editedLockMessage;
 save();apply();updateLockClock();lockQuickBackdrop.hidden=true;
});
window.auroraRequireLock=()=>{try{if(window.AuroraAndroid?.isLauncherLockEnabled?.())showAuroraLock()}catch(_){}};
window.auroraCheckLock=()=>{try{if(window.AuroraAndroid?.isLauncherLockEnabled?.()&&window.AuroraAndroid?.isLauncherLockRequired?.())showAuroraLock()}catch(_){}};
$("aurora-unlock-form").addEventListener("submit",e=>{
 e.preventDefault();const password=$("aurora-unlock-password").value;let valid=false;try{valid=!!window.AuroraAndroid?.verifyLauncherLock?.(password)}catch(_){}
 if(valid){hideAuroraLock();$("status").textContent=prefs.language==="es"?"Aurora desbloqueado":"Aurora unlocked"}
 else{$("aurora-unlock-error").textContent=tr("Incorrect password");$("aurora-unlock-password").select()}
});
window.auroraBiometricResult=success=>{if(success){hideAuroraLock();$("status").textContent=prefs.language==="es"?"Aurora desbloqueado":"Aurora unlocked"}else $("aurora-unlock-error").textContent=prefs.language==="es"?"No se pudo verificar la huella. Usa tu contraseña.":"Fingerprint not verified. Use your password."};
$("aurora-unlock-biometric").addEventListener("click",()=>{try{if(!window.AuroraAndroid?.authenticateBiometric?.(prefs.language))$("aurora-unlock-error").textContent=prefs.language==="es"?"La huella no está disponible. Usa tu contraseña.":"Fingerprint unavailable. Use your password."}catch(_){$("aurora-unlock-error").textContent="Fingerprint unavailable. Use your password."}});
function refreshLockStatus(){
 let enabled=false;try{enabled=!!window.AuroraAndroid?.isLauncherLockEnabled?.()}catch(_){}
 $("lock-status").textContent=enabled?(prefs.language==="es"?"El bloqueo de Aurora está activado. Se bloqueará al apagar la pantalla.":"Aurora lock is enabled. It will activate when the screen turns off."):(prefs.language==="es"?"El bloqueo de Aurora está desactivado.":"Aurora lock is disabled.");
 $("lock-disable").disabled=!enabled;$("lock-now").disabled=!enabled;$("lock-biometric").checked=!!window.AuroraAndroid?.isBiometricUnlockEnabled?.();$("lock-biometric").disabled=!enabled||!window.AuroraAndroid?.isBiometricAvailable?.();
}
$("lock-biometric").addEventListener("change",()=>{
 let ok=false;try{ok=!!window.AuroraAndroid?.setBiometricUnlock?.($("lock-biometric").checked)}catch(_){}
 if(!ok){$("lock-biometric").checked=false;$("lock-status").textContent=prefs.language==="es"?"Primero activa el bloqueo de Aurora y registra una huella en Android.":"Enable Aurora lock and enroll a fingerprint in Android first."}
 else $("lock-status").textContent=$("lock-biometric").checked?(prefs.language==="es"?"Desbloqueo por huella activado.":"Fingerprint unlock enabled."):(prefs.language==="es"?"Desbloqueo por huella desactivado.":"Fingerprint unlock disabled.");
});
$("lock-enable").addEventListener("click",()=>{
 const password=$("lock-password").value,confirm=$("lock-password-confirm").value;
 if(password.length<4||password.length>64){$("lock-status").textContent=prefs.language==="es"?"Usa una contraseña de entre 4 y 64 caracteres.":"Use a password between 4 and 64 characters.";return}
 if(password!==confirm){$("lock-status").textContent=prefs.language==="es"?"Las contraseñas no coinciden.":"The passwords do not match.";return}
 let ok=false;try{ok=!!window.AuroraAndroid?.configureLauncherLock?.(password)}catch(_){}
 $("lock-status").textContent=ok?(prefs.language==="es"?"Bloqueo de Aurora activado. Se bloqueará al apagar la pantalla.":"Aurora lock enabled. It will lock when the screen turns off."):(prefs.language==="es"?"No se pudo guardar la contraseña en este dispositivo.":"Could not save the lock password on this device.");
 if(ok){$("lock-password").value="";$("lock-password-confirm").value="";refreshLockStatus()}
});
$("lock-disable").addEventListener("click",()=>{
 const password=$("lock-current-password").value;let ok=false;try{ok=!!window.AuroraAndroid?.disableLauncherLock?.(password)}catch(_){}
 $("lock-status").textContent=ok?(prefs.language==="es"?"El bloqueo de Aurora está desactivado.":"Aurora lock is disabled."):(prefs.language==="es"?"La contraseña actual es incorrecta.":"The current password is incorrect.");
 if(ok){$("lock-current-password").value="";refreshLockStatus()}
});
$("lock-now").addEventListener("click",()=>{
 let ok=false;try{ok=!!window.AuroraAndroid?.requireLauncherLockNow?.()}catch(_){}
 if(ok){backdrop.hidden=true;showAuroraLock()}else $("lock-status").textContent=prefs.language==="es"?"Activa primero el bloqueo de Aurora.":"Enable Aurora lock first.";
});
$("lock-wallpaper-file").addEventListener("change",e=>{
 const file=e.target.files?.[0];if(!file)return;
 if(file.size>25*1024*1024){$("lock-status").textContent=prefs.language==="es"?"El fondo supera el límite de 25 MB.":"Wallpaper exceeds the 25 MB limit.";return}
 const reader=new FileReader();reader.onload=()=>{
  const data=String(reader.result||"");let stored="";
  try{stored=window.AuroraAndroid?.saveLockWallpaper?.(data,file.type.startsWith("video/")?"video":"image")||""}catch(_){}
  if(!stored&&file.size<=1100000)stored=data;
  if(!stored){$("lock-status").textContent=prefs.language==="es"?"No se pudo guardar el fondo.":"Could not save wallpaper.";return}
  prefs.lockWallpaperData=stored;prefs.lockWallpaperMediaType=file.type.startsWith("video/")?"video":"image";save();$("lock-status").textContent=prefs.language==="es"?"Fondo de bloqueo guardado.":"Lock screen background saved.";
 };reader.onerror=()=>{$("lock-status").textContent=prefs.language==="es"?"No se pudo leer el archivo.":"Could not read the file."};reader.readAsDataURL(file);
});
$("protected-mode-start").disabled=!window.AuroraAndroid?.isProtectedModeAvailable?.();
$("protected-mode-stop").disabled=!window.AuroraAndroid?.isProtectedModeAvailable?.();
$("protected-mode-start").addEventListener("click",()=>{
 let ok=false;try{ok=!!window.AuroraAndroid?.startProtectedMode?.()}catch(_){}
 $("protected-mode-status").textContent=ok?(prefs.language==="es"?"Solicitud enviada a Android. Confirma la fijación si aparece el aviso.":"Request sent to Android. Confirm screen pinning if prompted."):(prefs.language==="es"?"No se pudo iniciar el modo protegido.":"Could not start protected mode.");
});
$("protected-mode-stop").addEventListener("click",()=>{
 let ok=false;try{ok=!!window.AuroraAndroid?.stopProtectedMode?.()}catch(_){}
 $("protected-mode-status").textContent=ok?(prefs.language==="es"?"Solicitud de salida enviada a Android.":"Exit request sent to Android."):(prefs.language==="es"?"No se pudo detener el modo protegido.":"Could not stop protected mode.");
});
refreshLockStatus();

function renderAll(){renderApps();renderHome();renderAppPreferences();requestAnimationFrame(()=>{translate();scheduleIconHydration()})}
function go(screen){
 if(!["home","apps"].includes(screen)||screen===active)return;
 const order=["apps","home"],direction=order.indexOf(screen)>order.indexOf(active)?"next":"previous";
 active=screen;
 document.querySelectorAll(".screen").forEach(el=>{el.classList.toggle("active",el.dataset.screen===screen);el.dataset.direction=direction});
 if(screen==="apps"){$("drawer-content").scrollTop=0;requestAnimationFrame(()=>{syncRail();scheduleIconHydration()})}
 
 syncRail();
}
$("drawer-search-close").addEventListener("click",()=>{search.value="";renderApps();search.focus()});
function showNews(){drawer.classList.add("open");drawer.setAttribute("aria-hidden","false")}
function hideNews(){drawer.classList.remove("open");drawer.setAttribute("aria-hidden","true")}
$("news-close").addEventListener("click",hideNews);$("news-open").addEventListener("click",showNews);
const MOLLY_INVITE="https://discord.gg/Ep5PucrYQP";function openMolly(){openExternal(MOLLY_INVITE)}
["molly-open","molly-news-open","molly-info-open"].forEach(id=>$(id).addEventListener("click",openMolly));
$("web-search-form").addEventListener("submit",e=>{e.preventDefault();const q=$("web-search-input").value.trim();if(!q){$("web-search-input").placeholder=tr("searchPrompt");return}openExternal($("search-engine").value+encodeURIComponent(q));$("web-search-panel").hidden=true});
const openWebSearch=()=>{$("web-search-panel").hidden=false;requestAnimationFrame(()=>$("web-search-input").focus())};const closeWebSearch=()=>{$("web-search-panel").hidden=true;$("web-search-input").blur()};$("web-search-open").addEventListener("click",openWebSearch);$("web-search-close").addEventListener("click",closeWebSearch);
const backdrop=$("settings-backdrop");const openConfig=()=>{backdrop.hidden=false;renderAppPreferences()};$("settings-open").addEventListener("click",openConfig);$("aurora-config-open").addEventListener("click",openConfig);$("settings-close").addEventListener("click",()=>backdrop.hidden=true);backdrop.addEventListener("click",e=>{if(e.target===backdrop)backdrop.hidden=true});document.addEventListener("keydown",e=>{if(e.key==="Escape"){backdrop.hidden=true;hideNews();$("web-search-panel").hidden=true}});
document.querySelectorAll(".settings-tab").forEach(tab=>tab.addEventListener("click",()=>{document.querySelectorAll(".settings-tab").forEach(x=>x.classList.toggle("active",x===tab));document.querySelectorAll(".settings-page").forEach(x=>x.classList.toggle("active",x.dataset.page===tab.dataset.tab))}));
const map={language:"language",theme:"theme",wallpaper:"wallpaper",accent:"accent","wallpaper-fit":"wallpaperFit","icon-style":"iconStyle",font:"font","text-scale":"textScale","font-weight":"fontWeight","time-format":"timeFormat","show-date":"showDate","show-clock":"showClock",columns:"columns","icon-size":"iconSize","grid-gap":"gridGap","show-labels":"showLabels","greeting-text":"greeting",sort:"sort","double-tap":"doubleTap","weather-mood":"weatherMood","text-color":"textColor","lock-clock-size":"lockClockSize","lock-clock-color":"lockClockColor","lock-clock-font":"lockClockFont","lock-show-date":"lockShowDate","lock-message":"lockMessage","lock-panel-opacity":"lockPanelOpacity"};
function sync(){Object.entries(map).forEach(([id,key])=>{const el=$(id);if(el){if(el.type==="checkbox")el.checked=!!prefs[key];else el.value=prefs[key]??""}});$("wallpaper-url").value=prefs.wallpaperUrl||"";$("text-scale-value").textContent=prefs.textScale+"%";$("icon-size-value").textContent=prefs.iconSize+" px";$("grid-gap-value").textContent=prefs.gridGap+" px";$("lock-clock-size-value").textContent=(prefs.lockClockSize||92)+" px";$("lock-panel-opacity-value").textContent=(prefs.lockPanelOpacity||0)+"%"}
Object.entries(map).forEach(([id,key])=>{const control=$(id);if(!control)return;control.addEventListener("input",e=>{const el=e.currentTarget;prefs[key]=el.type==="checkbox"?el.checked:(["textScale","iconSize","gridGap","columns","lockClockSize","lockPanelOpacity"].includes(key)?Number(el.value):el.value);if(id==="text-scale")$("text-scale-value").textContent=prefs.textScale+"%";if(id==="icon-size")$("icon-size-value").textContent=prefs.iconSize+" px";if(id==="grid-gap")$("grid-gap-value").textContent=prefs.gridGap+" px";if(id==="lock-clock-size")$("lock-clock-size-value").textContent=prefs.lockClockSize+" px";if(id==="lock-panel-opacity")$("lock-panel-opacity-value").textContent=prefs.lockPanelOpacity+"%";apply();save();if(key==="language")renderAll()})});
$("language").addEventListener("change",e=>{prefs.language=e.currentTarget.value==="es"?"es":"en";apply();save();renderAll()});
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
function loadApps(){try{if(!window.AuroraAndroid){apps=[];$("status").textContent=prefs.language==="es"?"Modo de vista previa":"Preview mode"}else{apps=JSON.parse(window.AuroraAndroid.getApps()).map(x=>({label:String(x.label||"App"),packageName:String(x.packageName||""),icon:String(x.icon||"")})).filter(x=>x.packageName);$("status").textContent=prefs.language==="es"?"Aplicaciones cargadas":"Apps loaded"}}catch(_){apps=[];$("status").textContent=prefs.language==="es"?"No se pudieron cargar las aplicaciones":"Could not load apps"}renderAll()}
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
  const order=["apps","home"],index=order.indexOf(active),next=dx<0?index+1:index-1;
  if(next>=0&&next<order.length)go(order[next]);return;
 }
 if(active==="home"&&ay>ax*1.8&&ay>140&&dy<0)go("apps")
},{passive:true});
launcher.addEventListener("touchcancel",()=>{touch=null},{passive:true});
function syncRail(){
 const c=$("drawer-content"),r=$("drawer-scroll-rail"),t=$("drawer-scroll-thumb");if(!c||!r||!t)return;
 const max=c.scrollHeight-c.clientHeight;if(max<=2){r.setAttribute("aria-hidden","true");r.setAttribute("aria-valuenow","0");return}
 r.removeAttribute("aria-hidden");const h=Math.max(34,r.clientHeight*c.clientHeight/c.scrollHeight),travel=Math.max(0,r.clientHeight-h),p=c.scrollTop/max;
 t.style.height=h+"px";t.style.top=travel*p+"px";r.setAttribute("aria-valuenow",String(Math.round(p*100)));
}
(function(){
 const r=$("drawer-scroll-rail"),c=$("drawer-content");if(!r||!c)return;let down=false,y=0,s=0;
 const move=e=>{if(!down)return;const t=$("drawer-scroll-thumb"),range=Math.max(1,r.clientHeight-t.offsetHeight),max=c.scrollHeight-c.clientHeight;c.scrollTop=Math.max(0,Math.min(max,s+(e.clientY-y)*max/range))};
 const up=()=>{down=false;document.removeEventListener("pointermove",move);document.removeEventListener("pointerup",up);document.removeEventListener("pointercancel",up)};
 r.addEventListener("pointerdown",e=>{if(c.scrollHeight<=c.clientHeight+2)return;e.preventDefault();down=true;y=e.clientY;s=c.scrollTop;const t=$("drawer-scroll-thumb");if(!t.contains(e.target)){const b=r.getBoundingClientRect(),p=Math.max(0,Math.min(1,(e.clientY-b.top-t.offsetHeight/2)/Math.max(1,b.height-t.offsetHeight)));c.scrollTop=p*(c.scrollHeight-c.clientHeight);y=e.clientY;s=c.scrollTop}document.addEventListener("pointermove",move,{passive:false});document.addEventListener("pointerup",up);document.addEventListener("pointercancel",up)});
 r.addEventListener("keydown",e=>{const n=Math.max(80,c.clientHeight*.65);if(e.key==="ArrowDown"||e.key==="PageDown"){e.preventDefault();c.scrollBy({top:n,behavior:"smooth"})}else if(e.key==="ArrowUp"||e.key==="PageUp"){e.preventDefault();c.scrollBy({top:-n,behavior:"smooth"})}else if(e.key==="Home"){e.preventDefault();c.scrollTo({top:0,behavior:"smooth"})}else if(e.key==="End"){e.preventDefault();c.scrollTo({top:c.scrollHeight,behavior:"smooth"})}});
 window.addEventListener("resize",syncRail,{passive:true});requestAnimationFrame(syncRail);
})();

sync();apply();loadApps();updateClock();setInterval(()=>{updateClock();updateLockClock();if(prefs.wallpaper==="dynamic")applyWallpaper()},60000);
window.matchMedia("(prefers-color-scheme: dark)").addEventListener?.("change",()=>{if(prefs.theme==="system")apply()});
})();