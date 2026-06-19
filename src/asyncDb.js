/**
 * @deprecated The monolithic data-access layer has been split into the
 * per-entity repository layer under `src/repository/`. Import that instead:
 *
 *   const repo = require('./repository');
 *   await repo.case.findById(id);
 *
 * This file is kept only as a compatibility shim and will be removed.
 */
module.exports = require('./repository');
