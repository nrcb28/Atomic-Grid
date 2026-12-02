#pragma once
#include <cstdint>
extern "C" {
struct AgResult { std::int32_t ok; double x,y,z; };
AgResult ag_rust_fluid(double a,double v,double d);
AgResult ag_rust_material(double f,double a,double l,double e);
}
