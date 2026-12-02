package com.atomicgrid.game;

/** Fixed-size, bounded scene protocol: terrain 0..3, height 0..4, palette 0..7. */
public final class SectorScene {
    public static final int TILES=100;
    private final int[] terrain,height,palette;
    public SectorScene(String raw){
        if(raw==null||raw.length()!=TILES*3)throw new IllegalArgumentException("Invalid sector");
        terrain=new int[TILES];height=new int[TILES];palette=new int[TILES];
        for(int i=0;i<TILES;i++){
            int t=raw.charAt(i*3)-'0',h=raw.charAt(i*3+1)-'0',p=raw.charAt(i*3+2)-'0';
            if(t<0||t>3||h<0||h>4||p<0||p>7)throw new IllegalArgumentException("Invalid tile");
            terrain[i]=t;height[i]=h;palette[i]=p;
        }
    }
    public String encoded(){StringBuilder s=new StringBuilder(TILES*3);for(int i=0;i<TILES;i++)s.append(terrain[i]).append(height[i]).append(palette[i]);return s.toString();}
    public int terrain(int i){return terrain[i];}
    public int height(int i){return height[i];}
    public int palette(int i){return palette[i];}
}
