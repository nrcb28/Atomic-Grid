package com.atomicgrid.game;
/** Bounded scene protocol: legacy 300 chars; detailed 400 chars (2D only). */
public final class SectorScene {
    public static final int TILES=100,MODEL_COUNT=51;
    private final int[] terrain,height,palette,model;
    private final String raw;
    public SectorScene(String raw){
        if(raw==null||(raw.length()!=TILES*3&&raw.length()!=TILES*4))throw new IllegalArgumentException("Invalid sector");
        this.raw=raw;boolean detailed=raw.length()==TILES*4;int step=detailed?4:3;
        terrain=new int[TILES];height=new int[TILES];palette=new int[TILES];model=new int[TILES];
        for(int i=0;i<TILES;i++){
            int t=raw.charAt(i*step)-'0',h=raw.charAt(i*step+1)-'0',p=raw.charAt(i*step+2)-'0';
            if(t<0||t>3||h<0||h>4||p<0||p>(detailed?9:7))throw new IllegalArgumentException("Invalid tile");
            if(detailed){int units=raw.charAt(i*step+3)-'0';if(units<0||units>9)throw new IllegalArgumentException("Invalid model digit");int id=p*10+units;if(id>MODEL_COUNT||(id==0)!=(h==0))throw new IllegalArgumentException("Invalid model");model[i]=id;palette[i]=id%8;}else palette[i]=p;
            terrain[i]=t;height[i]=h;
        }
    }
    public String encoded(){return raw;}
    public boolean detailed(){return raw.length()==TILES*4;}
    public int terrain(int i){return terrain[i];}
    public int height(int i){return height[i];}
    public int palette(int i){return palette[i];}
    public int model(int i){return model[i];}
}
