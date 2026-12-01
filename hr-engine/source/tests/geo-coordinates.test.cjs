const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
function setup(){
 const calls=[];const c={S:{me:{role:'admin'},emp:{id:'e'},workspace:'admin',viewAs:false,_geo:{id:'unit'}},isAdmin:()=>true,byId:(kind,id)=>kind==='units'&&id==='unit'?{id}:null,toast:m=>calls.push(['toast',m]),parseGeo:()=>null,geoEdit:id=>calls.push(['edit',id]),geoSave:async()=>calls.push(['save']),geoClear:async()=>calls.push(['clear'])};
 c.window=c;vm.createContext(c);vm.runInContext(fs.readFileSync('dist/geo-coordinate-fixes.js','utf8'),c);return {c,calls};
}
test('maps coordinates accept encoded queries and prefer a place pin to the map center',()=>{
 const {c}=setup(),p=c.__HR_GEO_COORD_FIXES.parseCoordinates;
 for(const value of ['41.6416, 41.6339','41.6416 41.6339','https://www.google.com/maps/search/?api=1&query=41.6416%2C41.6339','https://www.google.com/maps/@41.6416,41.6339,18z']){
  assert.deepEqual(JSON.parse(JSON.stringify(p(value))),{lat:41.6416,lng:41.6339});
 }
 assert.deepEqual(JSON.parse(JSON.stringify(p('https://www.google.com/maps/place/Test/@41.1111,41.2222,18z/data=!3d41.6416!4d41.6339'))),{lat:41.6416,lng:41.6339});
 assert.deepEqual(JSON.parse(JSON.stringify(p('geo:41,42'))),{lat:41,lng:42});
 for(const value of ['91, 0','0, 181','not a coordinate','https://maps.app.goo.gl/test','41.4%2X41.2','https://example.org/@101.0,41.0'])assert.equal(p(value),null);
});
test('object location edit and save stay restricted to the admin workspace',async()=>{
 const {c,calls}=setup();c.geoEdit('unit');await c.geoSave();await c.geoClear();assert.deepEqual(calls,[['edit','unit'],['save'],['clear']]);
 c.S.viewAs=true;c.geoEdit('unit');await c.geoSave();await c.geoClear();assert.equal(calls.length,3);
 c.S.viewAs=false;c.S.workspace='personal';await c.geoSave();assert.equal(calls.length,3);
 c.S.workspace='admin';c.S._geo={id:'missing'};await c.geoSave();assert.equal(calls.length,3);
});
test('location save reports failures and releases the action for retry',async()=>{
 const calls=[];const c={S:{me:{},emp:{},workspace:'admin',_geo:{id:'u'}},isAdmin:()=>true,byId:()=>({}),toast:m=>calls.push(m),parseGeo(){},geoEdit(){},geoClear:async()=>{},geoSave:async()=>{throw new Error('failed');}};
 c.window=c;vm.createContext(c);vm.runInContext(fs.readFileSync('dist/geo-coordinate-fixes.js','utf8'),c);await c.geoSave();await c.geoSave();assert.equal(calls.length,2);
});
