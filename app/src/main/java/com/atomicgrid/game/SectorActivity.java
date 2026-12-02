package com.atomicgrid.game;

import android.app.Activity;
import android.app.ActivityManager;
import android.os.Bundle;
import android.opengl.GLES20;
import android.opengl.GLSurfaceView;
import android.opengl.Matrix;
import android.view.Gravity;
import android.view.MotionEvent;
import android.view.ScaleGestureDetector;
import android.widget.Button;
import android.widget.FrameLayout;
import android.widget.TextView;
import java.nio.ByteBuffer;
import java.nio.ByteOrder;
import java.nio.FloatBuffer;
import javax.microedition.khronos.egl.EGLConfig;
import javax.microedition.khronos.opengles.GL10;

/** Read-only offline OpenGL ES 2 viewer, separate from the authoritative simulation. */
public final class SectorActivity extends Activity {
    private GLSurfaceView surface;
    @Override public void onCreate(Bundle state){
        super.onCreate(state);
        SectorScene scene;
        try{scene=new SectorScene(getIntent().getStringExtra("scene"));}catch(IllegalArgumentException ex){finish();return;}
        ActivityManager am=getSystemService(ActivityManager.class);
        if(am==null||am.getDeviceConfigurationInfo().reqGlEsVersion<0x20000){finish();return;}
        FrameLayout root=new FrameLayout(this);
        surface=new GLSurfaceView(this);surface.setEGLContextClientVersion(2);surface.setEGLConfigChooser(8,8,8,0,16,0);
        boolean flat=getIntent().getBooleanExtra("flat",false);
        if(scene.detailed()&&!flat){finish();return;}
        Renderer renderer=new Renderer(scene,flat,()->runOnUiThread(this::finish));surface.setRenderer(renderer);surface.setRenderMode(GLSurfaceView.RENDERMODE_WHEN_DIRTY);
        final ScaleGestureDetector scale=new ScaleGestureDetector(this,new ScaleGestureDetector.SimpleOnScaleGestureListener(){@Override public boolean onScale(ScaleGestureDetector d){float f=d.getScaleFactor();surface.queueEvent(()->renderer.zoom(f));surface.requestRender();return true;}});
        surface.setOnTouchListener(new android.view.View.OnTouchListener(){float lastX;@Override public boolean onTouch(android.view.View v,MotionEvent event){scale.onTouchEvent(event);switch(event.getActionMasked()){case MotionEvent.ACTION_DOWN:lastX=event.getX();return true;case MotionEvent.ACTION_MOVE:float x=event.getX(),dx=x-lastX;lastX=x;if(!flat&&!scale.isInProgress()&&event.getPointerCount()==1){surface.queueEvent(()->renderer.orbit(dx));surface.requestRender();}return true;case MotionEvent.ACTION_UP:v.performClick();return true;default:return true;}}});
        root.addView(surface,new FrameLayout.LayoutParams(-1,-1));Button close=new Button(this);close.setText("Volver al mapa");close.setOnClickListener(v->finish());FrameLayout.LayoutParams p=new FrameLayout.LayoutParams(-2,-2,Gravity.TOP|Gravity.END);root.addView(close,p);
        TextView hint=new TextView(this);hint.setText("OpenGL ES · desliza para girar · pellizca para acercar");renderer.status=label->runOnUiThread(()->hint.setText(label+(flat?" · pellizca para zoom":" · gira y pellizca")));hint.setTextColor(0xffffffff);hint.setBackgroundColor(0xaa102030);hint.setPadding(16,12,16,12);root.addView(hint,new FrameLayout.LayoutParams(-1,-2,Gravity.BOTTOM));setContentView(root);
    }
    @Override protected void onPause(){if(surface!=null)surface.onPause();super.onPause();}
    @Override protected void onResume(){super.onResume();if(surface!=null)surface.onResume();}
    static final class Renderer implements GLSurfaceView.Renderer {
        FloatBuffer vertices;int count;final Runnable failed;final SectorScene scene;final boolean flat;int[] nativeState;java.util.function.Consumer<String> status=label->{};int program,buffer,pos,col,mvp;float angle=.8f,distance=15f,aspect=1f;boolean ready=false;
        final float[] projection=new float[16],view=new float[16],matrix=new float[16];
        Renderer(SectorScene s,boolean flat,Runnable failed){this.failed=failed;this.scene=s;this.flat=flat;}
        void prepareLegacy(){if(vertices!=null)return;SectorScene s=scene;float[] data=new float[100*72*6];int cursor=0;float[][] terrain={{.23f,.40f,.32f},{.43f,.39f,.30f},{.15f,.36f,.56f},{.47f,.46f,.40f}},palette={{.88f,.76f,.41f},{.45f,.73f,.80f},{.57f,.83f,.64f},{.65f,.56f,.87f},{.90f,.52f,.36f},{.57f,.67f,.80f},{.90f,.89f,.72f},{.72f,.78f,.80f}};for(int i=0;i<100;i++){float x=i%10-5,z=i/10-5;cursor=box(data,cursor,x,-.16f,z,.97f,.16f,.97f,terrain[s.terrain(i)]);if(s.height(i)>0)cursor=box(data,cursor,x+.20f,0,z+.20f,.57f,s.height(i)*.45f,.57f,palette[s.palette(i)]);}count=cursor/6;vertices=ByteBuffer.allocateDirect(cursor*4).order(ByteOrder.nativeOrder()).asFloatBuffer();vertices.put(data,0,cursor).position(0);}
        static int box(float[] a,int i,float x,float y,float z,float w,float h,float d,float[] c){float[][] p={{x,y,z},{x+w,y,z},{x+w,y+h,z},{x,y+h,z},{x,y,z+d},{x+w,y,z+d},{x+w,y+h,z+d},{x,y+h,z+d}};int[][] faces={{0,1,2,3},{4,7,6,5},{0,3,7,4},{1,5,6,2},{3,2,6,7},{0,4,5,1}};float[] shade={.75f,.88f,.65f,.83f,1f,.52f};int[] indices={0,1,2,0,2,3};for(int f=0;f<6;f++)for(int k:indices){float[] v=p[faces[f][k]];for(float n:v)a[i++]=n;for(float n:c)a[i++]=n*shade[f];}return i;}
        void orbit(float dx){if(Float.isFinite(dx))angle=(angle+dx*.008f)%(float)(Math.PI*2);}
        void zoom(float f){if(Float.isFinite(f)&&f>0)distance=Math.max(7f,Math.min(30f,distance/f));}
        static int shader(int type,String src){int s=GLES20.glCreateShader(type);GLES20.glShaderSource(s,src);GLES20.glCompileShader(s);int[] ok=new int[1];GLES20.glGetShaderiv(s,GLES20.GL_COMPILE_STATUS,ok,0);if(ok[0]==0){GLES20.glDeleteShader(s);throw new IllegalStateException("Shader");}return s;}
        @Override public void onSurfaceCreated(GL10 unused,EGLConfig config){ready=false;nativeState=null;if(NativeSector.AVAILABLE){try{nativeState=NativeSector.initialize(scene.encoded(),flat);if(nativeState!=null){ready=true;status.accept(NativeSector.backend()+(flat?" · 2D isométrico":" · 3D"));return;}}catch(RuntimeException|LinkageError ignored){nativeState=null;}}if(flat){failed.run();return;}status.accept("OpenGL ES · compatibilidad Java");try{prepareLegacy();int vs=shader(GLES20.GL_VERTEX_SHADER,"attribute vec3 p;attribute vec3 c;uniform mat4 m;varying vec3 v;void main(){v=c;gl_Position=m*vec4(p,1.0);}"),fs=shader(GLES20.GL_FRAGMENT_SHADER,"precision mediump float;varying vec3 v;void main(){gl_FragColor=vec4(v,1.0);}");program=GLES20.glCreateProgram();GLES20.glAttachShader(program,vs);GLES20.glAttachShader(program,fs);GLES20.glLinkProgram(program);GLES20.glDeleteShader(vs);GLES20.glDeleteShader(fs);int[] ok=new int[1];GLES20.glGetProgramiv(program,GLES20.GL_LINK_STATUS,ok,0);if(ok[0]==0)throw new IllegalStateException("Link");pos=GLES20.glGetAttribLocation(program,"p");col=GLES20.glGetAttribLocation(program,"c");mvp=GLES20.glGetUniformLocation(program,"m");if(pos<0||col<0||mvp<0)throw new IllegalStateException("Attributes");GLES20.glGenBuffers(1,ok,0);buffer=ok[0];GLES20.glBindBuffer(GLES20.GL_ARRAY_BUFFER,buffer);vertices.position(0);GLES20.glBufferData(GLES20.GL_ARRAY_BUFFER,vertices.capacity()*4,vertices,GLES20.GL_STATIC_DRAW);GLES20.glEnable(GLES20.GL_DEPTH_TEST);GLES20.glClearColor(.055f,.10f,.14f,1);if(GLES20.glGetError()!=GLES20.GL_NO_ERROR)throw new IllegalStateException("GL");ready=true;}catch(RuntimeException ex){failed.run();}}
        @Override public void onSurfaceChanged(GL10 unused,int width,int height){aspect=(float)Math.max(width,1)/Math.max(height,1);GLES20.glViewport(0,0,width,height);}
        @Override public void onDrawFrame(GL10 unused){if(!ready)return;if(nativeState!=null){try{if(NativeSector.draw(nativeState,angle,distance,aspect,flat))return;}catch(RuntimeException|LinkageError ignored){}ready=false;failed.run();return;}GLES20.glClear(GLES20.GL_COLOR_BUFFER_BIT|GLES20.GL_DEPTH_BUFFER_BIT);Matrix.perspectiveM(projection,0,45,aspect,.1f,100);Matrix.setLookAtM(view,0,(float)Math.cos(angle)*distance,distance*.85f,(float)Math.sin(angle)*distance,0,0,0,0,1,0);Matrix.multiplyMM(matrix,0,projection,0,view,0);GLES20.glUseProgram(program);GLES20.glUniformMatrix4fv(mvp,1,false,matrix,0);GLES20.glBindBuffer(GLES20.GL_ARRAY_BUFFER,buffer);GLES20.glEnableVertexAttribArray(pos);GLES20.glEnableVertexAttribArray(col);GLES20.glVertexAttribPointer(pos,3,GLES20.GL_FLOAT,false,24,0);GLES20.glVertexAttribPointer(col,3,GLES20.GL_FLOAT,false,24,12);GLES20.glDrawArrays(GLES20.GL_TRIANGLES,0,count);}
    }
}
