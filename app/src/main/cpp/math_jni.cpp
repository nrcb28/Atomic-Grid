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

#include "industry_core.hpp"
#include <vector>
extern "C" JNIEXPORT jlongArray JNICALL Java_com_atomicgrid_game_MainActivity_nativeMarket(JNIEnv* env,jclass,jlong seed){
    if(seed<0||seed>4294967295LL)return nullptr;
#ifdef AG_RUST_MATH
    auto r=ag_industry_market(static_cast<std::uint32_t>(seed));
#else
    auto r=ag::industry_market(static_cast<std::uint32_t>(seed));
#endif
    const jlong values[]={r.rng,r.weather,r.cents,r.demand,r.material};
    auto out=env->NewLongArray(5);if(out)env->SetLongArrayRegion(out,0,5,values);return out;
}
extern "C" JNIEXPORT jlongArray JNICALL Java_com_atomicgrid_game_MainActivity_nativeSurvey(JNIEnv* env,jclass,jint size,jint workers,jintArray packed){
#ifndef AG_RUST_MATH
    (void)env;(void)size;(void)workers;(void)packed;return nullptr;
#else
    if((size!=10&&size!=20&&size!=50&&size!=100)||!packed||env->GetArrayLength(packed)!=size*size*3||workers<1||workers>4)return nullptr;
    try{
        std::vector<jint> raw(size*size*3);env->GetIntArrayRegion(packed,0,static_cast<jsize>(raw.size()),raw.data());if(env->ExceptionCheck())return nullptr;
        std::vector<AgTile> tiles;tiles.reserve(size*size);
        for(std::size_t i=0;i<raw.size();i+=3){
            if(raw[i]<0||raw[i+1]<0||raw[i+2]<0)return nullptr;
            tiles.push_back({static_cast<std::uint32_t>(raw[i]),static_cast<std::uint32_t>(raw[i+1]),static_cast<std::uint32_t>(raw[i+2])});
        }
        std::vector<AgSector> sectors(size*size/100);
        if(!ag_industry_survey(tiles.data(),tiles.size(),size,workers,sectors.data(),sectors.size()))return nullptr;
        std::vector<jlong> values;values.reserve(sectors.size()*3);
        for(const auto& r:sectors){values.push_back(r.reserve);values.push_back(r.extracted);values.push_back(r.restored);}
        auto out=env->NewLongArray(static_cast<jsize>(values.size()));if(out)env->SetLongArrayRegion(out,0,static_cast<jsize>(values.size()),values.data());return out;
    }catch(...){return nullptr;}
#endif
}

struct AgAssetCounts {std::uint32_t ok;std::uint32_t counts[5];};
static_assert(sizeof(AgAssetCounts)==24);
extern "C" AgAssetCounts ag_ecs_assets(std::uint32_t,const std::uint32_t*,std::size_t);
extern "C" JNIEXPORT jintArray JNICALL Java_com_atomicgrid_game_MainActivity_nativeAssets(JNIEnv* env,jclass,jint size,jintArray packed){
#ifndef AG_RUST_MATH
    (void)env;(void)size;(void)packed;return nullptr;
#else
    if(!packed||(size!=10&&size!=20&&size!=50&&size!=100))return nullptr;
    auto length=env->GetArrayLength(packed);if(length%2||length>2*size*size)return nullptr;
    try{
        std::vector<jint> raw(length);if(length)env->GetIntArrayRegion(packed,0,length,raw.data());if(env->ExceptionCheck())return nullptr;
        std::vector<std::uint32_t> input;input.reserve(length);
        for(auto n:raw){if(n<0)return nullptr;input.push_back(static_cast<std::uint32_t>(n));}
        auto result=ag_ecs_assets(static_cast<std::uint32_t>(size),input.data(),input.size());if(!result.ok)return nullptr;
        jint values[5]{};for(int i=0;i<5;i++)values[i]=static_cast<jint>(result.counts[i]);
        auto out=env->NewIntArray(5);if(out)env->SetIntArrayRegion(out,0,5,values);return out;
    }catch(...){return nullptr;}
#endif
}
