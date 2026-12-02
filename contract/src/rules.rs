use soroban_sdk::Vec;
use crate::types::GameError;

pub const KINDS: u32 = 6;
pub const ARCHIVE_LIMIT: u32 = 3;
pub const SYMBOLS: u32 = 4;
pub const LENGTH: u32 = 4;
pub const CHALLENGE_SECONDS: u64 = 180;
pub const MEMORY_SECONDS: u64 = 900;

pub fn contains(mask: u32, kind: u32) -> bool {
    kind < KINDS && mask & (1 << kind) != 0
}

pub fn validate_answer(answer: &Vec<u32>) -> Result<(), GameError> {
    if answer.len() != LENGTH || answer.iter().any(|v| v >= SYMBOLS) {
        return Err(GameError::InvalidAnswer);
    }
    Ok(())
}

// The contract, never the browser, evaluates the reversed sequence.
pub fn correct(sequence: &Vec<u32>, answer: &Vec<u32>) -> bool {
    sequence.len() == LENGTH && answer.len() == LENGTH &&
        (0..LENGTH).all(|i| sequence.get(i) == answer.get(LENGTH - 1 - i))
}
