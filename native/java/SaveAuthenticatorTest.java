import com.atomicgrid.game.SaveAuthenticator;
import com.atomicgrid.game.SaveCodec;
import javax.crypto.spec.SecretKeySpec;
import java.security.GeneralSecurityException;
import java.io.IOException;
import java.util.Arrays;
public class SaveAuthenticatorTest {
 static void check(boolean b){if(!b)throw new AssertionError();}
 interface Op{void run()throws Exception;}
 static void reject(Op op)throws Exception{try{op.run();throw new AssertionError("Expected rejection");}catch(GeneralSecurityException|IOException expected){}}
 public static void main(String[] args)throws Exception{
    byte[] k=new byte[32];Arrays.fill(k,(byte)7);
    var key=new SecretKeySpec(k,"HmacSHA256");k[0]=8;var other=new SecretKeySpec(k,"HmacSHA256");
    String raw="{\"test\":\"partida española 🌍\"}";
    byte[] body=SaveCodec.encode(raw),sealed=SaveAuthenticator.seal(key,"checkpoint-0",body);
    check(raw.equals(SaveCodec.decode(SaveAuthenticator.open(key,"checkpoint-0",sealed))));
    check(Arrays.equals(sealed,SaveAuthenticator.seal(key,"checkpoint-0",body)));
    reject(()->SaveAuthenticator.open(key,"checkpoint-1",sealed));
    reject(()->SaveAuthenticator.open(other,"checkpoint-0",sealed));
    reject(()->SaveAuthenticator.open(key,"checkpoint-0",Arrays.copyOf(sealed,sealed.length-1)));
    reject(()->SaveAuthenticator.open(key,"checkpoint-0",new byte[35]));
    reject(()->SaveAuthenticator.open(key,"checkpoint-0",new byte[SaveAuthenticator.LIMIT+1]));
    reject(()->SaveAuthenticator.seal(key,"invalid",body));
    for(int i=0;i<sealed.length;i++){byte[] changed=sealed.clone();changed[i]^=1;reject(()->SaveAuthenticator.open(key,"checkpoint-0",changed));}
    byte[] max=new byte[SaveCodec.LIMIT];byte[] record=SaveAuthenticator.seal(key,"autosave",max);
    check(record.length==SaveAuthenticator.LIMIT);
    check(Arrays.equals(max,SaveAuthenticator.open(key,"autosave",record)));
    reject(()->SaveAuthenticator.seal(key,"autosave",new byte[SaveCodec.LIMIT+1]));
    System.out.println("HMAC checkpoint roundtrip, context, wrong-key, mutation and length tests passed");
 }
}
