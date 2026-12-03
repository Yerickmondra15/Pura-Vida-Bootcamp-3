// A transaction with an elapsed time bound cannot be included in a future ledger.
// Wait for an additional margin before allowing the player to retry.
export function canRetry(status, deadline, ledgerTime) {
  return status === 'SUCCESS' || status === 'FAILED' ||
    (status === 'NOT_FOUND' && Number.isFinite(deadline) && ledgerTime > deadline + 30);
}
