//! Independent generic physics reference; no specialized nuclear models.
pub fn fluid(a:f64,v:f64,d:f64)->Option<[f64;2]>{if [a,v,d].iter().any(|&x|!x.is_finite()||!(0.0..=1e9).contains(&x)){return None}Some([a*v,a*v*d])}
pub fn material(f:f64,a:f64,l:f64,e:f64)->Option<[f64;3]>{if [f,a,l,e].iter().any(|&x|!x.is_finite()||!(0.0..=1e15).contains(&x))||a<1e-12||e<1e-12{return None}let s=f/a;let t=s/e;Some([s,t,t*l])}
#[cfg(test)] mod tests{use super::*;#[test] fn flow(){let r=fluid(0.02,2.,1000.).unwrap();assert!((r[0]-0.04).abs()<1e-12);assert_eq!(r[1],40.);assert!(fluid(-1.,1.,1.).is_none());}#[test] fn elasticity(){let r=material(100.,0.01,1.,2e11).unwrap();assert_eq!(r[0],10000.);assert!((r[2]-5e-8).abs()<1e-15);assert!(material(1.,0.,1.,1.).is_none());}}
