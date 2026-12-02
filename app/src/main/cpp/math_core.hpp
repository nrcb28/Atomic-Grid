#pragma once
#include <cmath>
#include <array>
namespace ag {
inline bool fluid(double a,double v,double d,std::array<double,2>& o){for(double n:{a,v,d})if(!std::isfinite(n)||n<0||n>1e9)return false;o={a*v,a*v*d};return true;}
inline bool material(double f,double a,double l,double e,std::array<double,3>& o){for(double n:{f,a,l,e})if(!std::isfinite(n)||n<0||n>1e15)return false;if(a<1e-12||e<1e-12)return false;double s=f/a,t=s/e;o={s,t,t*l};return true;}
}
