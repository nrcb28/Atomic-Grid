//! Independent generic physics reference; no specialized nuclear models.
pub fn fluid(a:f64,v:f64,d:f64)->Option<[f64;2]>{if [a,v,d].iter().any(|&x|!x.is_finite()||!(0.0..=1e9).contains(&x)){return None}Some([a*v,a*v*d])}
pub fn material(f:f64,a:f64,l:f64,e:f64)->Option<[f64;3]>{if [f,a,l,e].iter().any(|&x|!x.is_finite()||!(0.0..=1e15).contains(&x))||a<1e-12||e<1e-12{return None}let s=f/a;let t=s/e;Some([s,t,t*l])}
#[cfg(test)] mod tests{use super::*;#[test] fn flow(){let r=fluid(0.02,2.,1000.).unwrap();assert!((r[0]-0.04).abs()<1e-12);assert_eq!(r[1],40.);assert!(fluid(-1.,1.,1.).is_none());}#[test] fn elasticity(){let r=material(100.,0.01,1.,2e11).unwrap();assert_eq!(r[0],10000.);assert!((r[2]-5e-8).abs()<1e-15);assert!(material(1.,0.,1.,1.).is_none());}}

 
/// Stable C ABI. Values are returned by value: no pointers, allocation or ownership
/// cross the language boundary. These are generic educational calculations only.
#[repr(C)]
pub struct AgResult { pub ok: i32, pub x: f64, pub y: f64, pub z: f64 }
impl AgResult {
    fn invalid() -> Self { Self { ok: 0, x: 0., y: 0., z: 0. } }
}
#[no_mangle]
pub extern "C" fn ag_rust_fluid(a: f64, v: f64, d: f64) -> AgResult {
    match fluid(a,v,d) {
        Some([x,y]) => AgResult { ok: 1, x, y, z: 0. },
        None => AgResult::invalid()
    }
}
#[no_mangle]
pub extern "C" fn ag_rust_material(f: f64, a: f64, l: f64, e: f64) -> AgResult {
    match material(f,a,l,e) {
        Some([x,y,z]) => AgResult { ok: 1, x, y, z },
        None => AgResult::invalid()
    }
}
#[cfg(test)]
mod abi_tests {
    use super::*;
    #[test] fn valid_flow() { let r=ag_rust_fluid(0.02,2.,1000.); assert_eq!(r.ok,1); assert_eq!(r.y,40.); }
    #[test] fn valid_material() { let r=ag_rust_material(100.,0.01,1.,2e11); assert_eq!(r.ok,1); assert!((r.z-5e-8).abs()<1e-15); }
    #[test] fn invalid_inputs() {
        for x in [f64::NAN,f64::INFINITY,-1.,1e10] { assert_eq!(ag_rust_fluid(x,1.,1.).ok,0); }
        assert_eq!(ag_rust_material(1.,0.,1.,1.).ok,0);
        assert_eq!(ag_rust_material(1.,1.,1.,0.).ok,0);
    }
}

pub mod industry;

pub mod ecs;
