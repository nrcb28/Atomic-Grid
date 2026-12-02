#include <jni.h>
#include "math_core.hpp"
#ifdef AG_RUST_MATH
#include "rust_abi.hpp"
#endif
template<std::size_t N>
static jdoubleArray output(JNIEnv* env,const std::array<double,N>& r){
    auto out=env->NewDoubleArray(static_cast<jsize>(N));
    if(out)env->SetDoubleArrayRegion(out,0,static_cast<jsize>(N),r.data());
    return out;
}
extern "C" JNIEXPORT jboolean JNICALL Java_com_atomicgrid_game_MainActivity_nativeUsesRust(JNIEnv*,jclass){
#ifdef AG_RUST_MATH
    return JNI_TRUE;
#else
    return JNI_FALSE;
#endif
}
extern "C" JNIEXPORT jdoubleArray JNICALL Java_com_atomicgrid_game_MainActivity_nativeFluid(JNIEnv* env,jclass,jdouble a,jdouble v,jdouble d){
#ifdef AG_RUST_MATH
    auto r=ag_rust_fluid(a,v,d);
    if(!r.ok)return nullptr;
    return output(env,std::array<double,2>{r.x,r.y});
#else
    std::array<double,2> r;
    if(!ag::fluid(a,v,d,r))return nullptr;
    return output(env,r);
#endif
}
extern "C" JNIEXPORT jdoubleArray JNICALL Java_com_atomicgrid_game_MainActivity_nativeMaterial(JNIEnv* env,jclass,jdouble f,jdouble a,jdouble l,jdouble e){
#ifdef AG_RUST_MATH
    auto r=ag_rust_material(f,a,l,e);
    if(!r.ok)return nullptr;
    return output(env,std::array<double,3>{r.x,r.y,r.z});
#else
    std::array<double,3> r;
    if(!ag::material(f,a,l,e,r))return nullptr;
    return output(env,r);
#endif
}
