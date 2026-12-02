#pragma once
#include <cstdint>
#include <cstddef>
struct AgMarket{std::uint32_t rng,weather,cents,demand,material;};
struct AgTile{std::uint32_t reserve,initial,restored;};
struct AgSector{std::uint64_t reserve,extracted,restored;};
static_assert(sizeof(AgMarket)==20 && sizeof(AgTile)==12 && sizeof(AgSector)==24);
namespace ag {
inline AgMarket industry_market(std::uint32_t rng){
    constexpr std::uint64_t D=std::uint64_t{1}<<32;
    auto draw=[&](){rng=rng*1664525u+1013904223u;return std::uint64_t(rng);};
    const auto r=draw();const std::uint32_t weather=r*100<12*D?0:r*100<30*D?1:2;
    const auto cents=6500u+(weather==0?1200u:0u)+static_cast<std::uint32_t>((draw()*5000+D/2)/D);
    const auto demand=120u+static_cast<std::uint32_t>(draw()*150/D);
    const auto material=205u+static_cast<std::uint32_t>(draw()*65/D);
    return {rng,weather,cents,demand,material};
}}
extern "C" {
AgMarket ag_industry_market(std::uint32_t);
std::int32_t ag_industry_survey(const AgTile*,std::size_t,std::size_t,std::size_t,AgSector*,std::size_t);
}
