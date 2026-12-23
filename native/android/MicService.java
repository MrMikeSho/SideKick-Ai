package com.mrmikesho.sidekick;

import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.app.Service;
import android.content.Context;
import android.content.Intent;
import android.content.pm.ServiceInfo;
import android.media.AudioAttributes;
import android.media.AudioDeviceInfo;
import android.media.AudioFormat;
import android.media.AudioManager;
import android.media.AudioRecord;
import android.media.AudioTrack;
import android.media.MediaRecorder;
import android.os.Build;
import android.os.IBinder;
import android.os.PowerManager;
import androidx.core.app.NotificationCompat;
import java.io.File;
import java.io.IOException;
import java.io.RandomAccessFile;
import java.nio.ByteBuffer;
import java.nio.ByteOrder;

/** Records from the earphone microphone while the phone is locked. */
public class MicService extends Service {
    static final String STOP = "com.mrmikesho.sidekick.STOP";
    private static final int RATE = 16000;
    private static final int MAX_SECONDS = 120;

    static volatile boolean starting = false;
    static volatile String mic = "";
    static volatile String error = "";
    static volatile String diag = "";
    static volatile int seconds = 0;
    static volatile double level = 0; // loudness of the latest 0.1s, 0 to 1
    private static volatile boolean keepGoing = false;
    private static volatile Thread worker;

    static File file(Context c) {
        return new File(c.getCacheDir(), "mic-test.wav");
    }

    static boolean active() {
        Thread t = worker;
        return starting || (t != null && t.isAlive());
    }

    static void finish() {
        keepGoing = false;
        starting = false;
        Thread t = worker;
        if (t != null) {
            try { t.join(8000); } catch (InterruptedException ignored) { }
        }
    }

    @Override
    public IBinder onBind(Intent intent) {
        return null;
    }

    @Override
    public int onStartCommand(Intent intent, int flags, int startId) {
        if (intent != null && STOP.equals(intent.getAction())) {
            keepGoing = false;
            starting = false;
            if (worker == null || !worker.isAlive()) stopSelf();
            return START_NOT_STICKY;
        }
        try {
            if (Build.VERSION.SDK_INT >= 30) {
                startForeground(1, notice(), ServiceInfo.FOREGROUND_SERVICE_TYPE_MICROPHONE);
            } else {
                startForeground(1, notice());
            }
        } catch (Exception e) {
            error = "Android would not start the microphone: " + e.getMessage();
            starting = false;
            stopSelf();
            return START_NOT_STICKY;
        }
        // "starting" is false if Stop was pressed before the service came up.
        if (starting && (worker == null || !worker.isAlive())) {
            keepGoing = true;
            mic = "";
            diag = "";
            seconds = 0;
            level = 0;
            worker = new Thread(this::record);
            worker.start();
            starting = false;
        } else if (worker == null || !worker.isAlive()) {
            stopSelf();
        }
        return START_NOT_STICKY;
    }

    @Override
    public void onTaskRemoved(Intent rootIntent) {
        keepGoing = false;
        stopSelf();
    }

    @Override
    public void onDestroy() {
        keepGoing = false;
        super.onDestroy();
    }

    private Notification notice() {
        if (Build.VERSION.SDK_INT >= 26) {
            NotificationChannel channel = new NotificationChannel("mic", "SideKick listening", NotificationManager.IMPORTANCE_LOW);
            getSystemService(NotificationManager.class).createNotificationChannel(channel);
        }
        PendingIntent stop = PendingIntent.getService(this, 0,
            new Intent(this, MicService.class).setAction(STOP), PendingIntent.FLAG_IMMUTABLE);
        return new NotificationCompat.Builder(this, "mic")
            .setSmallIcon(android.R.drawable.ic_btn_speak_now)
            .setContentTitle("SideKick is listening")
            .setContentText("Using your earphone microphone")
            .setOngoing(true)
            .addAction(0, "Stop", stop)
            .build();
    }

    private static boolean isHeadsetMic(AudioDeviceInfo d) {
        int type = d.getType();
        return type == AudioDeviceInfo.TYPE_BLUETOOTH_SCO
            || type == AudioDeviceInfo.TYPE_WIRED_HEADSET
            || type == AudioDeviceInfo.TYPE_USB_HEADSET
            || (Build.VERSION.SDK_INT >= 31 && type == AudioDeviceInfo.TYPE_BLE_HEADSET);
    }

    private static void note(String line) {
        diag += line + "\n";
    }

    private static String describe(AudioDeviceInfo d) {
        return d == null ? "none" : "type " + d.getType() + " (" + d.getProductName() + ")";
    }

    private static AudioDeviceInfo headsetInput(AudioManager audio) {
        for (AudioDeviceInfo d : audio.getDevices(AudioManager.GET_DEVICES_INPUTS)) {
            if (isHeadsetMic(d)) return d;
        }
        return null;
    }

    /** Asks Android for the earbud mic and waits until it confirms. Returns true if old-style SCO was started. */
    @SuppressWarnings("deprecation")
    private boolean connect(AudioManager audio) throws InterruptedException {
        audio.setMode(AudioManager.MODE_IN_COMMUNICATION);
        if (Build.VERSION.SDK_INT >= 31) {
            AudioDeviceInfo target = null;
            for (AudioDeviceInfo d : audio.getAvailableCommunicationDevices()) {
                note("call device: " + describe(d));
                if (target == null && isHeadsetMic(d)) target = d;
            }
            if (target == null) {
                note("Android offers no headset for calls (is Calls switched on for the earbuds?)");
            } else {
                for (int attempt = 1; attempt <= 2; attempt++) {
                    boolean accepted = audio.setCommunicationDevice(target);
                    note("request " + attempt + ": " + (accepted ? "accepted" : "refused"));
                    long began = System.currentTimeMillis();
                    while (keepGoing && accepted && System.currentTimeMillis() - began < 4000) {
                        AudioDeviceInfo now = audio.getCommunicationDevice();
                        if (now != null && now.getId() == target.getId()) {
                            note("connected after " + (System.currentTimeMillis() - began) + " ms");
                            Thread.sleep(1000);
                            return false;
                        }
                        Thread.sleep(100);
                    }
                }
                note("not confirmed, trying the older method");
            }
        }
        AudioDeviceInfo input = headsetInput(audio);
        if (input != null && input.getType() != AudioDeviceInfo.TYPE_BLUETOOTH_SCO) return false;
        audio.startBluetoothSco();
        audio.setBluetoothScoOn(true);
        Thread.sleep(2500);
        note("older method: SCO " + (audio.isBluetoothScoOn() ? "on" : "off"));
        return true;
    }

    /** Some phones and earbuds only deliver mic sound while something is also playing to them. */
    private static AudioTrack silence() {
        short[] quiet = new short[RATE];
        AudioTrack track = new AudioTrack(
            new AudioAttributes.Builder().setUsage(AudioAttributes.USAGE_VOICE_COMMUNICATION)
                .setContentType(AudioAttributes.CONTENT_TYPE_SPEECH).build(),
            new AudioFormat.Builder().setSampleRate(RATE).setEncoding(AudioFormat.ENCODING_PCM_16BIT)
                .setChannelMask(AudioFormat.CHANNEL_OUT_MONO).build(),
            quiet.length * 2, AudioTrack.MODE_STATIC, AudioManager.AUDIO_SESSION_ID_GENERATE);
        track.write(quiet, 0, quiet.length);
        track.setLoopPoints(0, quiet.length, -1);
        track.play();
        return track;
    }

    @SuppressWarnings("deprecation")
    private void record() {
        AudioManager audio = (AudioManager) getSystemService(AUDIO_SERVICE);
        PowerManager.WakeLock wake = ((PowerManager) getSystemService(POWER_SERVICE))
            .newWakeLock(PowerManager.PARTIAL_WAKE_LOCK, "sidekick:mic");
        AudioRecord recorder = null;
        AudioTrack playing = null;
        boolean legacySco = false;
        try {
            wake.acquire((MAX_SECONDS + 60) * 1000L);
            file(this).delete();
            note("phone: " + Build.MANUFACTURER + " " + Build.MODEL + ", Android API " + Build.VERSION.SDK_INT);
            for (AudioDeviceInfo d : audio.getDevices(AudioManager.GET_DEVICES_INPUTS)) note("mic found: " + describe(d));

            legacySco = connect(audio);
            try {
                playing = silence();
            } catch (RuntimeException e) {
                note("silent playback failed: " + e.getMessage());
            }

            AudioDeviceInfo input = headsetInput(audio);
            for (int i = 0; input == null && i < 30 && keepGoing; i++) {
                Thread.sleep(100);
                input = headsetInput(audio);
            }
            if (input == null) {
                error = "No earbuds or earphones with a microphone found. Connect them and try again.";
                note("no headset mic appeared");
                return;
            }
            note("using: " + describe(input));

            int size = Math.max(AudioRecord.getMinBufferSize(RATE, AudioFormat.CHANNEL_IN_MONO, AudioFormat.ENCODING_PCM_16BIT), RATE / 5);
            int[] sources = { MediaRecorder.AudioSource.VOICE_COMMUNICATION, MediaRecorder.AudioSource.MIC,
                MediaRecorder.AudioSource.VOICE_RECOGNITION };
            String[] names = { "voice call", "plain mic", "voice recognition" };
            byte[] buffer = new byte[size];
            long total = 0;
            try (RandomAccessFile out = new RandomAccessFile(file(this), "rw")) {
                out.write(header(0));
                for (int s = 0; s < sources.length && keepGoing; s++) {
                    recorder = new AudioRecord(sources[s], RATE, AudioFormat.CHANNEL_IN_MONO,
                        AudioFormat.ENCODING_PCM_16BIT, size * 2);
                    note("mode " + names[s] + ": preferred " + (recorder.setPreferredDevice(input) ? "yes" : "no"));
                    recorder.startRecording();
                    long began = System.currentTimeMillis();
                    long heard = 0;
                    int loudest = 0;
                    boolean routeNoted = false;
                    boolean silent = false;
                    while (keepGoing && total < (long) RATE * 2 * MAX_SECONDS) {
                        int n = recorder.read(buffer, 0, buffer.length);
                        if (n <= 0) { note("read failed: " + n); silent = true; break; }
                        AudioDeviceInfo used = recorder.getRoutedDevice();
                        if (used != null && !isHeadsetMic(used)) {
                            // Bluetooth can take a few seconds to take over. Discard the phone mic's sound meanwhile.
                            if (System.currentTimeMillis() - began < 6000) continue;
                            error = "Android is using the phone's microphone instead of your earbuds, so recording stopped.";
                            note("routed to " + describe(used));
                            return;
                        }
                        if (used != null) {
                            mic = String.valueOf(used.getProductName());
                            if (!routeNoted) { note("routed to " + describe(used)); routeNoted = true; }
                        }
                        int peak = 0;
                        for (int i = 0; i + 1 < n; i += 2) {
                            int sample = (short) ((buffer[i] & 0xff) | (buffer[i + 1] << 8));
                            peak = Math.max(peak, Math.abs(sample));
                        }
                        level = peak / 32768.0;
                        loudest = Math.max(loudest, peak);
                        heard += n;
                        out.write(buffer, 0, n);
                        total += n;
                        seconds = (int) (total / (RATE * 2));
                        // Virtually zero for 4 seconds means no real audio is arriving.
                        if (s < sources.length - 1 && heard >= RATE * 8 && loudest < 8) { silent = true; break; }
                    }
                    note("mode " + names[s] + ": loudest " + loudest + " of 32767");
                    out.seek(0);
                    out.write(header((int) total));
                    out.seek(44 + total);
                    recorder.release();
                    recorder = null;
                    if (!silent) break;
                    note("silent, trying the next mode");
                }
            }
        } catch (IOException | InterruptedException | RuntimeException e) {
            error = "Recording failed: " + e.getMessage();
            note(String.valueOf(e));
        } finally {
            level = 0;
            if (recorder != null) recorder.release();
            if (playing != null) playing.release();
            if (legacySco) {
                audio.setBluetoothScoOn(false);
                audio.stopBluetoothSco();
            }
            if (Build.VERSION.SDK_INT >= 31) audio.clearCommunicationDevice();
            audio.setMode(AudioManager.MODE_NORMAL);
            if (wake.isHeld()) wake.release();
            stopForeground(true);
            stopSelf();
        }
    }

    private static byte[] header(int dataBytes) {
        ByteBuffer b = ByteBuffer.allocate(44).order(ByteOrder.LITTLE_ENDIAN);
        b.put("RIFF".getBytes()).putInt(36 + dataBytes).put("WAVEfmt ".getBytes());
        b.putInt(16).putShort((short) 1).putShort((short) 1);
        b.putInt(RATE).putInt(RATE * 2).putShort((short) 2).putShort((short) 16);
        b.put("data".getBytes()).putInt(dataBytes);
        return b.array();
    }
}
