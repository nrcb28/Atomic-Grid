import com.atomicgrid.game.SaveCodec;
import java.io.*;
import java.nio.charset.StandardCharsets;
import java.util.Arrays;
import java.util.zip.GZIPOutputStream;
public class SaveCodecTest {
    static void check(boolean b){if(!b)throw new AssertionError();}
    static void fails(byte[] b)throws Exception{try{SaveCodec.decode(b);throw new AssertionError("Expected invalid input");}catch(IOException expected){}}
    public static void main(String[] args)throws Exception{
        String raw="{\"texto\":\"partida española 🌍\"}";
        check(raw.equals(SaveCodec.decode(raw.getBytes(StandardCharsets.UTF_8))));
        check(raw.equals(SaveCodec.decode(SaveCodec.encode(raw))));
        String large="{\"world\":\""+"parcelas,edificios;".repeat(80000)+"\"}";
        byte[] c=SaveCodec.encode(large);check(c.length<large.length()/10);check(large.equals(SaveCodec.decode(c)));
        fails(Arrays.copyOf(c,c.length-5));
        ByteArrayOutputStream bomb=new ByteArrayOutputStream();try(GZIPOutputStream g=new GZIPOutputStream(bomb)){g.write(new byte[SaveCodec.LIMIT+1]);}fails(bomb.toByteArray());
        try{SaveCodec.encode("x".repeat(SaveCodec.LIMIT+1));throw new AssertionError();}catch(IOException expected){}
        fails(new byte[SaveCodec.LIMIT+1]);
        fails(new byte[]{(byte)0xc3,0x28});
        ByteArrayOutputStream invalid=new ByteArrayOutputStream();try(GZIPOutputStream g=new GZIPOutputStream(invalid)){g.write(new byte[]{(byte)0xc3,0x28});}fails(invalid.toByteArray());
        try{SaveCodec.encode("\uD800");throw new AssertionError();}catch(IOException expected){}
        check(Arrays.equals(SaveCodec.readBounded(new ByteArrayInputStream(new byte[SaveCodec.LIMIT])),new byte[SaveCodec.LIMIT]));
        try{SaveCodec.readBounded(new ByteArrayInputStream(new byte[SaveCodec.LIMIT+1]));throw new AssertionError();}catch(IOException expected){}
        InputStream stalled=new InputStream(){public int read(){return 0;}public int read(byte[] b,int off,int len){return 0;}};
        try{SaveCodec.readBounded(stalled);throw new AssertionError();}catch(IOException expected){}
        check(raw.equals(SaveCodec.decodeUtf8(SaveCodec.encodeUtf8(raw))));
        System.out.println("SaveCodec: 15 comprobaciones superadas; muestra repetitiva "+large.length()+" caracteres -> "+c.length+" bytes (no es un benchmark de partida real).");
    }
}
