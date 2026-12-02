const mongoose = require('mongoose');

/**
 * Runs an operation inside a MongoDB transaction when supported (Atlas / Replica Set),
 * and gracefully falls back to direct execution on standalone instances.
 */
const runWithTransaction = async (work) => {
  const session = await mongoose.startSession();
  try {
    let result;
    await session.withTransaction(async () => {
      result = await work(session);
    });
    return result;
  } catch (err) {
    const isStandaloneError =
      err.code === 20 ||
      (err.message && err.message.includes('Transaction numbers are only allowed on a replica set'));
    if (isStandaloneError) {
      return await work(null);
    }
    throw err;
  } finally {
    await session.endSession();
  }
};

module.exports = { runWithTransaction };
