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
// Detailed 2D wire protocol: 100 cells, [terrain,height,type tens,type units].
// 00 is empty; 01..51 are append-only model IDs. Legacy 300-char scenes stay supported.
inline constexpr std::size_t max_vertices2d=tiles*240;
enum class Style{pit,utility,office,shed,freight,solar,wind,campus,tower,park,port,runway};
struct Model2D{Style style;int width,height;RGB color;};
inline constexpr Model2D model2d[]={
    {Style::pit,3,1,{0.7373f,0.5765f,0.3529f}}, // mine
    {Style::utility,3,2,{0.6353f,0.7882f,0.6353f}}, // plant
    {Style::office,2,3,{0.8314f,0.7216f,1.0000f}}, // cert
    {Style::shed,4,2,{0.6314f,0.7137f,0.9804f}}, // factory
    {Style::freight,4,1,{0.7804f,0.6902f,0.6118f}}, // depot
    {Style::utility,4,3,{0.4275f,0.8824f,0.7882f}}, // reactor
    {Style::utility,2,1,{1.0000f,0.7922f,0.5216f}}, // waste
    {Style::office,3,2,{0.7098f,0.6745f,1.0000f}}, // lab
    {Style::solar,2,1,{0.9333f,0.7843f,0.4588f}}, // solar
    {Style::wind,1,1,{0.5765f,0.7843f,0.9098f}}, // wind
    {Style::utility,2,2,{0.6078f,0.8863f,0.6627f}}, // battery
    {Style::shed,3,1,{0.7294f,0.8275f,0.6039f}}, // recycle
    {Style::campus,3,3,{0.6588f,0.6275f,0.9294f}}, // campus
    {Style::tower,1,2,{0.5569f,0.7882f,0.9137f}}, // weather
    {Style::office,3,4,{0.5647f,0.7216f,0.8118f}}, // office
    {Style::park,2,2,{0.5451f,0.8235f,0.6078f}}, // park
    {Style::freight,4,3,{0.7843f,0.6824f,0.5137f}}, // terminal
    {Style::campus,2,2,{0.9020f,0.7176f,0.7176f}}, // clinic
    {Style::campus,2,3,{0.8627f,0.7725f,0.6353f}}, // housing
    {Style::office,4,2,{0.6275f,0.7176f,0.8627f}}, // computing
    {Style::utility,3,1,{0.5373f,0.7804f,0.8118f}}, // waterworks
    {Style::shed,2,2,{0.7373f,0.6784f,0.5686f}}, // workshop
    {Style::port,4,2,{0.5608f,0.7255f,0.8078f}}, // port
    {Style::runway,4,3,{0.6980f,0.7608f,0.8157f}}, // airport
    {Style::shed,4,3,{0.8353f,0.7255f,0.5765f}}, // mall
    {Style::office,3,3,{0.6706f,0.7059f,0.8980f}}, // robotics
    {Style::campus,3,2,{0.6510f,0.7333f,0.6314f}}, // academy
    {Style::tower,2,3,{0.5412f,0.6824f,0.7882f}}, // telecom
    {Style::pit,4,2,{0.7373f,0.6314f,0.5137f}}, // quarry
    {Style::shed,4,4,{0.5686f,0.6471f,0.7216f}}, // assembly
    {Style::utility,4,2,{0.6980f,0.5451f,0.4627f}}, // foundry
    {Style::utility,3,3,{0.6431f,0.7255f,0.6824f}}, // materials
    {Style::solar,4,2,{0.8314f,0.6941f,0.4157f}}, // solarField
    {Style::wind,3,2,{0.6510f,0.7725f,0.8627f}}, // windField
    {Style::utility,3,1,{0.6392f,0.7098f,0.6745f}}, // substation
    {Style::tower,3,3,{0.5176f,0.7333f,0.7804f}}, // energyControl
    {Style::freight,4,2,{0.7529f,0.6706f,0.5569f}}, // warehouse
    {Style::freight,4,4,{0.6549f,0.6471f,0.7490f}}, // railYard
    {Style::freight,3,2,{0.8235f,0.6941f,0.5216f}}, // truckHub
    {Style::office,3,1,{0.5804f,0.7059f,0.7882f}}, // customs
    {Style::runway,2,1,{0.7098f,0.7333f,0.7569f}}, // heliport
    {Style::campus,4,4,{0.6549f,0.6902f,0.8745f}}, // innovation
    {Style::office,4,3,{0.5765f,0.7176f,0.6980f}}, // electronics
    {Style::tower,4,4,{0.6431f,0.7255f,0.8118f}}, // headquarters
    {Style::office,2,2,{0.7490f,0.6902f,0.7765f}}, // library
    {Style::campus,4,5,{0.8431f,0.7765f,0.7608f}}, // hospital
    {Style::campus,3,5,{0.8314f,0.7451f,0.6275f}}, // apartments
    {Style::shed,3,2,{0.8157f,0.6745f,0.5137f}}, // marketHall
    {Style::office,4,2,{0.7098f,0.7373f,0.7569f}}, // civic
    {Style::park,4,3,{0.6196f,0.7412f,0.6078f}}, // sports
    {Style::campus,4,5,{0.6196f,0.6863f,0.7490f}}, // city
};
inline constexpr std::size_t model_count=sizeof(model2d)/sizeof(model2d[0]);
inline std::vector<Vertex> mesh2dDetailed(std::string_view raw){
    if(raw.size()!=tiles*4)throw std::invalid_argument("Invalid detailed sector size");
    for(std::size_t i=0;i<tiles;i++){
        auto p=i*4;
        if(raw[p]<'0'||raw[p]>'3'||raw[p+1]<'0'||raw[p+1]>'4'||raw[p+2]<'0'||raw[p+2]>'9'||raw[p+3]<'0'||raw[p+3]>'9')throw std::invalid_argument("Invalid detailed cell");
        int id=(raw[p+2]-'0')*10+raw[p+3]-'0';
        if(id>static_cast<int>(model_count)||(id==0)!=(raw[p+1]=='0'))throw std::invalid_argument("Invalid detailed model");
    }
    std::vector<Vertex> out;out.reserve(max_vertices2d);
    using Point=std::array<float,2>;
    const RGB glass{.58f,.78f,.84f},metal{.67f,.72f,.73f},asphalt{.28f,.33f,.36f},green{.29f,.55f,.34f},warm{.85f,.71f,.43f};
    auto quad=[&](Point a,Point b,Point c,Point d,const RGB& rgb,float light=1.f){
       const Point points[]={a,b,c,a,c,d};
       for(auto p:points)out.push_back({p[0],p[1],0.f,rgb[0]*light,rgb[1]*light,rgb[2]*light});
    };
    auto diamond=[&](float x,float y,float w,float d,const RGB& c){
        quad({x-w,y},{x,y+d},{x+w,y},{x,y-d},c);
    };
    auto prism=[&](float x,float y,float w,float d,float h,const RGB& c){
        quad({x-w,y},{x,y-d},{x,y-d+h},{x-w,y+h},c,.64f);
        quad({x,y-d},{x+w,y},{x+w,y+h},{x,y-d+h},c,.82f);
        diamond(x,y+h,w,d,c);
    };
    auto windows=[&](float x,float y,float w,float d,float h,int cols,int floors){
        for(int side:{-1,1})for(int f=0;f<floors;f++)for(int col=0;col<cols;col++){
            float u=.10f+col*.80f/cols,v=.14f+f*.76f/floors,du=.48f/cols,dv=.43f/floors;
            auto p=[&](float a,float b){return Point{x+side*w*a,y-d+d*a+h*b};};
            quad(p(u,v),p(u+du,v),p(u+du,v+dv),p(u,v+dv),glass,side<0?.82f:1.f);
        }
    };
    for(int pass=0;pass<2;pass++)for(int row=0;row<19;row++)for(int x=0;x<10;x++){
        int y=row-x;if(y<0||y>=10)continue;int i=(y*10+x)*4;
        float a=(x-y)*.5f,b=(9-x-y)*.25f;
        int t=raw[i]-'0',level=raw[i+1]-'0',id=(raw[i+2]-'0')*10+raw[i+3]-'0';
        if(pass==0){diamond(a,b,.49f,.245f,terrain[t]);continue;}
        if(!id)continue;
        const auto& spec=model2d[id-1];
        float w=.15f+spec.width*.037f,d=w*.48f,h=.10f+spec.height*.082f+level*.045f;
        const auto& c=spec.color;
        diamond(a+.05f,b-.035f,.34f,.15f,asphalt);
        switch(spec.style){
        case Style::pit:
            diamond(a,b,.31f,.15f,c);diamond(a,b,.24f,.105f,asphalt);diamond(a,b,.15f,.065f,terrain[1]);prism(a+.19f,b-.06f,.08f,.04f,.08f,warm);break;
        case Style::solar:
            for(int j=0;j<spec.width;j++){float x0=a-.23f+j*.14f;prism(x0,b-.035f,.063f,.034f,.08f,metal);diamond(x0,b+.055f,.085f,.042f,glass);}break;
        case Style::wind:
            for(int j=0;j<spec.width;j++){float x0=a+(j-(spec.width-1)*.5f)*.19f,top=b+h+j*.035f;prism(x0,b,.026f,.013f,top-b,metal);quad({x0-.12f,top},{x0+.12f,top+.018f},{x0+.12f,top+.035f},{x0-.12f,top+.016f},glass);quad({x0,top-.08f},{x0+.016f,top-.08f},{x0+.016f,top+.12f},{x0,top+.12f},metal);}break;
        case Style::park:
            diamond(a,b,.28f,.13f,green);for(int j=0;j<spec.width;j++){float x0=a-.22f+j*.13f;prism(x0,b-.02f,.025f,.012f,.065f,warm);diamond(x0,b+.10f,.065f,.045f,green);}prism(a,b-.085f,.12f,.06f,.045f,c);break;
        case Style::runway:
            diamond(a,b,.32f,.15f,asphalt);quad({a-.25f,b},{a+.23f,b-.02f},{a+.23f,b},{a-.25f,b+.02f},metal);prism(a-.17f,b+.035f,.12f,.06f,h*.65f,c);prism(a+.20f,b+.04f,.045f,.025f,h,metal);break;
        case Style::port:
        case Style::freight:
            prism(a-.08f,b+.035f,w*.72f,d*.72f,h*.75f,c);prism(a+.19f,b-.06f,.09f,.045f,.09f,warm);
            prism(a+.09f,b+.045f,.025f,.015f,h+.10f,metal);prism(a+.19f,b+.045f+h,.12f,.035f,.03f,warm);
            if(spec.style==Style::port){diamond(a-.03f,b-.15f,.20f,.065f,terrain[2]);}
            break;
        case Style::utility:
            prism(a-.06f,b,w*.85f,d,h,c);prism(a+.21f,b+.025f,.065f,.035f,h*.82f,metal);prism(a+.12f,b-.09f,.065f,.035f,.09f,warm);break;
        case Style::shed:
            prism(a,b,w,d,h*.73f,c);windows(a,b,w,d,h*.73f,2,1);
            prism(a-.08f,b+h*.73f,.12f,.055f,.045f,metal);prism(a+.20f,b-.07f,.065f,.035f,.065f,warm);break;
        case Style::campus:
            prism(a-.12f,b+.035f,w*.58f,d*.6f,h*.8f,c);windows(a-.12f,b+.035f,w*.58f,d*.6f,h*.8f,2,2);
            prism(a+.13f,b-.025f,w*.53f,d*.6f,h,c);windows(a+.13f,b-.025f,w*.53f,d*.6f,h,2,3);break;
        case Style::tower:
            prism(a,b,w*.75f,d*.75f,h+.11f,c);windows(a,b,w*.75f,d*.75f,h+.11f,2,3);prism(a,b+h+.12f,.035f,.018f,.12f,metal);break;
        case Style::office:
            prism(a,b,w,d,h,c);windows(a,b,w,d,h,3,2);prism(a-.07f,b+h,.07f,.035f,.035f,metal);break;
        }
        // Each model has a distinct exterior identity badge, not a process diagram.
        float badge=.024f+static_cast<float>(id%7)*.006f;
        prism(a-.23f,b-.055f,badge,.015f,.025f,c);
    }
    if(out.size()>max_vertices2d)throw std::length_error("Detailed mesh budget");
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
