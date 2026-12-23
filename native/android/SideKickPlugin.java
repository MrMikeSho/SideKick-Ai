package com.mrmikesho.sidekick;

import android.Manifest;
import android.content.Intent;
import android.net.Uri;
import android.os.Build;
import android.provider.Settings;
import android.util.Base64;
import androidx.core.content.ContextCompat;
import com.getcapacitor.JSObject;
import com.getcapacitor.PermissionState;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;
import com.getcapacitor.annotation.Permission;
import com.getcapacitor.annotation.PermissionCallback;
import java.io.File;
import java.io.FileInputStream;
import java.io.IOException;

/** Lets the app's screens control the background microphone service. */
@CapacitorPlugin(
    name = "SideKick",
    permissions = {
        @Permission(alias = "mic", strings = { Manifest.permission.RECORD_AUDIO }),
        @Permission(alias = "notify", strings = { Manifest.permission.POST_NOTIFICATIONS }),
        @Permission(alias = "bluetooth", strings = { Manifest.permission.BLUETOOTH_CONNECT })
    }
)
public class SideKickPlugin extends Plugin {

    @PluginMethod
    public void start(PluginCall call) {
        boolean askNotify = Build.VERSION.SDK_INT >= 33 && getPermissionState("notify") == PermissionState.PROMPT;
        boolean askBluetooth = Build.VERSION.SDK_INT >= 31 && getPermissionState("bluetooth") == PermissionState.PROMPT;
        if (getPermissionState("mic") != PermissionState.GRANTED || askNotify || askBluetooth) {
            requestAllPermissions(call, "permissionsAnswered");
            return;
        }
        launch(call);
    }

    @PermissionCallback
    private void permissionsAnswered(PluginCall call) {
        if (getPermissionState("mic") != PermissionState.GRANTED) {
            call.reject("Allow microphone access and try again.");
            return;
        }
        launch(call);
    }

    private void launch(PluginCall call) {
        if (MicService.active()) MicService.finish();
        if (MicService.active()) {
            call.reject("SideKick is still stopping. Try again in a moment.");
            return;
        }
        try {
            MicService.error = "";
            MicService.starting = true;
            Intent intent = new Intent(getContext(), MicService.class);
            for (String key : new String[] { "mode", "source", "apiKey", "system", "model", "baseUrl" }) {
                intent.putExtra(key, call.getString(key, ""));
            }
            for (String key : new String[] { "search", "nudge", "anyMic" }) {
                intent.putExtra(key, call.getBoolean(key, false));
            }
            ContextCompat.startForegroundService(getContext(), intent);
            call.resolve(state());
        } catch (Exception e) {
            MicService.starting = false;
            call.reject("Could not start: " + e.getMessage());
        }
    }

    @PluginMethod
    public void stop(PluginCall call) {
        MicService.finish();
        call.resolve(state());
    }

    @PluginMethod
    public void stuck(PluginCall call) {
        MicService.askStuck();
        call.resolve(state());
    }

    /** Opens this app's Android settings, for the battery option. */
    @PluginMethod
    public void openSettings(PluginCall call) {
        getContext().startActivity(new Intent(Settings.ACTION_APPLICATION_DETAILS_SETTINGS,
            Uri.fromParts("package", getContext().getPackageName(), null)).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK));
        call.resolve();
    }

    @PluginMethod
    public void status(PluginCall call) {
        call.resolve(state());
    }

    /** The last test recording, as base64 WAV. */
    @PluginMethod
    public void recording(PluginCall call) {
        File file = MicService.file(getContext());
        if (MicService.active() || !file.exists()) {
            call.reject("No finished recording yet.");
            return;
        }
        try (FileInputStream in = new FileInputStream(file)) {
            byte[] bytes = new byte[(int) file.length()];
            int at = 0;
            while (at < bytes.length) {
                int n = in.read(bytes, at, bytes.length - at);
                if (n < 0) break;
                at += n;
            }
            JSObject out = new JSObject();
            out.put("data", Base64.encodeToString(bytes, Base64.NO_WRAP));
            call.resolve(out);
        } catch (IOException e) {
            call.reject("Could not read the recording.");
        }
    }

    private JSObject state() {
        JSObject out = new JSObject();
        out.put("running", MicService.active());
        out.put("mic", MicService.mic);
        out.put("seconds", MicService.seconds);
        out.put("error", MicService.error);
        out.put("level", MicService.level);
        out.put("diag", MicService.diag);
        out.put("phase", MicService.phase);
        out.put("turns", MicService.turns);
        out.put("loudest", MicService.loudest);
        return out;
    }
}
