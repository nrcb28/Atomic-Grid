//! Bounded generational ECS for generic game entities. Prototype, not authoritative JS world.
#[derive(Clone,Copy,Debug,PartialEq,Eq)]
pub struct Entity {index:usize,generation:u32}
#[derive(Clone,Copy,Debug,PartialEq,Eq)]
pub struct Position {pub x:i32,pub y:i32}
#[derive(Clone,Copy,Debug,PartialEq,Eq)]
pub struct Motion {pub dx:i32,pub dy:i32}
pub struct World {
 generation:Vec<u32>,alive:Vec<bool>,position:Vec<Option<Position>>,motion:Vec<Option<Motion>>,
 free:Vec<usize>,limit:usize
}
impl World {
 pub fn new(limit:usize)->Option<Self>{
  if !(1..=10000).contains(&limit){return None}
  Some(Self{generation:Vec::new(),alive:Vec::new(),position:Vec::new(),motion:Vec::new(),free:Vec::new(),limit})
 }
 pub fn spawn(&mut self,p:Position,m:Option<Motion>)->Option<Entity>{
  if !(-10000..=10000).contains(&p.x)||!(-10000..=10000).contains(&p.y)||m.is_some_and(|v|!(-100..=100).contains(&v.dx)||!(-100..=100).contains(&v.dy)){return None}
  let i=if let Some(i)=self.free.pop(){i}else{
   if self.generation.len()>=self.limit{return None}
   self.generation.try_reserve(1).ok()?;self.alive.try_reserve(1).ok()?;self.position.try_reserve(1).ok()?;self.motion.try_reserve(1).ok()?;self.free.try_reserve(self.generation.len()+1-self.free.len()).ok()?;
   self.generation.push(1);self.alive.push(false);self.position.push(None);self.motion.push(None);self.generation.len()-1
  };
  self.alive[i]=true;self.position[i]=Some(p);self.motion[i]=m;
  Some(Entity{index:i,generation:self.generation[i]})
 }
 fn valid(&self,e:Entity)->bool{self.alive.get(e.index)==Some(&true)&&self.generation.get(e.index)==Some(&e.generation)}
 pub fn position(&self,e:Entity)->Option<Position>{if self.valid(e){self.position[e.index]}else{None}}
 pub fn despawn(&mut self,e:Entity)->bool{
  if !self.valid(e){return false}
  let i=e.index;self.alive[i]=false;self.position[i]=None;self.motion[i]=None;
  if let Some(g)=self.generation[i].checked_add(1){self.generation[i]=g;self.free.push(i)}
  true
 }
 pub fn tick(&mut self){
  for (p,m) in self.position.iter_mut().zip(self.motion.iter()){
   if let (Some(p),Some(m))=(p,m){p.x=(p.x+m.dx).clamp(-10000,10000);p.y=(p.y+m.dy).clamp(-10000,10000);}
  }
 }
}
#[cfg(test)]mod tests{
use super::*;
#[test]fn generation_and_capacity(){let mut w=World::new(1).unwrap();let e=w.spawn(Position{x:0,y:0},None).unwrap();assert!(w.spawn(Position{x:0,y:0},None).is_none());assert!(w.despawn(e));let next=w.spawn(Position{x:3,y:4},None).unwrap();assert_ne!(e,next);assert!(w.position(e).is_none());assert!(!w.despawn(e));assert_eq!(w.position(next),Some(Position{x:3,y:4}));}
#[test]fn deterministic_10000_entities(){let mut w=World::new(10000).unwrap();let handles:Vec<_>=(0..10000).map(|i|w.spawn(Position{x:i,y:0},Some(Motion{dx:1,dy:-2})).unwrap()).collect();for _ in 0..100{w.tick()}assert_eq!(w.position(handles[0]),Some(Position{x:100,y:-200}));assert_eq!(w.position(handles[9999]),Some(Position{x:10000,y:-200}));}
#[test]fn reject_invalid(){assert!(World::new(0).is_none());let mut w=World::new(1).unwrap();assert!(w.spawn(Position{x:i32::MAX,y:0},None).is_none());assert!(w.spawn(Position{x:0,y:0},Some(Motion{dx:i32::MIN,dy:0})).is_none());}
}
