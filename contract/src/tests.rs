extern crate std;
use super::*;
use crate::{rules, store, types::Key};
use soroban_sdk::{testutils::{Address as _, Ledger as _, storage::{Persistent as _, Temporary as _}}, vec};
fn setup() -> (Env, Address, Address) {
    let e = Env::default(); e.mock_all_auths();
    let id = e.register(ForgetMe, ()); let owner = Address::generate(&e);
    (e, id, owner)
}
fn reverse(e: &Env, c: &Challenge) -> Vec<u32> {
    let mut a = Vec::new(e); for i in (0..c.symbols.len()).rev() { a.push_back(c.symbols.get(i).unwrap()); } a
}
fn win(e: &Env, client: &ForgetMeClient, owner: &Address) -> Memory {
    let c = client.start(owner).challenge.get(0).unwrap();
    let result = client.solve(owner, &c.id, &reverse(e, &c));
    assert!(result.correct); result.profile.memories.iter().find(|m| m.kind == c.kind).unwrap()
}
#[test] fn adoption_and_isolation() {
    let (e,id,a) = setup(); let c = ForgetMeClient::new(&e,&id);
    assert!(c.profile(&a).pet.is_empty()); c.adopt(&a); assert!(c.try_adopt(&a).is_err());
    assert!(c.profile(&Address::generate(&e)).pet.is_empty());
}
#[test] fn authorization_required() {
    let e = Env::default(); let id=e.register(ForgetMe,()); let a=Address::generate(&e);
    assert!(ForgetMeClient::new(&e,&id).try_adopt(&a).is_err());
}
#[test] fn correct_answer_is_single_use() {
    let (e,id,a)=setup(); let c=ForgetMeClient::new(&e,&id); c.adopt(&a);
    let q=c.start(&a).challenge.get(0).unwrap(); assert!(c.try_start(&a).is_err());
    let answer=reverse(&e,&q); let r=c.solve(&a,&q.id,&answer); assert!(r.correct);
    assert_eq!(r.profile.pet.get(0).unwrap().solved,1); assert!(c.try_solve(&a,&q.id,&answer).is_err());
}
#[test] fn wrong_answer_consumes_attempt() {
    let (e,id,a)=setup(); let c=ForgetMeClient::new(&e,&id); c.adopt(&a);
    let q=c.start(&a).challenge.get(0).unwrap(); let mut answer=reverse(&e,&q);
    answer.set(0,(answer.get(0).unwrap()+1)%4); let r=c.solve(&a,&q.id,&answer);
    assert!(!r.correct); assert!(r.profile.memories.is_empty()); assert!(r.profile.challenge.is_empty());
}
#[test] fn invalid_input_and_stale_id_rejected() {
    let (e,id,a)=setup(); let c=ForgetMeClient::new(&e,&id); c.adopt(&a);
    let q=c.start(&a).challenge.get(0).unwrap(); let answer=reverse(&e,&q);
    assert!(c.try_solve(&a,&q.id,&vec![&e, 7u32]).is_err());
    assert!(c.try_solve(&a,&(q.id+1),&answer).is_err()); assert!(c.profile(&a) .challenge.len() == 1);
}
#[test] fn expired_challenge_cannot_be_solved() {
    let (e,id,a)=setup(); let c=ForgetMeClient::new(&e,&id); c.adopt(&a);
    let q=c.start(&a).challenge.get(0).unwrap(); e.ledger().with_mut(|l|l.timestamp=q.expires_at);
    assert!(c.try_solve(&a,&q.id,&reverse(&e,&q)).is_err()); assert!(c.start(&a).challenge.get(0).unwrap().id>q.id);
}
#[test] fn expired_memory_cannot_be_preserved() {
    let (e,id,a)=setup(); let c=ForgetMeClient::new(&e,&id); c.adopt(&a); let m=win(&e,&c,&a);
    e.ledger().with_mut(|l|l.timestamp=m.expires_at); assert!(c.profile(&a).memories.is_empty());
    assert!(c.try_preserve(&a,&m.kind).is_err()); assert_eq!(c.profile(&a).pet.get(0).unwrap().solved,1);
}
#[test] fn archive_limit_and_persistence() {
    let (e,id,a)=setup(); let c=ForgetMeClient::new(&e,&id); c.adopt(&a);
    for _ in 0..3 { let m=win(&e,&c,&a); c.preserve(&a,&m.kind); assert!(c.try_preserve(&a,&m.kind).is_err()); }
    let m=win(&e,&c,&a); assert!(c.try_preserve(&a,&m.kind).is_err());
    let mask=c.profile(&a).pet.get(0).unwrap().archived; assert_eq!(mask.count_ones(),3);
    e.ledger().with_mut(|l|l.timestamp=m.expires_at); assert_eq!(c.profile(&a).pet.get(0).unwrap().archived,mask);
}
#[test] fn ttl_is_distinct_and_reads_do_not_renew() {
    let (e,id,a)=setup(); let c=ForgetMeClient::new(&e,&id); c.adopt(&a); let m=win(&e,&c,&a);
    let ttl=||e.as_contract(&id,|| (e.storage().persistent().get_ttl(&Key::Pet(a.clone())),e.storage().temporary().get_ttl(&Key::Memory(a.clone(),m.kind))));
    let initial=ttl(); assert!(initial.0>=initial.1); assert!(initial.1>=store::MEMORY_TTL.min(e.storage().max_ttl()));
    c.profile(&a); assert_eq!(ttl(),initial);
    assert_eq!(rules::ARCHIVE_LIMIT,3);
}
#[test] fn independent_memory_expiration() {
    let (e,id,a)=setup(); let c=ForgetMeClient::new(&e,&id); c.adopt(&a);
    let first=win(&e,&c,&a);
    e.ledger().with_mut(|l|l.timestamp += 60);
    let second=win(&e,&c,&a);
    assert_ne!(first.kind,second.kind);
    e.ledger().with_mut(|l|l.timestamp=first.expires_at);
    let profile=c.profile(&a);
    assert_eq!(profile.memories.len(),1);
    assert_eq!(profile.memories.get(0).unwrap().kind,second.kind);
}
#[test] fn expired_challenge_does_not_replace_new_challenge() {
    let (e,id,a)=setup(); let c=ForgetMeClient::new(&e,&id); c.adopt(&a);
    let first=c.start(&a).challenge.get(0).unwrap();
    e.ledger().with_mut(|l|l.timestamp=first.expires_at);
    let second=c.start(&a).challenge.get(0).unwrap();
    assert!(c.try_solve(&a,&first.id,&reverse(&e,&first)).is_err());
    assert_eq!(c.profile(&a).challenge.get(0).unwrap().id,second.id);
}
