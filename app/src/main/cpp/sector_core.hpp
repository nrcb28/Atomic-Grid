#pragma once
#include <array>
#include <vector>
#include <string_view>
#include <cmath>
#include <cstddef>
#include <stdexcept>
namespace ag::sector {
using Mat=std::array<float,16>;
struct Vertex{float x,y,z,r,g,b;};
static_assert(sizeof(Vertex)==6*sizeof(float));
using RGB=std::array<float,3>;
inline constexpr std::size_t tiles=100, max_vertices=tiles*72;
inline constexpr RGB terrain[]={{.23f,.40f,.32f},{.43f,.39f,.30f},{.15f,.36f,.56f},{.47f,.46f,.40f}};
inline constexpr RGB palette[]={{.88f,.76f,.41f},{.45f,.73f,.80f},{.57f,.83f,.64f},{.65f,.56f,.87f},{.90f,.52f,.36f},{.57f,.67f,.80f},{.90f,.89f,.72f},{.72f,.78f,.80f}};
inline void box(std::vector<Vertex>& out,float x,float y,float z,float w,float h,float d,const RGB& c){
    const float p[8][3]={{x,y,z},{x+w,y,z},{x+w,y+h,z},{x,y+h,z},{x,y,z+d},{x+w,y,z+d},{x+w,y+h,z+d},{x,y+h,z+d}};
    constexpr int faces[6][4]={{0,1,2,3},{4,7,6,5},{0,3,7,4},{1,5,6,2},{3,2,6,7},{0,4,5,1}};
    constexpr float shade[]={.75f,.88f,.65f,.83f,1.f,.52f};
    constexpr int indices[]={0,1,2,0,2,3};
    for(int f=0;f<6;f++)for(int k:indices){
        const auto& v=p[faces[f][k]];
        out.push_back({v[0],v[1],v[2],c[0]*shade[f],c[1]*shade[f],c[2]*shade[f]});
    }
}
inline std::vector<Vertex> mesh(std::string_view raw){
    if(raw.size()!=tiles*3)throw std::invalid_argument("Invalid sector size");
    for(std::size_t i=0;i<tiles;i++){
        if(raw[i*3]<'0'||raw[i*3]>'3'||raw[i*3+1]<'0'||raw[i*3+1]>'4'||raw[i*3+2]<'0'||raw[i*3+2]>'7')throw std::invalid_argument("Invalid sector cell");
    }
    std::vector<Vertex> out;out.reserve(max_vertices);
    for(std::size_t i=0;i<tiles;i++){
        const int t=raw[i*3]-'0',h=raw[i*3+1]-'0',p=raw[i*3+2]-'0';
        const float x=static_cast<int>(i%10)-5,z=static_cast<int>(i/10)-5;
        box(out,x,-.16f,z,.97f,.16f,.97f,terrain[t]);
        if(h)box(out,x+.20f,0,z+.20f,.57f,h*.45f,.57f,palette[p]);
    }
    return out;
}
inline std::vector<Vertex> mesh2d(std::string_view raw){
    // Reuse the protocol validator, then construct painter-ordered flat triangles.
    if(raw.size()!=tiles*3)throw std::invalid_argument("Invalid sector size");
    for(std::size_t i=0;i<tiles;i++)if(raw[i*3]<'0'||raw[i*3]>'3'||raw[i*3+1]<'0'||raw[i*3+1]>'4'||raw[i*3+2]<'0'||raw[i*3+2]>'7')throw std::invalid_argument("Invalid sector cell");
    std::vector<Vertex> out;out.reserve(tiles*24);
    using Point=std::array<float,2>;
    auto quad=[&](Point a,Point b,Point c,Point d,const RGB& rgb,float light){
       const Point points[]={a,b,c,a,c,d};
       for(auto p:points)out.push_back({p[0],p[1],0.f,rgb[0]*light,rgb[1]*light,rgb[2]*light});
    };
    for(int pass=0;pass<2;pass++)for(int row=0;row<19;row++)for(int x=0;x<10;x++){
       int y=row-x;if(y<0||y>=10)continue;int i=(y*10+x)*3;
       float a=(x-y)*.5f,b=(9-x-y)*.25f;
       const auto t=raw[i]-'0',h=raw[i+1]-'0',p=raw[i+2]-'0';
       if(pass==0)quad({a-.49f,b},{a,b+.245f},{a+.49f,b},{a,b-.245f},terrain[t],1.f);
       else if(h){
          float z=h*.19f;
          quad({a-.24f,b+.05f},{a,b-.08f},{a,b-.08f+z},{a-.24f,b+.05f+z},palette[p],.64f);
          quad({a,b-.08f},{a+.24f,b+.05f},{a+.24f,b+.05f+z},{a,b-.08f+z},palette[p],.83f);
          quad({a-.24f,b+.05f+z},{a,b+.18f+z},{a+.24f,b+.05f+z},{a,b-.08f+z},palette[p],1.f);
       }
    }
    return out;
}
inline Mat camera2d(float distance,float aspect){
    if(!std::isfinite(distance)||distance<7.f||distance>30.f||!std::isfinite(aspect)||aspect<1.f/16384.f||aspect>16384.f)throw std::invalid_argument("Invalid 2D view");
    float halfW=5.5f*distance/15.f,halfH=3.6f*distance/15.f;
    if(halfW/halfH<aspect)halfW=halfH*aspect;else halfH=halfW/aspect;
    return {1/halfW,0,0,0,0,1/halfH,0,0,0,0,1,0,0,-.25f/halfH,0,1};
}
inline Mat scalar_mul(const Mat& a,const Mat& b){
    Mat c{};
    for(int j=0;j<4;j++)for(int i=0;i<4;i++)for(int k=0;k<4;k++)c[j*4+i]+=a[k*4+i]*b[j*4+k];
    return c;
}
#ifdef AG_ARM64_ASM
extern "C" void ag_mat4_mul_arm64(float* dst,const float* lhs,const float* rhs);
#endif
inline Mat multiply(const Mat& a,const Mat& b){
#ifdef AG_ARM64_ASM
    Mat c{};ag_mat4_mul_arm64(c.data(),a.data(),b.data());return c;
#else
    return scalar_mul(a,b);
#endif
}
inline Mat perspective(float aspect){
    if(!std::isfinite(aspect)||aspect<1.f/16384.f||aspect>16384.f)throw std::invalid_argument("Invalid aspect");
    const float f=1.f/std::tan(3.14159265358979323846f/8.f),n=.1f,z=100.f;
    return {f/aspect,0,0,0,0,f,0,0,0,0,(z+n)/(n-z),-1,0,0,2*z*n/(n-z),0};
}
inline Mat orbit(float angle,float distance){
    if(!std::isfinite(angle)||!std::isfinite(distance)||distance<7.f||distance>30.f)throw std::invalid_argument("Invalid camera");
    const float c=std::cos(angle),s=std::sin(angle),h=.85f,q=1.f/std::sqrt(1+h*h);
    // Right, up, backward, and translation; OpenGL column-major.
    return {s,-h*c*q,c*q,0,0,q,h*q,0,-c,-h*s*q,s*q,0,0,0,-distance/q,1};
}
inline Mat camera(float angle,float distance,float aspect){return multiply(perspective(aspect),orbit(angle,distance));}
}
