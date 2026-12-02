#include "../../app/src/main/cpp/rust_abi.hpp"
#include "math_core.hpp"
#include <cassert>
#include <limits>
#include <iostream>
static bool near(double a,double b){return std::abs(a-b)<=1e-10*std::max(1.0,std::abs(a));}
int main(){
    std::array<double,2> flow;
    std::array<double,3> mat;
    for(int i=1;i<=1000;++i){
        double a=i/1000., v=i/10., d=i+100.;
        assert(ag::fluid(a,v,d,flow));
        auto r=ag_rust_fluid(a,v,d);
        assert(r.ok==1&&near(r.x,flow[0])&&near(r.y,flow[1]));
        assert(ag::material(i*100.,a,2.,2e11,mat));
        r=ag_rust_material(i*100.,a,2.,2e11);
        assert(r.ok==1&&near(r.x,mat[0])&&near(r.y,mat[1])&&near(r.z,mat[2]));
    }
    assert(!ag_rust_fluid(-1.,1.,1.).ok);
    assert(!ag_rust_fluid(std::numeric_limits<double>::quiet_NaN(),1.,1.).ok);
    assert(!ag_rust_material(1.,0.,1.,1.).ok);
    std::cout<<"Rust/C++ ABI parity: 2000 valid cases and 3 invalid cases\n";
}
