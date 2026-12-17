(() => {
  'use strict';

  // The queue is a snapshot. Filtering it by the historical reporting dates
  // would hide appointments created before that period that are still due.
  function dimensions(rows, ownAccount) {
    const tasks = new Map();
    for (const row of rows) {
      if (row.kind !== 'appointment' || !row.taskId || !row.ownerAccountId) continue;
      if (ownAccount && row.ownerAccountId !== ownAccount.id) continue;
      if (!tasks.has(row.taskId)) {
        tasks.set(row.taskId, {
          ...row,
          accountId: row.ownerAccountId,
          actorName: row.ownerName || row.ownerAccountId
        });
      }
    }
    return [...tasks.values()];
  }

  window.DNurtureReportSeatLoad = Object.freeze({dimensions});
})();
