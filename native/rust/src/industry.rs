//! Fictional game economy and generic environmental inventory.
#[repr(C)]
#[derive(Clone,Copy,Debug,PartialEq,Eq)]
pub struct Market {pub rng:u32,pub weather:u32,pub cents:u32,pub demand:u32,pub material:u32}
fn draw(rng:&mut u32)->u64{*rng=rng.wrapping_mul(1664525).wrapping_add(1013904223);u64::from(*rng)}
#[no_mangle]
pub extern "C" fn ag_industry_market(mut rng:u32)->Market{
    const D:u64=1u64<<32;
    let r=draw(&mut rng);
    let weather=if r*100<12*D{0}else if r*100<30*D{1}else{2};
    let cents=6500+if weather==0{1200}else{0}+((draw(&mut rng)*5000+D/2)/D) as u32;
    let demand=120+(draw(&mut rng)*150/D) as u32;
    let material=205+(draw(&mut rng)*65/D) as u32;
    Market{rng,weather,cents,demand,material}
}
#[repr(C)]
#[derive(Clone,Copy,Debug,Default,PartialEq,Eq)]
pub struct Tile{pub reserve:u32,pub initial:u32,pub restored:u32}
#[repr(C)]
#[derive(Clone,Copy,Debug,Default,PartialEq,Eq)]
pub struct Sector{pub reserve:u64,pub extracted:u64,pub restored:u64}
fn chunk(input:&[Tile],output:&mut[Sector],size:usize,first:usize){
    let n=size/10;
    for (offset,out) in output.iter_mut().enumerate(){
        let index=first+offset;
        let x=(index%n)*10;let y=(index/n)*10;
        let mut sum=Sector::default();
        for row in y..y+10{for t in &input[row*size+x..row*size+x+10]{
            sum.reserve+=u64::from(t.reserve);sum.extracted+=u64::from(t.initial-t.reserve);sum.restored+=u64::from(t.restored);
        }}
        *out=sum;
    }
}
pub fn survey(input:&[Tile],size:usize,workers:usize)->Option<Vec<Sector>>{
    if ![10,20,50,100].contains(&size)||input.len()!=size*size||input.iter().any(|t|t.reserve>t.initial||t.restored>t.initial-t.reserve){return None}
    let count=(size/10).pow(2);let mut result=Vec::new();result.try_reserve_exact(count).ok()?;result.resize(count,Sector::default());
    let threads=workers.clamp(1,4).min(count);let block=(count+threads-1)/threads;
    if threads==1{chunk(input,&mut result,size,0);}
    else{std::thread::scope(|scope|->Option<()>{for(i,part)in result.chunks_mut(block).enumerate(){std::thread::Builder::new().spawn_scoped(scope,move||chunk(input,part,size,i*block)).ok()?;}Some(())})?;}
    Some(result)
}
// Only one FFI survey may allocate workers at a time; each survey is still parallel.
static SURVEY_GATE:std::sync::Mutex<()>=std::sync::Mutex::new(());
/// Safety: JNI provides valid, aligned, disjoint arrays of the supplied lengths.
#[no_mangle]
pub unsafe extern "C" fn ag_industry_survey(input:*const Tile,len:usize,size:usize,workers:usize,output:*mut Sector,out_len:usize)->i32{
    if input.is_null()||output.is_null()||!(1..=4).contains(&workers)||![10,20,50,100].contains(&size)||len!=size*size||out_len!=(size/10).pow(2){return 0}
    let a=input as usize;let b=output as usize;
    if a%std::mem::align_of::<Tile>()!=0||b%std::mem::align_of::<Sector>()!=0{return 0}
    let Some(a_end)=a.checked_add(len*std::mem::size_of::<Tile>()) else{return 0};
    let Some(b_end)=b.checked_add(out_len*std::mem::size_of::<Sector>()) else{return 0};
    if a<b_end&&b<a_end{return 0}
    let _guard=match SURVEY_GATE.try_lock(){Ok(g)=>g,Err(_)=>return 0};
    std::panic::catch_unwind(||{
        let tiles=unsafe{std::slice::from_raw_parts(input,len)};
        match survey(tiles,size,workers){
            Some(result)=>{unsafe{std::ptr::copy_nonoverlapping(result.as_ptr(),output,out_len)};1},
            None=>0
        }
    }).unwrap_or(0)
}
#[cfg(test)]mod tests{
use super::*;
#[test]fn market_bounds(){for seed in [0,1,42,u32::MAX]{let a=ag_industry_market(seed);assert_eq!(a,ag_industry_market(seed));assert!(a.weather<=2);assert!((6500..=12700).contains(&a.cents));assert!((120..270).contains(&a.demand));}}
#[test]fn survey_parallel(){for size in [10,20,50,100]{let input:Vec<_>=(0..size*size).map(|i|Tile{reserve:(i%71) as u32,initial:100,restored:10}).collect();let a=survey(&input,size,1).unwrap();for w in 2..=4{assert_eq!(a,survey(&input,size,w).unwrap());}assert_eq!(a.iter().map(|x|x.reserve+x.extracted).sum::<u64>(),(size*size*100) as u64);}}
#[test]fn invalid(){let mut v=vec![Tile::default();100];v[2].reserve=1;assert!(survey(&v,10,4).is_none());assert!(survey(&[],100,4).is_none());}
}

#[cfg(test)] mod stress{
 use super::*;
 #[test]fn concurrent_survey_and_market_are_deterministic(){
  let input:Vec<_>=(0..10000).map(|i|Tile{reserve:(i%71) as u32,initial:100,restored:10}).collect();
  let reference=survey(&input,100,1).unwrap();
  std::thread::scope(|scope|{for i in 0..4{let a=&input;let expected=&reference;scope.spawn(move||{for seed in 0..32{assert_eq!(survey(a,100,i+1).unwrap(),*expected);let m=ag_industry_market(seed);assert_eq!(m,ag_industry_market(seed));}});}});
 }
 #[test]fn ffi_rejects_bad_lengths_and_null_without_dereferencing(){
  let input=vec![Tile::default();100];let mut out=Sector::default();
  unsafe{assert_eq!(ag_industry_survey(input.as_ptr(),99,10,1,&mut out,1),0);assert_eq!(ag_industry_survey(std::ptr::null(),100,10,1,&mut out,1),0);}
 }
}

#[cfg(test)]mod boundary_tests{
 use super::*;
 #[test]fn wide_accumulators_hold_u32_max(){
  let input=vec![Tile{reserve:u32::MAX,initial:u32::MAX,restored:0};10000];
  let out=survey(&input,100,4).unwrap();
  assert_eq!(out.len(),100);
  assert_eq!(out[0].reserve,u64::from(u32::MAX)*100);
  assert_eq!(out.iter().map(|x|x.reserve).sum::<u64>(),u64::from(u32::MAX)*10000);
 }
 #[test]fn ffi_rejected_worker_count_leaves_output_untouched(){
  let input=vec![Tile::default();100];let mut out=Sector{reserve:99,extracted:98,restored:97};
  for workers in [0,5,usize::MAX]{unsafe{assert_eq!(ag_industry_survey(input.as_ptr(),100,10,workers,&mut out,1),0)};assert_eq!(out.reserve,99);assert_eq!(out.extracted,98);assert_eq!(out.restored,97);}
 }
 #[test]fn malformed_tiles_fuzz(){
  let mut seed=42u32;let mut next=||{seed=seed.wrapping_mul(1664525).wrapping_add(1013904223);seed};
  for _ in 0..1000{
   let mut input=vec![Tile::default();100];let i=(next()%100) as usize;
   let t=Tile{reserve:next(),initial:next(),restored:next()};input[i]=t;
   let valid=t.reserve<=t.initial&&t.restored<=t.initial-t.reserve;
   let result=survey(&input,10,1);assert_eq!(result.is_some(),valid);
   if let Some(out)=result{assert_eq!(out[0].reserve,u64::from(t.reserve));assert_eq!(out[0].extracted,u64::from(t.initial-t.reserve));}
  }
 }
}

#[cfg(test)]mod memory_tests{
 use super::*;
 #[test]fn ffi_gate_is_nonblocking_and_preserves_output(){
  let input=vec![Tile::default();100];let mut out=Sector{reserve:12,extracted:13,restored:14};
  let guard=SURVEY_GATE.lock().unwrap();
  unsafe{assert_eq!(ag_industry_survey(input.as_ptr(),100,10,1,&mut out,1),0);}
  assert_eq!(out,Sector{reserve:12,extracted:13,restored:14});drop(guard);
 }
}
