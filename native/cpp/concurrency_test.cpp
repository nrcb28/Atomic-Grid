#include "../../app/src/main/cpp/sector_core.hpp"
#include "../../app/src/main/cpp/math_core.hpp"
#include "../../app/src/main/cpp/industry_core.hpp"
#include <thread>
#include <vector>
#include <cassert>
#include <string>
#include <iostream>
int main(){
 const std::string scene(300,'0');
 std::vector<std::thread> threads;
 for(int worker=0;worker<4;++worker)threads.emplace_back([&,worker]{
    for(int i=0;i<200;++i){
      auto mesh=ag::sector::mesh(scene);assert(mesh.size()==3600);
      auto flat=ag::sector::mesh2dDetailed(std::string(400,'0'));assert(flat.size()==600);
      auto a=ag::sector::camera(worker+i*.01f,12.f,1.5f);
      for(float x:a)assert(std::isfinite(x));
      std::array<double,2> result{};assert(ag::fluid(.02,2.,1000.,result));assert(result[1]==40.);
      auto m=ag::industry_market(static_cast<std::uint32_t>(i));assert(m.weather<=2);
    }
 });
 for(auto& thread:threads)thread.join();
 std::cout<<"800 concurrent native core iterations passed\n";
}
