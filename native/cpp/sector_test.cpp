#include "../../app/src/main/cpp/sector_core.hpp"
#include <cassert>
#include <iostream>
#include <string>
#include <limits>
#include <algorithm>
#include <set>
using namespace ag::sector;
int main(){
    std::string blank(300,'0');auto empty=mesh(blank);assert(empty.size()==3600);
    std::string full;for(int i=0;i<100;i++)full+="347";auto filled=mesh(full);assert(filled.size()==7200);
    for(const auto& v:filled){assert(std::isfinite(v.x)&&std::isfinite(v.y)&&std::isfinite(v.z));assert(v.r>=0&&v.r<=1&&v.g>=0&&v.g<=1&&v.b>=0&&v.b<=1);}
    for(auto raw:{std::string(""),std::string(300,'9')}){bool rejected=false;try{mesh(raw);}catch(const std::invalid_argument&){rejected=true;}assert(rejected);}
    auto flat=mesh2d(full);assert(flat.size()==2400);
    assert(mesh2d(blank).size()==600);
    for(const auto& v:flat){assert(std::isfinite(v.x)&&std::isfinite(v.y)&&v.z==0.f);}
    for(float aspect:{.5f,1.f,2.f})for(float distance:{7.f,15.f,30.f}){auto projection=camera2d(distance,aspect);for(float v:projection)assert(std::isfinite(v));}
    bool rejected=false;try{mesh2d(std::string(300,'9'));}catch(const std::invalid_argument&){rejected=true;}assert(rejected);
    assert(model_count==51);
    std::set<std::string> signatures;
    for(int id=1;id<=51;++id){
        std::string scene="0200";scene[2]=static_cast<char>('0'+id/10);scene[3]=static_cast<char>('0'+id%10);
        std::string raw;for(int i=0;i<100;++i)raw+=i==44?scene:"0000";
        auto model=mesh2dDetailed(raw);assert(model.size()>600&&model.size()<=max_vertices2d);
        for(const auto& v:model){assert(std::isfinite(v.x)&&std::isfinite(v.y)&&v.z==0.f);assert(v.r>=0&&v.r<=1&&v.g>=0&&v.g<=1&&v.b>=0&&v.b<=1);}
        signatures.emplace(reinterpret_cast<const char*>(model.data()),model.size()*sizeof(Vertex));
        std::string filled;for(int i=0;i<100;++i)filled+=scene;
        assert(mesh2dDetailed(filled).size()<=max_vertices2d);
    }
    assert(signatures.size()==51);
    for(const std::string badCell:{"0051","0252","0200","02x1","4251"}){
        std::string raw;for(int i=0;i<100;++i)raw+=badCell;
        bool rejected=false;try{mesh2dDetailed(raw);}catch(const std::invalid_argument&){rejected=true;}assert(rejected);
    }
    const Mat identity={1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1};
    const Mat a={1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16};
    assert(multiply(a,identity)==a);
    for(int i=0;i<1000;i++){
        const auto view=orbit(i*.01f,7.f+i%24),proj=perspective(.5f+i*.001f);
        const auto expected=scalar_mul(proj,view),actual=multiply(proj,view);
        for(int k=0;k<16;k++)assert(std::abs(expected[k]-actual[k])<=1e-5f*std::max(1.f,std::abs(expected[k])));
        // The camera is aimed at the sector origin, which projects centrally.
        assert(std::abs(actual[12])<1e-5f&&std::abs(actual[13])<1e-5f&&actual[15]>0);
    }
    bool bad=false;try{camera(0,15,0);}catch(const std::invalid_argument&){bad=true;}assert(bad);
    std::cout<<"Sector mesh bounds and 1000 camera matrix parity cases passed\n";
}
