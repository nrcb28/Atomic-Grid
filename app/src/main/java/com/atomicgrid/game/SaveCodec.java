package com.atomicgrid.game;

import java.io.ByteArrayInputStream;
import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.nio.charset.StandardCharsets;
import java.nio.charset.CodingErrorAction;
import java.nio.ByteBuffer;
import java.util.zip.GZIPInputStream;
import java.util.zip.GZIPOutputStream;

/** Private checkpoint compression, backwards compatible with UTF-8 JSON. */
public final class SaveCodec {
    public static final int LIMIT = 8 * 1024 * 1024;
    private SaveCodec() {}
    public static String decodeUtf8(byte[] bytes) throws IOException {
        if(bytes==null||bytes.length>LIMIT)throw new IOException("Save too large");
        return StandardCharsets.UTF_8.newDecoder().onMalformedInput(CodingErrorAction.REPORT).onUnmappableCharacter(CodingErrorAction.REPORT).decode(ByteBuffer.wrap(bytes)).toString();
    }
    public static byte[] readBounded(InputStream in) throws IOException {return readBounded(in,LIMIT);}
    public static byte[] readBounded(InputStream in,int max) throws IOException {
        if(in==null||max<0||max>LIMIT+36)throw new IOException("Invalid stream or limit");
        ByteArrayOutputStream out=new ByteArrayOutputStream();byte[] buffer=new byte[8192];int n;
        while((n=in.read(buffer))!=-1){if(n<=0||n>buffer.length||n>max-out.size())throw new IOException("Invalid or oversized stream");out.write(buffer,0,n);}
        return out.toByteArray();
    }
    public static byte[] encodeUtf8(String raw) throws IOException {
        if(raw == null || raw.length() > LIMIT) throw new IOException("Save too large");
        ByteBuffer buffer=StandardCharsets.UTF_8.newEncoder().onMalformedInput(CodingErrorAction.REPORT).onUnmappableCharacter(CodingErrorAction.REPORT).encode(java.nio.CharBuffer.wrap(raw));
        byte[] source=new byte[buffer.remaining()];buffer.get(source);
        if(source.length > LIMIT) throw new IOException("Save too large");
        return source;
    }
    public static byte[] encode(String raw) throws IOException {
        byte[] source=encodeUtf8(raw);
        ByteArrayOutputStream out = new ByteArrayOutputStream();
        try(GZIPOutputStream gzip = new GZIPOutputStream(out)) { gzip.write(source); }
        byte[] compressed = out.toByteArray();
        return compressed.length < source.length ? compressed : source;
    }
    public static String decode(byte[] bytes) throws IOException {
        if(bytes == null || bytes.length > LIMIT) throw new IOException("Save too large");
        if(bytes.length < 2 || (bytes[0]&255)!=31 || (bytes[1]&255)!=139)
            return decodeUtf8(bytes);
        try(GZIPInputStream in = new GZIPInputStream(new ByteArrayInputStream(bytes))) {
            return decodeUtf8(readBounded(in));
        }
    }
}
