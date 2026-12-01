const fs=require('fs'),vm=require('vm'),assert=require('assert');
const path=require('path');
const source=fs.readFileSync(path.resolve(__dirname,'../public/career/js/giftoy-latest-exact.js'),'utf8');
const start=source.indexOf('function load(){');
const end=source.indexOf('var LOG=S.log=',start);
assert(start>=0&&end>start,'sync implementation missing');
const persistenceCode=source.slice(start,end);
async function run(){
  const calls=[];let revision=0;let responseStatus=200;
  const elements={};
  const document={body:{appendChild(x){elements[x.id]=x;}},createElement(){return {style:{},dataset:{},setAttribute(){}}},getElementById(id){return elements[id]||null}};
  const state={nid:100,role:'admin',templates:[],vacancies:[],cands:[],stats:{},sms:{},log:[],questions:[]};
  const ctx={document,window:{__CAREER_ADMIN:true,__CAREER_SYNC_URL:'/admin/career/sync-original',__CAREER_CSRF:'test',__CAREER_REVISION:0,__CAREER_STATE:state},S:state,
   fetch:async(url,request)=>{let data=JSON.parse(request.body);calls.push(data);return {ok:responseStatus===200,status:responseStatus,json:async()=>responseStatus===200?{ok:true,revision:++revision}:{message:'validation fail'}}},
   alert:(message)=>{ctx.alerts.push(message)},alerts:[],Promise,JSON,Object,Error,Number};
  ctx.window.alert=(message)=>ctx.alerts.push(message);
  vm.createContext(ctx);vm.runInContext(persistenceCode,ctx);
  assert.equal(ctx.load().templates.length,0);
  await ctx.save();
  assert.equal(calls.length,1);assert.equal(calls[0].state.templates.length,0);assert.equal(ctx.window.__CAREER_REVISION,1);
  ctx.S.templates.push({id:'t1',title:'კურიერი'});await ctx.save();
  assert.equal(calls.length,2);assert.equal(calls[1].revision,1);assert.equal(calls[1].state.templates[0].id,'t1');
  // Sequential updates must not conflict with the revision produced by the previous request.
  const p1=(ctx.S.templates[0].title='მოლარე',ctx.save());
  const p2=(ctx.S.templates[0].title='მენეჯერი',ctx.save());
  await Promise.all([p1,p2]);
  assert.equal(calls[2].revision,2);assert.equal(calls[3].revision,3);
  assert.equal(ctx.window.__CAREER_REVISION,4);
  assert.equal(elements['career-save-status'].dataset.status,'success');
  responseStatus=422;await ctx.save();
  assert.equal(ctx.alerts.length,1);
  assert.equal(elements['career-save-status'].dataset.status,'error');
  console.log('PASS: empty templates, versioning, queued updates, success indicator and API error indicator');
}
run().catch(error=>{console.error(error);process.exit(1)});
