// Versioned, employee-specific receipts for ordinary HR documents.
(function (root) {
  'use strict';
  const revision = row => Number.isSafeInteger(row?.ackRevision) && row.ackRevision > 0 ? row.ackRevision : 1;
  const version = doc => String(doc?.version || '1.0');
  function nextVersion(doc) {
    const label = version(doc), part = /^(.*\.)(\d+)$/.exec(label);
    return part && Number.isSafeInteger(Number(part[2]) + 1) ? part[1] + (Number(part[2]) + 1) : label + '.1';
  }
  function content(doc) {
    return {title:doc.title || '', category:doc.category || '', unitId:doc.unitId || '',
      text:doc.body ?? doc.text ?? '', link:doc.link || '', requiresAck:!!doc.requiresAck, summary:doc.summary || []};
  }
  function same(a, b) {
    const ordered = (_, v) => v && typeof v === 'object' && !Array.isArray(v)
      ? Object.fromEntries(Object.keys(v).sort().map(k => [k, v[k]])) : v;
    return JSON.stringify(a, ordered) === JSON.stringify(b, ordered);
  }
  function snapshot(doc) {
    return {...content(doc), version:version(doc), publishedAt:doc.publishedAt || '', ackRevision:revision(doc)};
  }
  const matches = (ack, doc) => !!doc && ack.docId === doc.id && revision(ack) === revision(doc);
  const receiptId = (doc, employeeId) => ['doc-ack', encodeURIComponent(doc.id), encodeURIComponent(employeeId), revision(doc)].join('|');
  function evidence(ack, doc) {
    if (ack.documentSnapshot) return ack.documentSnapshot;
    return matches(ack, doc) ? snapshot(doc) : null;
  }
  function freezeLegacy(ack, doc) {
    return {...ack, ackRevision:revision(doc), documentSnapshot:snapshot(doc), legacyEvidence:true};
  }
  function accepts(data, changes, employeeId) {
    const documents = new Map((data.documents || []).map(d => [d.id, d]));
    const acks = new Map((data.acks || []).map(a => [a.id, a]));
    const changedDocs = new Map(), changedAcks = new Map(), seen = new Set();
    for (const [table,id,after] of changes) {
      const target = table === 'documents' ? changedDocs : table === 'acks' ? changedAcks : null;
      if (!target) continue;
      if (target.has(id)) return false;
      target.set(id, after);
    }
    for (const [id,after] of changedDocs) {
      const before = documents.get(id);
      if (!before) { if (after && revision(after) !== 1) return false; continue; }
      if (after && same(content(before),content(after))) {
        if (revision(after) !== revision(before) || version(after) !== version(before)) return false;
        continue;
      }
      if (after && (after.ackRevision !== revision(before) + 1 || after.version !== nextVersion(before))) return false;
      for (const a of acks.values()) {
        if (matches(a,before) && !a.documentSnapshot && !same(changedAcks.get(a.id),freezeLegacy(a,before))) return false;
      }
    }
    for (const [id,after] of changedAcks) {
      const before = acks.get(id), docId = before?.docId || after?.docId;
      if (!documents.has(docId) && String(docId).startsWith('app_rules_') && (!after || after.docId === docId)) continue;
      if (same(before,after)) continue;
      const doc = documents.get(docId);
      if (!doc || !after) return false;
      if (before) {
        const next = changedDocs.get(docId);
        if (!changedDocs.has(docId) || next && same(content(next),content(doc)) || before.documentSnapshot ||
            !matches(before,doc) || !same(after,freezeLegacy(before,doc))) return false;
      } else {
        const employee = (data.employees || []).find(e => e.id === employeeId);
        if (changedDocs.has(docId) || !employee || !doc.requiresAck || doc.unitId && doc.unitId !== employee.unitId ||
            after.employeeId !== employeeId || after.ackRevision !== revision(doc) || after.id !== receiptId(doc,employeeId) ||
            after.legacyEvidence || !Number.isFinite(Date.parse(after.at)) || !same(after.documentSnapshot,snapshot(doc))) return false;
        if (seen.has(docId) || [...acks.values()].some(a => a.employeeId === employeeId && matches(a,doc))) return false;
        seen.add(docId);
      }
    }
    return true;
  }
  root.HRDocumentRevisions = {revision, version, nextVersion, content, same, matches, snapshot, receiptId, evidence, freezeLegacy, accepts};
})(globalThis);
