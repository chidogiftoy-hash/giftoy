/* Coordinate parsing and admin action guards for object locations. */
(function(){
'use strict';
if(window.__HR_GEO_COORD_FIXES)return;

function parseCoordinates(value){
  let text=String(value||'').trim();
  if(!text)return null;
  try{text=decodeURIComponent(text);}catch(_){return null;}
  const num='[+-]?(?:\\d+(?:\\.\\d*)?|\\.\\d+)';
  const pair='('+num+')\\s*,\\s*('+num+')';
  // A selected destination or pin takes precedence over the map viewport.
  let match=text.match(new RegExp('[?&](?:destination|daddr)='+pair+'(?=[&#]|$)','i'));
  if(!match)match=text.match(new RegExp('!3d('+num+')!4d('+num+')','i'));
  if(!match)match=text.match(new RegExp('[?&](?:q|query|ll|sll|coordinate)=(?:loc:)?'+pair+'(?=[&#(]|$)','i'));
  if(!match){
    const lat=text.match(new RegExp('[?&]mlat=('+num+')(?=[&#]|$)','i'));
    const lng=text.match(new RegExp('[?&]mlon=('+num+')(?=[&#]|$)','i'));
    if(lat&&lng)match=[null,lat[1],lng[1]];
  }
  if(!match)match=text.match(new RegExp('#map=\\d+(?:\\.\\d+)?/('+num+')/('+num+')(?=[&#]|$)','i'));
  if(!match)match=text.match(new RegExp('@'+pair+'(?=[,/?#]|$)','i'));
  if(!match)match=text.match(new RegExp('^(?:geo:)?'+pair+'(?:\\?.*)?$','i'));
  if(!match)match=text.match(new RegExp('^('+num+')\\s+('+num+')$'));
  if(!match)return null;
  const lat=Number(match[1]),lng=Number(match[2]);
  if(!Number.isFinite(lat)||!Number.isFinite(lng)||Math.abs(lat)>90||Math.abs(lng)>180)return null;
  return {lat:Math.round(lat*1e6)/1e6,lng:Math.round(lng*1e6)/1e6};
}

// These existing handlers are used by the inline map controls.
parseGeo=parseCoordinates;
const adminAllowed=()=>!!(S&&S.me&&S.emp&&S.workspace==='admin'&&!S.viewAs&&typeof isAdmin==='function'&&isAdmin());
const originalEdit=geoEdit,originalSave=geoSave,originalClear=geoClear;
let saving=false;
geoEdit=function(id){if(!adminAllowed()||!byId('units',id))return;return originalEdit(id);};
geoSave=async function(){
  if(!adminAllowed()||saving||!S._geo||!byId('units',S._geo.id))return;
  saving=true;
  try{return await originalSave();}catch(_){toast('ლოკაციის შენახვა ბოლომდე ვერ დასრულდა. შეამოწმეთ და სცადეთ ხელახლა.');}finally{saving=false;}
};
geoClear=async function(){
  if(!adminAllowed()||saving||!S._geo||!byId('units',S._geo.id))return;
  saving=true;
  try{return await originalClear();}catch(_){toast('ლოკაციის მოხსნა ბოლომდე ვერ დასრულდა. შეამოწმეთ და სცადეთ ხელახლა.');}finally{saving=false;}
};
function shortMapLink(input){
  try{
    const url=new URL(input);
    if(url.protocol!=='https:'||url.username||url.password||url.port)return '';
    if(url.hostname==='maps.app.goo.gl'&&/^\/[A-Za-z0-9_-]+\/?$/.test(url.pathname)||url.hostname==='goo.gl'&&/^\/maps\/[A-Za-z0-9_-]+\/?$/.test(url.pathname))return url.origin+url.pathname;
  }catch(_){}
  return '';
}
window.geoInputHint=value=>{
  const link=shortMapLink(value);
  return link?'<a href="'+link+'" target="_blank" rel="noopener noreferrer">გახსენი მოკლე ბმული Google Maps-ში</a> და ჩასვი პინის კოორდინატები ან გახსნილი სრული ბმული.':'შეიყვანე ორი კოორდინატი ან პინის სრული ბმული.';
};
window.__HR_GEO_COORD_FIXES={parseCoordinates,shortMapLink};
})();
