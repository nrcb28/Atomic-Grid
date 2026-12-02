package com.atomicgrid.game;

import java.io.IOException;
import java.security.GeneralSecurityException;
import java.security.MessageDigest;
import java.nio.charset.StandardCharsets;
import java.util.Arrays;
import javax.crypto.Mac;
import javax.crypto.SecretKey;

/** Authenticates compressed private saves, not portable exports. No encryption. */
public final class SaveAuthenticator {
    private static final byte[] MAGIC={'A','G','H','1'};
    public static final int HEADER=36, LIMIT=SaveCodec.LIMIT+HEADER;
    private SaveAuthenticator(){}
    private static byte[] tag(SecretKey key,String context,byte[] bytes,int offset,int length)throws GeneralSecurityException {
        if(key==null||context==null||!context.matches("autosave|checkpoint-[01]"))throw new GeneralSecurityException("Invalid checkpoint context");
        Mac mac=Mac.getInstance("HmacSHA256");
        mac.init(key);mac.update(MAGIC);mac.update(context.getBytes(StandardCharsets.US_ASCII));mac.update((byte)0);mac.update(bytes,offset,length);
        return mac.doFinal();
    }
    public static byte[] seal(SecretKey key,String context,byte[] body)throws GeneralSecurityException,IOException{
        if(body==null||body.length>SaveCodec.LIMIT)throw new IOException("Invalid checkpoint size");
        byte[] result=new byte[HEADER+body.length];System.arraycopy(MAGIC,0,result,0,MAGIC.length);
        System.arraycopy(body,0,result,HEADER,body.length);
        byte[] mac=tag(key,context,result,HEADER,body.length);
        System.arraycopy(mac,0,result,4,32);return result;
    }
    public static byte[] open(SecretKey key,String context,byte[] record)throws GeneralSecurityException,IOException{
        if(record==null||record.length<HEADER||record.length>LIMIT)throw new IOException("Invalid authenticated checkpoint size");
        for(int i=0;i<4;i++)if(record[i]!=MAGIC[i])throw new IOException("Invalid authenticated checkpoint header");
        byte[] expected=tag(key,context,record,HEADER,record.length-HEADER);
        if(!MessageDigest.isEqual(expected,Arrays.copyOfRange(record,4,HEADER)))throw new GeneralSecurityException("Checkpoint authentication failed");
        return Arrays.copyOfRange(record,HEADER,record.length);
    }
}
