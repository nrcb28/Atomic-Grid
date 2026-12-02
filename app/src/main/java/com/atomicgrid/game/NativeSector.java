package com.atomicgrid.game;
/** Android lifecycle adapter; graphics and geometry are implemented in the NDK. */
final class NativeSector {
    static final boolean AVAILABLE;
    static {boolean ok=false;try{System.loadLibrary("atomicgrid_math");ok=true;}catch(LinkageError ignored){}AVAILABLE=ok;}
    private NativeSector(){}
    static native int[] initialize(String raw,boolean flat);
    static native boolean draw(int[] state,float angle,float distance,float aspect,boolean flat);
    static native String backend();
}
