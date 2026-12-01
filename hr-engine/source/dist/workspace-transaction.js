/* Business operations whose related rows must be committed together. */
async function commitHRWorkspace(tables, mutate, guard, reads = []) {
  const writable = new Set(['positions','employees','audit','surveys','survdone','survresp','chats','igmsg','chatconv','chatmsg','chatread','notifications','hrmsgs','sos','payroll','documents','acks']);
  if (!tables.length || tables.some(name => !writable.has(name))) throw Error('Invalid transaction table');
  const actor = S.me?.id, employee = S.emp?.id, workspace = S.workspace;
  const sameSession = () => S.me?.id === actor && S.emp?.id === employee && S.workspace === workspace;
  function check() {
    if (!actor || !employee || !sameSession() || S.viewAs || S.readOnly || S.storageBlocked || S.ready === false || !guard()) {
      throw Error('Workspace changed or unavailable');
    }
  }
  function stage(base) {
    if (!base || typeof base !== 'object' || Array.isArray(base)) throw Error('Invalid workspace');
    const draft = JSON.parse(JSON.stringify(base));
    for (const name of COLS) draft[name] ??= [];
    for (const name of tables) {
      draft[name] ??= [];
      if (!Array.isArray(draft[name])) throw Error('Invalid collection');
    }
    const result = mutate(draft);
    if (result && typeof result.then === 'function') throw Error('An atomic edit must be synchronous');
    const next = {...base};
    for (const name of tables) next[name] = draft[name];
    return {next, result};
  }
  async function localCommit() {
    check();
    const raw = localStorage.getItem('ghr-mem');
    const {next, result} = stage(raw === null ? col : JSON.parse(raw));
    const encoded = JSON.stringify(next);
    const baseline = S._lastLocal && S._lastLocal !== raw ? JSON.parse(S._lastLocal) : null;
    if (baseline) for (const name of tables) baseline[name] = next[name];
    check();
    const remoteStore=globalThis.HRSimulation||globalThis.HROwner; if(remoteStore)await remoteStore.commit(raw, encoded);
    else {
      if (localStorage.getItem('ghr-mem') !== raw) throw Error('storage conflict');
      localStorage.setItem('ghr-mem', encoded);
    }
    if (sameSession()) {
      for (const name of tables) col[name] = next[name];
      S._lastLocal = baseline ? JSON.stringify(baseline) : encoded;
      S._persistErr = false;
      IDX_VER++;
    }
    return result;
  }
  const provider = DB || globalThis.__HR_STORAGE_BRIDGE;
  if (!provider) {
    const remoteStore=globalThis.HRSimulation||globalThis.HROwner;
    if (remoteStore?.runRow) return remoteStore.runRow(localCommit);
    if (globalThis.navigator?.locks) return navigator.locks.request('chido-hr-workspace-write', localCommit);
    return localCommit();
  }
  check();
  if (!provider.runTransaction || !provider.collection) throw Error('Atomic writes are unavailable on the connected database');
  const base = JSON.parse(JSON.stringify(col)), {next, result} = stage(base);
  // A provider can return fields in a different order from the local snapshot.
  const rowKey = row => JSON.stringify(row, (_, value) => value && typeof value === 'object' && !Array.isArray(value)
    ? Object.fromEntries(Object.keys(value).sort().map(key => [key, value[key]])) : value);
  const changes = [], checks = new Map();
  function expect(name, id, before) {
    const key = JSON.stringify([name,id]);
    checks.set(key, {ref:provider.collection(name).doc(id), before});
    return checks.get(key).ref;
  }
  for (const [name,id] of reads) expect(name, id, (base[name] || []).find(row => row.id === id));
  for (const name of tables) {
    const before = new Map((base[name] || []).map(row => [row.id,row]));
    const after = new Map(next[name].map(row => [row.id,row]));
    for (const id of new Set([...before.keys(), ...after.keys()])) {
      const old = before.get(id), row = after.get(id);
      if (rowKey(old) !== rowKey(row)) changes.push({name, id, row, ref:expect(name, id, old)});
    }
  }
  await provider.runTransaction(async tx => {
    for (const {ref,before} of checks.values()) {
      const doc = await tx.get(ref);
      const body = doc.data();
      const actual = body === undefined ? undefined : {...body, id:ref.id};
      if (rowKey(actual) !== rowKey(before)) throw Error('storage conflict');
    }
    check();
    for (const {ref,row} of changes) {
      if (!row) tx.delete(ref);
      else { const {id, ...body} = row; tx.set(ref, body); }
    }
  });
  if (sameSession()) {
    for (const name of tables) {
      const rows = new Map((col[name] || []).map(row => [row.id,row]));
      for (const change of changes) if (change.name === name) {
        if (change.row) rows.set(change.id, change.row);
        else rows.delete(change.id);
      }
      col[name] = [...rows.values()];
    }
    IDX_VER++;
  }
  return result;
}
