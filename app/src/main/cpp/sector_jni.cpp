#include <jni.h>
#include <GLES2/gl2.h>
#include "sector_core.hpp"
#include <cstddef>
#include <array>
namespace {
GLuint shader(GLenum type,const char* src){
    const GLuint id=glCreateShader(type);
    if(!id)return 0;
    glShaderSource(id,1,&src,nullptr);glCompileShader(id);
    GLint ok=0;glGetShaderiv(id,GL_COMPILE_STATUS,&ok);
    if(!ok){glDeleteShader(id);return 0;}return id;
}
GLuint program(){
    GLuint vs=shader(GL_VERTEX_SHADER,"attribute vec3 p;attribute vec3 c;uniform mat4 m;varying vec3 v;void main(){v=c;gl_Position=m*vec4(p,1.0);}");
    GLuint fs=shader(GL_FRAGMENT_SHADER,"precision mediump float;varying vec3 v;void main(){gl_FragColor=vec4(v,1.0);}");
    if(!vs||!fs){if(vs)glDeleteShader(vs);if(fs)glDeleteShader(fs);return 0;}
    GLuint p=glCreateProgram();if(p){glAttachShader(p,vs);glAttachShader(p,fs);glLinkProgram(p);}
    glDeleteShader(vs);glDeleteShader(fs);
    GLint ok=0;if(p)glGetProgramiv(p,GL_LINK_STATUS,&ok);
    if(!ok){if(p)glDeleteProgram(p);return 0;}return p;
}
}
extern "C" JNIEXPORT jintArray JNICALL Java_com_atomicgrid_game_NativeSector_initialize(JNIEnv* env,jclass,jstring raw,jboolean flat){
    if(!raw)return nullptr;
    const auto length=env->GetStringLength(raw);if(length!=300&&!(flat&&length==400))return nullptr;
    std::array<jchar,400> chars{};env->GetStringRegion(raw,0,length,chars.data());
    if(env->ExceptionCheck())return nullptr;
    std::array<char,400> ascii{};
    for(int i=0;i<length;i++){if(chars[i]<'0'||chars[i]>'9')return nullptr;ascii[i]=static_cast<char>(chars[i]);}
    GLuint p=0,b=0;
    try{
        const std::string_view scene(ascii.data(),static_cast<std::size_t>(length));
        const auto data=length==400?ag::sector::mesh2dDetailed(scene):flat?ag::sector::mesh2d(scene):ag::sector::mesh(scene);
        p=program();if(!p)return nullptr;
        const GLint pos=glGetAttribLocation(p,"p"),col=glGetAttribLocation(p,"c"),mvp=glGetUniformLocation(p,"m");
        if(pos<0||col<0||mvp<0)throw std::runtime_error("Shader attributes");
        glGenBuffers(1,&b);if(!b)throw std::runtime_error("Buffer allocation");
        glBindBuffer(GL_ARRAY_BUFFER,b);
        glBufferData(GL_ARRAY_BUFFER,static_cast<GLsizeiptr>(data.size()*sizeof(ag::sector::Vertex)),data.data(),GL_STATIC_DRAW);
        if(flat)glDisable(GL_DEPTH_TEST);else glEnable(GL_DEPTH_TEST);glClearColor(.055f,.10f,.14f,1.f);
        if(glGetError()!=GL_NO_ERROR)throw std::runtime_error("GL error");
        const jint values[]={static_cast<jint>(p),static_cast<jint>(b),pos,col,mvp,static_cast<jint>(data.size())};
        jintArray out=env->NewIntArray(6);
        if(!out)throw std::runtime_error("JNI allocation");
        env->SetIntArrayRegion(out,0,6,values);
        if(env->ExceptionCheck())throw std::runtime_error("JNI write");
        return out;
    }catch(...){if(b)glDeleteBuffers(1,&b);if(p)glDeleteProgram(p);return nullptr;}
}
extern "C" JNIEXPORT jboolean JNICALL Java_com_atomicgrid_game_NativeSector_draw(JNIEnv* env,jclass,jintArray state,jfloat angle,jfloat distance,jfloat aspect,jboolean flat){
    if(!state||env->GetArrayLength(state)!=6)return JNI_FALSE;
    jint a[6]{};env->GetIntArrayRegion(state,0,6,a);if(env->ExceptionCheck())return JNI_FALSE;
    if(a[2]<0||a[3]<0||a[4]<0||a[5]<=0||a[5]%3!=0||a[5]>static_cast<jint>(flat?ag::sector::max_vertices2d:ag::sector::max_vertices))return JNI_FALSE;
    try{
        const auto mat=flat?ag::sector::camera2d(distance,aspect):ag::sector::camera(angle,distance,aspect);
        if(!glIsProgram(static_cast<GLuint>(a[0]))||!glIsBuffer(static_cast<GLuint>(a[1])))return JNI_FALSE;
        glBindBuffer(GL_ARRAY_BUFFER,static_cast<GLuint>(a[1]));
        GLint bytes=0;glGetBufferParameteriv(GL_ARRAY_BUFFER,GL_BUFFER_SIZE,&bytes);
        if(bytes<0||static_cast<std::size_t>(bytes)<static_cast<std::size_t>(a[5])*sizeof(ag::sector::Vertex))return JNI_FALSE;
        glClear(GL_COLOR_BUFFER_BIT|GL_DEPTH_BUFFER_BIT);
        glUseProgram(static_cast<GLuint>(a[0]));
        glUniformMatrix4fv(a[4],1,GL_FALSE,mat.data());
        glBindBuffer(GL_ARRAY_BUFFER,static_cast<GLuint>(a[1]));
        glEnableVertexAttribArray(a[2]);glEnableVertexAttribArray(a[3]);
        glVertexAttribPointer(a[2],3,GL_FLOAT,GL_FALSE,sizeof(ag::sector::Vertex),nullptr);
        glVertexAttribPointer(a[3],3,GL_FLOAT,GL_FALSE,sizeof(ag::sector::Vertex),reinterpret_cast<const void*>(offsetof(ag::sector::Vertex,r)));
        glDrawArrays(GL_TRIANGLES,0,a[5]);
        return glGetError()==GL_NO_ERROR?JNI_TRUE:JNI_FALSE;
    }catch(...){return JNI_FALSE;}
}
extern "C" JNIEXPORT jstring JNICALL Java_com_atomicgrid_game_NativeSector_backend(JNIEnv* env,jclass){
#ifdef AG_ARM64_ASM
    return env->NewStringUTF("C++ / ARM64 NEON ASM");
#else
    return env->NewStringUTF("C++");
#endif
}
