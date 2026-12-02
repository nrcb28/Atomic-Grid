#include "../../app/src/main/cpp/sector_core.hpp"
#include <cstdint>
#include <cstdlib>
#include <string_view>
extern "C" int LLVMFuzzerTestOneInput(const std::uint8_t* data,std::size_t size){
    if(size>400)return 0;
    try{
        auto result=ag::sector::mesh(std::string_view(reinterpret_cast<const char*>(data),size));
        if(result.size()<3600||result.size()>7200||result.size()%36!=0)std::abort();
        for(const auto& v:result)if(!std::isfinite(v.x)||!std::isfinite(v.y)||!std::isfinite(v.z)||!std::isfinite(v.r)||!std::isfinite(v.g)||!std::isfinite(v.b))std::abort();
    }catch(const std::invalid_argument&){}
    try{
        auto detailed=ag::sector::mesh2dDetailed(std::string_view(reinterpret_cast<const char*>(data),size));
        if(detailed.size()<600||detailed.size()>ag::sector::max_vertices2d||detailed.size()%3)std::abort();
        for(const auto& v:detailed)if(!std::isfinite(v.x)||!std::isfinite(v.y)||!std::isfinite(v.r)||!std::isfinite(v.g)||!std::isfinite(v.b))std::abort();
    }catch(const std::invalid_argument&){}
    return 0;
}
