package com.atomicgrid.game;
import android.security.keystore.KeyGenParameterSpec;
import android.security.keystore.KeyProperties;
import java.security.KeyStore;
import javax.crypto.KeyGenerator;
import javax.crypto.SecretKey;

/** Application-scoped, non-exportable Android Keystore HMAC key. */
final class CheckpointKey {
    private static final String ALIAS="atomic-grid-checkpoint-hmac-v1";
    private CheckpointKey(){}
    static synchronized SecretKey get(boolean create)throws Exception{
        KeyStore store=KeyStore.getInstance("AndroidKeyStore");store.load(null);
        java.security.Key existing=store.getKey(ALIAS,null);
        if(existing instanceof SecretKey)return (SecretKey)existing;
        if(existing!=null||store.containsAlias(ALIAS)||!create)throw new java.security.GeneralSecurityException("Checkpoint key unavailable");
        KeyGenerator generator=KeyGenerator.getInstance(KeyProperties.KEY_ALGORITHM_HMAC_SHA256,"AndroidKeyStore");
        generator.init(new KeyGenParameterSpec.Builder(ALIAS,KeyProperties.PURPOSE_SIGN|KeyProperties.PURPOSE_VERIFY)
            .setKeySize(256).setDigests(KeyProperties.DIGEST_SHA256).setUserAuthenticationRequired(false).build());
        return generator.generateKey();
    }
}
