const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
test('personal workspace does not overwrite the stored admin role when a session is reused',()=>{
 const user={id:'test-admin',role:'admin'},col={users:[user]},S={me:user,workspace:'personal'};
 const ctx={S,byId:(_table,id)=>col.users.find(row=>row.id===id),canManage:()=>true,realRole:()=>user.role};
 const source=fs.readFileSync('dist/original-03.js','utf8');
 const start=source.indexOf('function applyWS()');
 vm.createContext(ctx);vm.runInContext(source.slice(start,source.indexOf('\n}',start)+2),ctx);
 ctx.applyWS();assert.equal(S.me.role,'employee');assert.equal(user.role,'admin');assert.notEqual(S.me,user);
 S.me=null;ctx.applyWS();S.me=user;ctx.applyWS();assert.equal(user.role,'admin');assert.equal(S.me.role,'employee');
 S.workspace='admin';ctx.applyWS();assert.equal(S.me.role,'admin');assert.equal(user.role,'admin');
});
