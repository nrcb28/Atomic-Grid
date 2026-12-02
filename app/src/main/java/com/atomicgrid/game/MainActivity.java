package com.atomicgrid.game;

import android.app.Activity;
import android.app.ActivityManager;
import android.os.PowerManager;
import android.os.BatteryManager;
import android.app.AlertDialog;
import android.content.Intent;
import android.os.Bundle;
import android.graphics.Color;
import android.util.AtomicFile;
import android.view.HapticFeedbackConstants;
import android.view.View;
import android.webkit.JavascriptInterface;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import java.io.ByteArrayInputStream;
import java.util.Collections;
import java.util.Set;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import java.util.concurrent.RejectedExecutionException;
import android.net.Uri;
import android.webkit.WebSettings;
import org.json.JSONObject;
import java.io.File;
import java.io.FileOutputStream;
import java.io.InputStream;
import java.io.OutputStream;
import java.nio.charset.StandardCharsets;

/** Offline host. Only bundled game code may access the narrow native bridge. */
public final class MainActivity extends Activity {
    private static final boolean NATIVE_MATH;
    static { boolean ok=false; try {System.loadLibrary("atomicgrid_math");ok=true;}catch(UnsatisfiedLinkError ignored){} NATIVE_MATH=ok; }
    private static native boolean nativeUsesRust();
    private static native long[] nativeMarket(long rng);
    private static native int[] nativeAssets(int size,int[] packed);
    private static native long[] nativeSurvey(int size,int workers,int[] packed);
    private static native double[] nativeFluid(double a,double v,double d);
    private static native double[] nativeMaterial(double f,double a,double l,double e);
    private static final int EXPORT=41, IMPORT=42, LIMIT=SaveCodec.LIMIT;
    private static final String ENTRY="file:///android_asset/index.html";
    private static final Set<String> ASSETS=Collections.unmodifiableSet(new java.util.HashSet<>(java.util.Arrays.asList(
        ENTRY,"file:///android_asset/engine.js","file:///android_asset/performance.js","file:///android_asset/forecast.js","file:///android_asset/forecast-runner.js","file:///android_asset/models2d.js","file:///android_asset/hd-content.js")));
    private static final java.util.regex.Pattern HD_SPRITE=java.util.regex.Pattern.compile("file:///android_asset/hd/sprites/(mine|plant|cert|factory|depot|reactor|waste|lab|solar|wind|battery|recycle|campus|weather|office|park|terminal|clinic|housing|computing|waterworks|workshop|port|airport|mall|robotics|academy|telecom|quarry|assembly|foundry|materials|solarField|windField|substation|energyControl|warehouse|railYard|truckHub|customs|heliport|innovation|electronics|headquarters|library|hospital|apartments|marketHall|civic|sports|city)-l[123]-(active|construction|paused|repair|critical)-(day|night)\\.png");
    private WebView game;
    private AtomicFile autosave;
    private AtomicFile[] checkpoints;
    private String pendingExport;
    private boolean fullscreen;
    private boolean hdAvailable;
    private final ExecutorService documentIo=Executors.newSingleThreadExecutor();
    private boolean documentBusy=false;
    private volatile boolean destroyed=false;
    @Override public void onCreate(Bundle state) {
        super.onCreate(state);
        try(java.io.InputStream in=getAssets().open("hd/manifest.json")){hdAvailable=in.read()>=0;}catch(java.io.IOException ex){hdAvailable=false;}
        autosave=new AtomicFile(new File(getFilesDir(),"autosave.json"));
        checkpoints=new AtomicFile[]{new AtomicFile(new File(getFilesDir(),"checkpoint-0.json")),new AtomicFile(new File(getFilesDir(),"checkpoint-1.json"))};
        if(state!=null){pendingExport=state.getString("pendingExport");fullscreen=state.getBoolean("fullscreen");}
        WebView.setWebContentsDebuggingEnabled(false);
        game=new WebView(this); game.setBackgroundColor(Color.rgb(11,20,29));
        WebSettings settings=game.getSettings();
        settings.setJavaScriptEnabled(true);settings.setDomStorageEnabled(true);
        settings.setAllowFileAccess(false);settings.setAllowContentAccess(false);
        settings.setAllowFileAccessFromFileURLs(false);settings.setAllowUniversalAccessFromFileURLs(false);
        settings.setBlockNetworkLoads(true);settings.setSupportMultipleWindows(false);
        settings.setMixedContentMode(WebSettings.MIXED_CONTENT_NEVER_ALLOW);
        settings.setJavaScriptCanOpenWindowsAutomatically(false);
        game.setWebViewClient(new WebViewClient(){
            @Override public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest request){return true;}
            @Override public WebResourceResponse shouldInterceptRequest(WebView view, WebResourceRequest request){
                String url=request.getUrl().toString();
                if(ASSETS.contains(url)||url.startsWith("blob:"))return null;
                if(HD_SPRITE.matcher(url).matches()){
                    try{return new WebResourceResponse("image/png",null,getAssets().open(url.substring("file:///android_asset/".length())));}catch(java.io.IOException ignored){}
                }
                return new WebResourceResponse("text/plain","UTF-8",403,"Forbidden",Collections.emptyMap(),new ByteArrayInputStream(new byte[0]));
            }
        });
        game.setWebChromeClient(new WebChromeClient());
        game.addJavascriptInterface(new GridBridge(),"AndroidGrid");
        setContentView(game);applyFullscreen();game.loadUrl(ENTRY);
    }
    private void js(String script){if(!destroyed&&game!=null)game.evaluateJavascript(script,null);}
    private void message(String text){js("if(window.nativeMessage)window.nativeMessage("+JSONObject.quote(text)+")");}
    private boolean validSize(String raw){return raw!=null&&raw.length()<=LIMIT&&raw.getBytes(StandardCharsets.UTF_8).length<=LIMIT;}
    private static AtomicFile authenticatedFile(AtomicFile legacy){
        return new AtomicFile(new File(legacy.getBaseFile().getPath()+".auth"));
    }
    private static boolean present(AtomicFile file){
        File f=file.getBaseFile();
        return f.exists()||new File(f.getPath()+".bak").exists()||new File(f.getPath()+".new").exists();
    }
    private String saveContext(AtomicFile file){
        String name=file.getBaseFile().getName();
        if("autosave.json".equals(name))return "autosave";
        if("checkpoint-0.json".equals(name))return "checkpoint-0";
        if("checkpoint-1.json".equals(name))return "checkpoint-1";
        throw new IllegalArgumentException("Invalid checkpoint slot");
    }
    private boolean hasAuthenticatedFiles(){
        return present(authenticatedFile(autosave))||present(authenticatedFile(checkpoints[0]))||present(authenticatedFile(checkpoints[1]));
    }
    private synchronized boolean save(AtomicFile file,String raw){
        if(!validSize(raw))return false;
        AtomicFile target=authenticatedFile(file);FileOutputStream out=null;
        try{
            byte[] body=SaveCodec.encode(raw);
            byte[] record=SaveAuthenticator.seal(CheckpointKey.get(!hasAuthenticatedFiles()),saveContext(file),body);
            out=target.startWrite();out.write(record);target.finishWrite(out);out=null;
            // Confirm the replacement can be read and authenticated before removing its legacy copy.
            if(!raw.equals(read(file)))return false;
            file.delete();return true;
        }catch(Exception ex){if(out!=null)target.failWrite(out);return false;}
    }
    private synchronized String read(AtomicFile file){
        AtomicFile target=authenticatedFile(file);
        if(present(target)){
            try(InputStream in=target.openRead()){
                byte[] record=SaveCodec.readBounded(in,SaveAuthenticator.LIMIT);
                return SaveCodec.decode(SaveAuthenticator.open(CheckpointKey.get(false),saveContext(file),record));
            }catch(Exception ex){return null;}
        }
        if(hasAuthenticatedFiles())return null; // No unsigned fallback after migration.
        try(InputStream in=file.openRead()){return SaveCodec.decode(SaveCodec.readBounded(in));}catch(Exception ex){return null;}
    }
    private static String readLimited(InputStream in)throws Exception{
        return SaveCodec.decodeUtf8(SaveCodec.readBounded(in));
    }
    private void applyFullscreen(){getWindow().getDecorView().setSystemUiVisibility(fullscreen?(View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY|View.SYSTEM_UI_FLAG_FULLSCREEN|View.SYSTEM_UI_FLAG_HIDE_NAVIGATION):0);}
    private String diagnostics(){
        JSONObject out=new JSONObject();
        try {
            ActivityManager am=getSystemService(ActivityManager.class);
            if(am!=null){ActivityManager.MemoryInfo info=new ActivityManager.MemoryInfo();am.getMemoryInfo(info);out.put("availableMiB",info.availMem/1048576L);out.put("totalMiB",info.totalMem/1048576L);out.put("lowMemory",info.lowMemory);out.put("memoryClassMiB",am.getMemoryClass());}
            out.put("cores",Runtime.getRuntime().availableProcessors());
            Runtime rt=Runtime.getRuntime();out.put("javaHeapMiB",(rt.totalMemory()-rt.freeMemory())/1048576.0);out.put("nativeHeapMiB",android.os.Debug.getNativeHeapAllocatedSize()/1048576.0);
            BatteryManager bm=getSystemService(BatteryManager.class);
            if(bm!=null){int v=bm.getIntProperty(BatteryManager.BATTERY_PROPERTY_CAPACITY);if(v>=0&&v<=100)out.put("battery",v);}
            PowerManager pm=getSystemService(PowerManager.class);
            if(pm!=null){String[] thermal={"Normal","Ligero","Moderado","Severo","Crítico","Emergencia","Apagado"};int t=pm.getCurrentThermalStatus();if(t>=0&&t<thermal.length)out.put("thermal",thermal[t]);}
            long bytes=0;for(AtomicFile f:checkpoints)bytes+=f.getBaseFile().length()+authenticatedFile(f).getBaseFile().length();out.put("checkpointKiB",bytes/1024.0);
            out.put("checkpointAuth",hasAuthenticatedFiles()?"HMAC-SHA-256 (archivos nativos)":"Migración pendiente");
        }catch(Exception ignored){}
        return out.toString();
    }
    public final class GridBridge {
        @JavascriptInterface public boolean hasHDContent(){return hdAvailable;}
        @JavascriptInterface public String deviceDiagnostics(){return diagnostics();}
        @JavascriptInterface public boolean openSector2D(String raw){return NATIVE_MATH&&openSectorMode(raw,true);}
        @JavascriptInterface public boolean openSector(String raw){return openSectorMode(raw,false);}
        private boolean openSectorMode(String raw,boolean flat){
            try { if(new SectorScene(raw).detailed()&&!flat)return false; } catch(IllegalArgumentException ex) { return false; }
            ActivityManager am=getSystemService(ActivityManager.class);
            if(am==null||am.getDeviceConfigurationInfo().reqGlEsVersion<0x20000)return false;
            runOnUiThread(()->{
                try { startActivity(new Intent(MainActivity.this,SectorActivity.class).putExtra("scene",raw).putExtra("flat",flat)); }
                catch(RuntimeException ex){message("Visor nativo no disponible");}
            });
            return true;
        }
        @JavascriptInterface public String marketStep(long rng){
            if(!NATIVE_MATH)return null;
            try{long[] r=nativeMarket(rng);return r==null?null:new org.json.JSONArray(r).toString();}catch(Exception|LinkageError ex){return null;}
        }
        @JavascriptInterface public String assetSummary(int size,String data){
            if(!NATIVE_MATH||data==null||data.length()>200000||(size!=10&&size!=20&&size!=50&&size!=100))return null;
            try{
                org.json.JSONArray array=new org.json.JSONArray(data);
                if(array.length()%2!=0||array.length()>2*size*size)return null;
                int[] packed=new int[array.length()];
                for(int i=0;i<packed.length;i++){Object v=array.get(i);if(!(v instanceof Number))return null;double n=((Number)v).doubleValue();if(!Double.isFinite(n)||n<0||n>Integer.MAX_VALUE||n!=Math.floor(n))return null;packed[i]=(int)n;}
                int[] counts=nativeAssets(size,packed);
                return counts==null?null:new org.json.JSONArray(counts).toString();
            }catch(Exception|LinkageError ex){return null;}
        }
        @JavascriptInterface public String regionalSurvey(int size,String data){
            if(!NATIVE_MATH||data==null||data.length()>500000||(size!=10&&size!=20&&size!=50&&size!=100))return null;
            try{
                org.json.JSONArray array=new org.json.JSONArray(data);
                if(array.length()!=size*size*3)return null;
                int[] packed=new int[array.length()];
                for(int i=0;i<packed.length;i++){Object v=array.get(i);if(!(v instanceof Number))return null;double n=((Number)v).doubleValue();if(!Double.isFinite(n)||n<0||n>Integer.MAX_VALUE||n!=Math.floor(n))return null;packed[i]=(int)n;}
                int workers=Math.max(1,Math.min(4,Runtime.getRuntime().availableProcessors()-1));
                long[] r=nativeSurvey(size,workers,packed);
                return r==null?null:new org.json.JSONArray(r).toString();
            }catch(Exception|LinkageError ex){return null;}
        }
        @JavascriptInterface public String mathBackend(){if(!NATIVE_MATH)return "JavaScript";try{return nativeUsesRust()?"Rust":"C++";}catch(LinkageError ex){return "C++";}}
        @JavascriptInterface public String fluidMath(double a,double v,double d){if(!NATIVE_MATH)return null;try{double[] r=nativeFluid(a,v,d);return r==null?null:new org.json.JSONArray(r).toString();}catch(Exception|LinkageError e){return null;}}
        @JavascriptInterface public String materialMath(double f,double a,double l,double e){if(!NATIVE_MATH)return null;try{double[] r=nativeMaterial(f,a,l,e);return r==null?null:new org.json.JSONArray(r).toString();}catch(Exception|LinkageError ex){return null;}}
        @JavascriptInterface public boolean saveAutosave(String raw){return save(autosave,raw);}
        @JavascriptInterface public String readAutosave(){return read(autosave);}
        @JavascriptInterface public String checkpointPolicy(){return "authenticated";}
        @JavascriptInterface public int authenticatedSlots(){synchronized(MainActivity.this){int mask=0;for(int i=0;i<2;i++)if(present(authenticatedFile(checkpoints[i])))mask|=1<<i;if(present(authenticatedFile(autosave)))mask|=4;return mask;}}
        @JavascriptInterface public boolean saveCheckpoint(int slot,String raw){return slot>=0&&slot<2&&save(checkpoints[slot],raw);}
        @JavascriptInterface public String readCheckpoint(int slot){return slot>=0&&slot<2?read(checkpoints[slot]):null;}
        @JavascriptInterface public void haptic(){runOnUiThread(()->{if(game!=null)game.performHapticFeedback(HapticFeedbackConstants.VIRTUAL_KEY);});}
        @JavascriptInterface public void toggleFullscreen(){runOnUiThread(()->{fullscreen=!fullscreen;applyFullscreen();});}
        @JavascriptInterface public void exportSave(String raw){if(!validSize(raw))return;runOnUiThread(()->{
            if(documentBusy||pendingExport!=null){message("Ya existe una operación de archivo en curso");return;}
            pendingExport=raw;Intent i=new Intent(Intent.ACTION_CREATE_DOCUMENT);i.addCategory(Intent.CATEGORY_OPENABLE);i.setType("application/json");i.putExtra(Intent.EXTRA_TITLE,"atomic-grid-partida.json");
            try{startActivityForResult(i,EXPORT);}catch(Exception ex){pendingExport=null;message("Selector no disponible");}
        });}
        @JavascriptInterface public void importSave(){runOnUiThread(()->{if(documentBusy||pendingExport!=null){message("Ya existe una operación de archivo en curso");return;}Intent i=new Intent(Intent.ACTION_OPEN_DOCUMENT);i.addCategory(Intent.CATEGORY_OPENABLE);i.setType("*/*");documentBusy=true;try{startActivityForResult(i,IMPORT);}catch(Exception ex){documentBusy=false;message("Selector no disponible");}});}
    }
    private void documentTask(Runnable work){
        documentBusy=true;
        try{documentIo.execute(work);}catch(RejectedExecutionException ex){documentBusy=false;message("Operación de archivo no disponible");}
    }
    private void documentResult(Runnable result){runOnUiThread(()->{documentBusy=false;if(!destroyed&&!isFinishing())result.run();});}
    @Override protected void onActivityResult(int request,int result,Intent data){
        super.onActivityResult(request,result,data);
        if(request!=EXPORT&&request!=IMPORT)return;
        if(request==EXPORT){
            String raw=pendingExport;pendingExport=null;
            if(result!=RESULT_OK||data==null||data.getData()==null||raw==null)return;
            Uri uri=data.getData();
            documentTask(()->{
                String status="Copia exportada";
                try(OutputStream out=getContentResolver().openOutputStream(uri,"wt")){
                    if(out==null)throw new IllegalStateException();out.write(SaveCodec.encodeUtf8(raw));out.flush();
                }catch(Exception ex){status="No se pudo exportar la partida";}
                final String messageText=status;documentResult(()->message(messageText));
            });
        }else{
            if(result!=RESULT_OK||data==null||data.getData()==null){documentBusy=false;return;}
            Uri uri=data.getData();
            documentTask(()->{
                try(InputStream in=getContentResolver().openInputStream(uri)){
                    if(in==null)throw new IllegalStateException();String raw=readLimited(in);
                    documentResult(()->{
                        documentBusy=true;
                        AlertDialog dialog=new AlertDialog.Builder(this).setTitle("Restaurar partida").setMessage("¿Sustituir la partida actual por la copia seleccionada?").setNegativeButton("Cancelar",null).setPositiveButton("Restaurar",(d,w)->js("if(window.receiveSave)window.receiveSave("+JSONObject.quote(raw)+")")).create();
                        dialog.setOnDismissListener(d->documentBusy=false);dialog.show();
                    });
                }catch(Exception ex){documentResult(()->message("No se pudo leer la copia (máximo 8 MiB)"));}
            });
        }
    }
    @Override protected void onSaveInstanceState(Bundle out){super.onSaveInstanceState(out);out.putBoolean("fullscreen",fullscreen);if(pendingExport!=null&&pendingExport.length()<100000)out.putString("pendingExport",pendingExport);}
    @Override public void onBackPressed(){if(game==null){super.onBackPressed();return;}game.evaluateJavascript("window.nativeBack?window.nativeBack():false",v->{if(!"true".equals(v))new AlertDialog.Builder(this).setTitle("Salir de Atomic Grid").setMessage("La partida se guarda automáticamente.").setNegativeButton("Continuar",null).setPositiveButton("Salir",(d,w)->finish()).show();});}
    @Override public void onTrimMemory(int level){
        super.onTrimMemory(level);
        if(level==android.content.ComponentCallbacks2.TRIM_MEMORY_RUNNING_LOW||level==android.content.ComponentCallbacks2.TRIM_MEMORY_RUNNING_CRITICAL||level>=android.content.ComponentCallbacks2.TRIM_MEMORY_BACKGROUND)js("if(window.memoryPressure)window.memoryPressure()");
    }
    @Override public void onLowMemory(){super.onLowMemory();js("if(window.memoryPressure)window.memoryPressure()");}
    @Override protected void onPause(){js("if(window.pauseGame)window.pauseGame()");if(game!=null)game.onPause();super.onPause();}
    @Override protected void onResume(){super.onResume();if(game!=null)game.onResume();applyFullscreen();}
    @Override protected void onDestroy(){destroyed=true;documentIo.shutdownNow();if(game!=null){game.removeJavascriptInterface("AndroidGrid");game.destroy();game=null;}super.onDestroy();}
}
