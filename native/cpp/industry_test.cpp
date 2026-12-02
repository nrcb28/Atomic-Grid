#include "../../app/src/main/cpp/industry_core.hpp"
#include <cassert>
#include <iostream>
#include <vector>
#include <cstring>
struct AgAssetCounts{std::uint32_t ok,counts[5];};
extern "C" AgAssetCounts ag_ecs_assets(std::uint32_t,const std::uint32_t*,std::size_t);
int main(){
    const std::uint32_t sample[]={0,0,1,1,2,2,3,3,4,4};
    auto assets=ag_ecs_assets(10,sample,10);assert(assets.ok==1);
    for(auto count:assets.counts)assert(count==1);
    const std::uint32_t invalid[]={1,0,1,1};
    assert(ag_ecs_assets(10,invalid,4).ok==0);
    std::uint32_t seed=0;
    for(int i=0;i<100000;i++){
        auto a=ag::industry_market(seed),b=ag_industry_market(seed);
        assert(a.rng==b.rng&&a.weather==b.weather&&a.cents==b.cents&&a.demand==b.demand&&a.material==b.material);
        seed=a.rng;
    }
    for(std::size_t size:{10,20,50,100}){
        std::vector<AgTile> input(size*size);
        for(std::size_t i=0;i<input.size();i++)input[i]={static_cast<std::uint32_t>(i%71),100,10};
        std::vector<AgSector> a(size*size/100),b(a.size());
        assert(ag_industry_survey(input.data(),input.size(),size,1,a.data(),a.size()));
        for(std::size_t w=2;w<=4;w++){
            assert(ag_industry_survey(input.data(),input.size(),size,w,b.data(),b.size()));
            assert(std::memcmp(a.data(),b.data(),a.size()*sizeof(AgSector))==0);
        }
        std::uint64_t total=0;for(auto v:a)total+=v.reserve+v.extracted;
        assert(total==size*size*100);
        input[0].restored=101;assert(!ag_industry_survey(input.data(),input.size(),size,4,a.data(),a.size()));
    }
    std::cout<<"100000 market parity cases and parallel surveys passed\n";
}
