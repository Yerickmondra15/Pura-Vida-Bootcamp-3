#![no_std]
use soroban_sdk::{contract, contractimpl, Address, Env, Vec};
mod rules;
mod store;
mod types;
pub use types::{Challenge, GameError, Memory, Outcome, Pet, Profile};

#[contract]
pub struct ForgetMe;

#[contractimpl]
impl ForgetMe {
    pub fn profile(env: Env, owner: Address) -> Profile {
        store::profile(&env, &owner)
    }

    pub fn adopt(env: Env, owner: Address) -> Result<Profile, GameError> {
        owner.require_auth();
        if store::pet(&env, &owner).is_some() { return Err(GameError::AlreadyBorn); }
        let pet = Pet { born_at: env.ledger().timestamp(), solved: 0, attempts: 0, archived: 0 };
        store::save_pet(&env, &owner, &pet);
        Ok(store::profile(&env, &owner))
    }

    pub fn start(env: Env, owner: Address) -> Result<Profile, GameError> {
        owner.require_auth();
        let mut pet = store::pet(&env, &owner).ok_or(GameError::NoPet)?;
        if store::challenge(&env, &owner).is_some() { return Err(GameError::ChallengeActive); }
        // Favor uncollected memories; a recovered fragment can be refreshed after all are collected.
        let mut candidates: Vec<u32> = Vec::new(&env);
        for kind in 0..rules::KINDS {
            if !rules::contains(pet.archived, kind) && store::memory(&env, &owner, kind).is_none() {
                candidates.push_back(kind);
            }
        }
        if candidates.is_empty() {
            for kind in 0..rules::KINDS {
                if !rules::contains(pet.archived, kind) { candidates.push_back(kind); }
            }
        }
        if candidates.is_empty() { return Err(GameError::AllCollected); }
        let rng = env.prng();
        let kind = candidates.get(rng.gen_range::<u64>(0u64..=(candidates.len() - 1) as u64) as u32).unwrap();
        let mut symbols = Vec::new(&env);
        for _ in 0..rules::LENGTH { symbols.push_back(rng.gen_range::<u64>(0u64..=(rules::SYMBOLS - 1) as u64) as u32); }
        pet.attempts = pet.attempts.checked_add(1).ok_or(GameError::CounterExhausted)?;
        let c = Challenge { id: pet.attempts, symbols, kind, expires_at: env.ledger().timestamp().saturating_add(rules::CHALLENGE_SECONDS) };
        store::save_pet(&env, &owner, &pet);
        store::save_challenge(&env, &owner, &c);
        Ok(store::profile(&env, &owner))
    }

    pub fn solve(env: Env, owner: Address, id: u32, answer: Vec<u32>) -> Result<Outcome, GameError> {
        owner.require_auth();
        rules::validate_answer(&answer)?;
        let mut pet = store::pet(&env, &owner).ok_or(GameError::NoPet)?;
        let c = store::challenge(&env, &owner).ok_or(GameError::ChallengeMissing)?;
        if c.id != id { return Err(GameError::StaleChallenge); }
        // A valid submission consumes the challenge, even when the answer is wrong.
        let correct = rules::correct(&c.symbols, &answer);
        store::remove_challenge(&env, &owner);
        if correct {
            pet.solved = pet.solved.saturating_add(1);
            if !rules::contains(pet.archived, c.kind) {
                store::save_memory(&env, &owner, &Memory { kind: c.kind, expires_at: env.ledger().timestamp().saturating_add(rules::MEMORY_SECONDS) });
            }
        }
        store::save_pet(&env, &owner, &pet);
        Ok(Outcome { correct, profile: store::profile(&env, &owner) })
    }

    pub fn preserve(env: Env, owner: Address, kind: u32) -> Result<Profile, GameError> {
        owner.require_auth();
        if kind >= rules::KINDS { return Err(GameError::InvalidKind); }
        let mut pet = store::pet(&env, &owner).ok_or(GameError::NoPet)?;
        if rules::contains(pet.archived, kind) { return Err(GameError::AlreadyArchived); }
        if pet.archived.count_ones() >= rules::ARCHIVE_LIMIT { return Err(GameError::ArchiveFull); }
        store::memory(&env, &owner, kind).ok_or(GameError::MemoryMissing)?;
        pet.archived |= 1 << kind;
        store::save_pet(&env, &owner, &pet);
        store::remove_memory(&env, &owner, kind);
        Ok(store::profile(&env, &owner))
    }
}

#[cfg(test)]
mod tests;
