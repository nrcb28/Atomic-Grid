import com.atomicgrid.game.SectorScene;
public class SectorSceneTest {
 public static void main(String[] args){
  SectorScene s=new SectorScene("347".repeat(100));
  for(int i=0;i<100;i++)if(s.terrain(i)!=3||s.height(i)!=4||s.palette(i)!=7)throw new AssertionError();
  for(String raw:new String[]{null,"","000".repeat(99),"400".repeat(100),"050".repeat(100),"008".repeat(100)}){
   try{new SectorScene(raw);throw new AssertionError("Invalid accepted");}catch(IllegalArgumentException expected){}
  }
  for(int id=1;id<=51;id++){String raw=("02"+String.format(java.util.Locale.ROOT,"%02d",id)).repeat(100);SectorScene d=new SectorScene(raw);if(!d.detailed()||d.model(0)!=id||!d.encoded().equals(raw))throw new AssertionError();}
  for(String cell:new String[]{"0051","0252","0200","02x1","4251"})try{new SectorScene(cell.repeat(100));throw new AssertionError("Invalid detailed model accepted");}catch(IllegalArgumentException expected){}
  System.out.println("SectorScene: legacy and 51 detailed model IDs validated");
 }
}
