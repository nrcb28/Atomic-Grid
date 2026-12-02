#include <jni.h>
#include "math_core.hpp"
extern "C" JNIEXPORT jdoubleArray JNICALL Java_com_atomicgrid_game_MainActivity_nativeFluid(JNIEnv* env,jclass,jdouble a,jdouble v,jdouble d){std::array<double,2> r;if(!ag::fluid(a,v,d,r))return nullptr;auto out=env->NewDoubleArray(r.size());if(out)env->SetDoubleArrayRegion(out,0,r.size(),r.data());return out;}
extern "C" JNIEXPORT jdoubleArray JNICALL Java_com_atomicgrid_game_MainActivity_nativeMaterial(JNIEnv* env,jclass,jdouble f,jdouble a,jdouble l,jdouble e){std::array<double,3> r;if(!ag::material(f,a,l,e,r))return nullptr;auto out=env->NewDoubleArray(r.size());if(out)env->SetDoubleArrayRegion(out,0,r.size(),r.data());return out;}
