import com.atomicgrid.game.SectorScene;
public class SectorSceneTest {
 public static void main(String[] args){
  SectorScene s=new SectorScene("347".repeat(100));
  for(int i=0;i<100;i++)if(s.terrain(i)!=3||s.height(i)!=4||s.palette(i)!=7)throw new AssertionError();
  for(String raw:new String[]{null,"","000".repeat(99),"400".repeat(100),"050".repeat(100),"008".repeat(100)}){
   try{new SectorScene(raw);throw new AssertionError("Invalid accepted");}catch(IllegalArgumentException expected){}
  }
  System.out.println("SectorScene: 100 valid tiles and 6 invalid inputs");
 }
}
