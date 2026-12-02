//! Bounded generational ECS for generic game entities. Prototype, not authoritative JS world.
#[derive(Clone,Copy,Debug,PartialEq,Eq)]
pub struct Entity {index:usize,generation:u32}
#[derive(Clone,Copy,Debug,PartialEq,Eq)]
pub struct Position {pub x:i32,pub y:i32}
#[derive(Clone,Copy,Debug,PartialEq,Eq)]
pub struct Motion {pub dx:i32,pub dy:i32}
pub struct World {
 generation:Vec<u32>,alive:Vec<bool>,position:Vec<Option<Position>>,motion:Vec<Option<Motion>>,
 status:Vec<Option<u32>>,free:Vec<usize>,limit:usize
}
impl World {
 pub fn new(limit:usize)->Option<Self>{
  if !(1..=10000).contains(&limit){return None}
  Some(Self{generation:Vec::new(),alive:Vec::new(),position:Vec::new(),motion:Vec::new(),status:Vec::new(),free:Vec::new(),limit})
 }
 pub fn spawn(&mut self,p:Position,m:Option<Motion>)->Option<Entity>{
  if !(-10000..=10000).contains(&p.x)||!(-10000..=10000).contains(&p.y)||m.is_some_and(|v|!(-100..=100).contains(&v.dx)||!(-100..=100).contains(&v.dy)){return None}
  let i=if let Some(i)=self.free.pop(){i}else{
   if self.generation.len()>=self.limit{return None}
   self.generation.try_reserve(1).ok()?;self.alive.try_reserve(1).ok()?;self.position.try_reserve(1).ok()?;self.motion.try_reserve(1).ok()?;self.status.try_reserve(1).ok()?;self.free.try_reserve(self.generation.len()+1-self.free.len()).ok()?;
   self.generation.push(1);self.alive.push(false);self.position.push(None);self.motion.push(None);self.status.push(None);self.generation.len()-1
  };
  self.alive[i]=true;self.position[i]=Some(p);self.motion[i]=m;
  Some(Entity{index:i,generation:self.generation[i]})
 }
 fn valid(&self,e:Entity)->bool{self.alive.get(e.index)==Some(&true)&&self.generation.get(e.index)==Some(&e.generation)}
 pub fn position(&self,e:Entity)->Option<Position>{if self.valid(e){self.position[e.index]}else{None}}
 pub fn despawn(&mut self,e:Entity)->bool{
  if !self.valid(e){return false}
  let i=e.index;self.alive[i]=false;self.position[i]=None;self.motion[i]=None;self.status[i]=None;
  if let Some(g)=self.generation[i].checked_add(1){self.generation[i]=g;self.free.push(i)}
  true
 }
 pub fn set_status(&mut self,e:Entity,status:u32)->bool{
  if status>=5||!self.valid(e){return false}
  self.status[e.index]=Some(status);true
 }
 pub fn status_counts(&self)->[u32;5]{
  let mut counts=[0;5];for &status in self.status.iter().flatten(){counts[status as usize]+=1;}counts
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

#[repr(C)]
pub struct AssetCounts {pub ok:u32,pub counts:[u32;5]}
/// Safety: packed must reference len readable, aligned u32 values throughout the call.
/// Each entity is a tile/status pair; JNI owns and validates the input buffer.
#[no_mangle]
pub unsafe extern "C" fn ag_ecs_assets(size:u32,packed:*const u32,len:usize)->AssetCounts{
 let bad=||AssetCounts{ok:0,counts:[0;5]};
 if ![10,20,50,100].contains(&size)||len%2!=0||len>2*(size*size) as usize{return bad()}
 if len==0{return AssetCounts{ok:1,counts:[0;5]}}
 if packed.is_null()||packed as usize%std::mem::align_of::<u32>()!=0||(packed as usize).checked_add(len*4).is_none(){return bad()}
 std::panic::catch_unwind(||{
  let data=unsafe{std::slice::from_raw_parts(packed,len)};
  let mut world=match World::new((size*size) as usize){Some(w)=>w,None=>return bad()};
  let mut seen=[false;10000];
  for row in data.chunks_exact(2){
   let tile=row[0];if tile>=size*size||row[1]>=5||seen[tile as usize]{return bad()}
   seen[tile as usize]=true;
   let Some(e)=world.spawn(Position{x:(tile%size) as i32,y:(tile/size) as i32},None)else{return bad()};
   if !world.set_status(e,row[1]){return bad()}
  }
  AssetCounts{ok:1,counts:world.status_counts()}
 }).unwrap_or_else(|_|bad())
}
#[cfg(test)]mod asset_tests{
 use super::*;
 #[test]fn snapshot_counts_and_validation(){
  let input:Vec<u32>=(0..10000u32).flat_map(|i|[i,i%5]).collect();
  let r=unsafe{ag_ecs_assets(100,input.as_ptr(),input.len())};
  assert_eq!(r.ok,1);assert_eq!(r.counts,[2000;5]);
  for invalid in [[0,0,0,1],[100,0,1,1],[0,9,1,1]]{
   assert_eq!(unsafe{ag_ecs_assets(10,invalid.as_ptr(),invalid.len())}.ok,0);
  }
  assert_eq!(unsafe{ag_ecs_assets(10,std::ptr::null(),0)}.ok,1);
 }
}
