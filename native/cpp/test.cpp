#include "math_core.hpp"
#include <cassert>
#include <limits>
#include <iostream>
int main(){std::array<double,2> f;std::array<double,3> m;assert(ag::fluid(.02,2,1000,f)&&std::abs(f[0]-.04)<1e-12&&f[1]==40);assert(!ag::fluid(-1,2,1,f));assert(!ag::fluid(std::numeric_limits<double>::infinity(),1,1,f));assert(ag::material(100,.01,1,2e11,m)&&m[0]==10000&&std::abs(m[2]-5e-8)<1e-15);assert(!ag::material(1,0,1,1,m));std::cout<<"C++: 5 comprobaciones superadas\n";}
