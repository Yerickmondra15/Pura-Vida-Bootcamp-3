use soroban_sdk::{contracterror, contracttype, Address, Vec};

#[contracttype]
#[derive(Clone, Debug, Eq, PartialEq)]
pub struct Pet {
    pub born_at: u64,
    pub solved: u32,
    pub attempts: u32,
    // Each bit represents one permanently kept memory.
    pub archived: u32,
}

#[contracttype]
#[derive(Clone, Debug, Eq, PartialEq)]
pub struct Challenge {
    pub id: u32,
    pub symbols: Vec<u32>,
    pub kind: u32,
    pub expires_at: u64,
}

#[contracttype]
#[derive(Clone, Debug, Eq, PartialEq)]
pub struct Memory {
    pub kind: u32,
    pub expires_at: u64,
}

#[contracttype]
#[derive(Clone, Debug, Eq, PartialEq)]
pub struct Profile {
    pub pet: Option<Pet>,
    pub memories: Vec<Memory>,
    pub challenge: Option<Challenge>,
    pub now: u64,
}

#[contracttype]
#[derive(Clone, Debug, Eq, PartialEq)]
pub struct Outcome {
    pub correct: bool,
    pub profile: Profile,
}

#[contracttype]
#[derive(Clone)]
pub enum Key {
    Pet(Address),
    Challenge(Address),
    Memory(Address, u32),
}

#[contracterror]
#[derive(Clone, Copy, Debug, Eq, PartialEq)]
#[repr(u32)]
pub enum GameError {
    AlreadyBorn = 1,
    NoPet = 2,
    ChallengeActive = 3,
    ChallengeMissing = 4,
    InvalidAnswer = 5,
    MemoryMissing = 6,
    ArchiveFull = 7,
    AlreadyArchived = 8,
    InvalidKind = 9,
    AllCollected = 10,
    StaleChallenge = 11,
    CounterExhausted = 12,
}
