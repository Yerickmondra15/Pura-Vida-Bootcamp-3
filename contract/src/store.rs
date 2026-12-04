use soroban_sdk::{Address, Env, Vec};
use crate::{rules, types::{Challenge, Key, Memory, Pet, Profile}};

// Approximate at five seconds per ledger. Exact gameplay expiry uses ledger timestamps.
const DAY: u32 = 17_280;
pub const PET_TTL: u32 = 30 * DAY;
pub const PET_THRESHOLD: u32 = 7 * DAY;
pub const CHALLENGE_TTL: u32 = 720; // ~1 hour
pub const MEMORY_TTL: u32 = 2_160; // ~3 hours

pub fn pet(env: &Env, owner: &Address) -> Option<Pet> {
    env.storage().persistent().get(&Key::Pet(owner.clone()))
}

pub fn save_pet(env: &Env, owner: &Address, value: &Pet) {
    let key = Key::Pet(owner.clone());
    let max = env.storage().max_ttl();
    let target = PET_TTL.min(max);
    let threshold = PET_THRESHOLD.min(target);
    env.storage().persistent().set(&key, value);
    env.storage().persistent().extend_ttl(&key, threshold, target);
    env.storage().instance().extend_ttl(threshold, target);
}

pub fn challenge(env: &Env, owner: &Address) -> Option<Challenge> {
    let c: Option<Challenge> = env.storage().temporary().get(&Key::Challenge(owner.clone()));
    c.filter(|v| env.ledger().timestamp() < v.expires_at)
}

pub fn save_challenge(env: &Env, owner: &Address, value: &Challenge) {
    let key = Key::Challenge(owner.clone());
    env.storage().temporary().set(&key, value);
    let target = CHALLENGE_TTL.min(env.storage().max_ttl());
    env.storage().temporary().extend_ttl(&key, target, target);
}

pub fn remove_challenge(env: &Env, owner: &Address) {
    env.storage().temporary().remove(&Key::Challenge(owner.clone()));
}

pub fn memory(env: &Env, owner: &Address, kind: u32) -> Option<Memory> {
    let m: Option<Memory> = env.storage().temporary().get(&Key::Memory(owner.clone(), kind));
    m.filter(|v| env.ledger().timestamp() < v.expires_at)
}

pub fn save_memory(env: &Env, owner: &Address, value: &Memory) {
    let key = Key::Memory(owner.clone(), value.kind);
    env.storage().temporary().set(&key, value);
    let target = MEMORY_TTL.min(env.storage().max_ttl());
    env.storage().temporary().extend_ttl(&key, target, target);
}

pub fn remove_memory(env: &Env, owner: &Address, kind: u32) {
    env.storage().temporary().remove(&Key::Memory(owner.clone(), kind));
}

pub fn profile(env: &Env, owner: &Address) -> Profile {
    let mut memories = Vec::new(env);
    for kind in 0..rules::KINDS {
        if let Some(value) = memory(env, owner, kind) { memories.push_back(value); }
    }
    let mut pets = Vec::new(env);
    if let Some(value) = pet(env, owner) { pets.push_back(value); }
    let mut challenges = Vec::new(env);
    if let Some(value) = challenge(env, owner) { challenges.push_back(value); }
    Profile { pet: pets, memories, challenge: challenges, now: env.ledger().timestamp() }
}
