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
import android.speech.tts.TextToSpeech;
import android.speech.tts.UtteranceProgressListener;
import android.util.Base64;
import androidx.core.app.NotificationCompat;
import java.io.ByteArrayOutputStream;
import java.io.File;
import java.io.IOException;
import java.io.InputStream;
import java.io.RandomAccessFile;
import java.net.HttpURLConnection;
import java.net.URL;
import java.nio.ByteBuffer;
import java.nio.ByteOrder;
import java.util.ArrayDeque;
import java.util.Locale;
import java.util.concurrent.CountDownLatch;
import java.util.concurrent.TimeUnit;
import org.json.JSONArray;
import org.json.JSONException;
import org.json.JSONObject;

/**
 * Runs in the background, also with the phone locked, using the earphone microphone.
 * "test" mode records a file. "live" mode listens, asks the AI and speaks the reply.
 */
public class MicService extends Service {
    static final String STOP = "com.mrmikesho.sidekick.STOP";
    static final String STUCK = "com.mrmikesho.sidekick.STUCK";
    private static final int RATE = 16000;
    private static final int FRAME = RATE / 5; // bytes in 0.1 s
    private static final int TEST_SECONDS = 120;
    private static final long LIVE_LIMIT_MS = 30 * 60 * 1000L;
    private static final long IDLE_LIMIT_MS = 10 * 60 * 1000L;

    // Read by the app's screens.
    static volatile boolean starting = false;
    static volatile String phase = "off";
    static volatile String mic = "";
    static volatile String error = "";
    static volatile String diag = "";
    static volatile String turns = "[]";
    static volatile int seconds = 0;
    static volatile double level = 0;
    static volatile int loudest = 0;

    private static volatile boolean keepGoing = false;
    private static volatile boolean stuckAsked = false;
    private static volatile Thread worker;
    private Intent options;
    private TextToSpeech voice;

    static File file(Context c) {
        return new File(c.getCacheDir(), "mic-test.wav");
    }

    static boolean active() {
        Thread t = worker;
        return starting || (t != null && t.isAlive());
    }

    static void askStuck() {
        stuckAsked = true;
    }

    static void finish() {
        keepGoing = false;
        starting = false;
        Thread t = worker;
        if (t != null) {
            try { t.join(15000); } catch (InterruptedException ignored) { }
        }
    }

    @Override
    public IBinder onBind(Intent intent) {
        return null;
    }

    @Override
    public int onStartCommand(Intent intent, int flags, int startId) {
        String action = intent == null ? null : intent.getAction();
        boolean running = worker != null && worker.isAlive();
        if (STOP.equals(action)) {
            keepGoing = false;
            starting = false;
            if (!running) stopSelf();
            return START_NOT_STICKY;
        }
        if (STUCK.equals(action)) {
            if (running) stuckAsked = true; else stopSelf();
            return START_NOT_STICKY;
        }
        boolean live = intent != null && "live".equals(intent.getStringExtra("mode"));
        try {
            if (Build.VERSION.SDK_INT >= 30) {
                startForeground(1, notice(live), ServiceInfo.FOREGROUND_SERVICE_TYPE_MICROPHONE);
            } else {
                startForeground(1, notice(live));
            }
        } catch (Exception e) {
            error = "Android would not start the microphone: " + e.getMessage();
            starting = false;
            stopSelf();
            return START_NOT_STICKY;
        }
        // "starting" is false if Stop was pressed before the service came up.
        if (starting && !running && intent != null) {
            options = intent;
            keepGoing = true;
            stuckAsked = false;
            mic = "";
            diag = "";
            turns = "[]";
            seconds = 0;
            level = 0;
            loudest = 0;
            phase = "connecting";
            worker = new Thread(() -> run(live));
            worker.start();
            starting = false;
        } else if (!running) {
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

    private PendingIntent button(String action, int code) {
        return PendingIntent.getService(this, code, new Intent(this, MicService.class).setAction(action), PendingIntent.FLAG_IMMUTABLE);
    }

    private Notification notice(boolean live) {
        if (Build.VERSION.SDK_INT >= 26) {
            NotificationChannel channel = new NotificationChannel("mic", "SideKick listening", NotificationManager.IMPORTANCE_LOW);
            getSystemService(NotificationManager.class).createNotificationChannel(channel);
        }
        NotificationCompat.Builder b = new NotificationCompat.Builder(this, "mic")
            .setSmallIcon(android.R.drawable.ic_btn_speak_now)
            .setContentTitle(live ? "SideKick is with you" : "SideKick is recording a test")
            .setContentText("Using your earphone microphone")
            .setVisibility(NotificationCompat.VISIBILITY_PUBLIC)
            .setOngoing(true)
            .addAction(0, "Stop", button(STOP, 0));
        if (live) b.addAction(0, "I'm out of words", button(STUCK, 1));
        return b.build();
    }

    private static boolean isHeadsetMic(AudioDeviceInfo d) {
        int type = d.getType();
        return type == AudioDeviceInfo.TYPE_BLUETOOTH_SCO
            || type == AudioDeviceInfo.TYPE_WIRED_HEADSET
            || type == AudioDeviceInfo.TYPE_USB_HEADSET
            || (Build.VERSION.SDK_INT >= 31 && type == AudioDeviceInfo.TYPE_BLE_HEADSET);
    }

    private static void note(String line) {
        String all = diag + line + "\n";
        diag = all.length() > 4000 ? all.substring(all.length() - 4000) : all;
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
                if (target == null && isHeadsetMic(d)) target = d;
            }
            if (target == null) {
                note("Android offers no headset for calls (is Calls switched on for the earbuds?)");
            } else {
                for (int attempt = 1; attempt <= 2; attempt++) {
                    boolean accepted = audio.setCommunicationDevice(target);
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
        return true;
    }

    /** Some phones and earbuds only deliver mic sound while something is also playing to them. */
    private static AudioTrack silence() {
        short[] quiet = new short[RATE];
        AudioTrack track = new AudioTrack(speechAudio(),
            new AudioFormat.Builder().setSampleRate(RATE).setEncoding(AudioFormat.ENCODING_PCM_16BIT)
                .setChannelMask(AudioFormat.CHANNEL_OUT_MONO).build(),
            quiet.length * 2, AudioTrack.MODE_STATIC, AudioManager.AUDIO_SESSION_ID_GENERATE);
        track.write(quiet, 0, quiet.length);
        track.setLoopPoints(0, quiet.length, -1);
        track.play();
        return track;
    }

    private static AudioAttributes speechAudio() {
        return new AudioAttributes.Builder().setUsage(AudioAttributes.USAGE_VOICE_COMMUNICATION)
            .setContentType(AudioAttributes.CONTENT_TYPE_SPEECH).build();
    }

    @SuppressWarnings("deprecation")
    private void run(boolean live) {
        AudioManager audio = (AudioManager) getSystemService(AUDIO_SERVICE);
        PowerManager.WakeLock wake = ((PowerManager) getSystemService(POWER_SERVICE))
            .newWakeLock(PowerManager.PARTIAL_WAKE_LOCK, "sidekick:mic");
        AudioRecord recorder = null;
        AudioTrack playing = null;
        boolean legacySco = false;
        // Only the separate test app may use the phone mic, so the automated check can run without earbuds.
        boolean anyMic = isTestApp() && options.getBooleanExtra("anyMic", false);
        try {
            wake.acquire(LIVE_LIMIT_MS + 60000);
            if (!live) file(this).delete();
            note("phone: " + Build.MANUFACTURER + " " + Build.MODEL + ", Android API " + Build.VERSION.SDK_INT);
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
            if (input == null && !anyMic) {
                error = "No earbuds or earphones with a microphone found. Connect them and try again.";
                return;
            }
            note("using: " + describe(input));

            String source = options.getStringExtra("source");
            int sourceId = "mic".equals(source) ? MediaRecorder.AudioSource.MIC
                : "recognition".equals(source) ? MediaRecorder.AudioSource.VOICE_RECOGNITION
                : MediaRecorder.AudioSource.VOICE_COMMUNICATION;
            note("mode: " + (source == null ? "call" : source));
            int size = Math.max(AudioRecord.getMinBufferSize(RATE, AudioFormat.CHANNEL_IN_MONO, AudioFormat.ENCODING_PCM_16BIT), FRAME);
            recorder = new AudioRecord(sourceId, RATE, AudioFormat.CHANNEL_IN_MONO, AudioFormat.ENCODING_PCM_16BIT, size * 4);
            if (input != null) recorder.setPreferredDevice(input);
            recorder.startRecording();
            waitForRoute(recorder, anyMic);

            if (live) converse(recorder, anyMic); else test(recorder, anyMic);
        } catch (IOException | InterruptedException | RuntimeException e) {
            error = e.getMessage() == null ? e.toString() : e.getMessage();
            note(String.valueOf(e));
        } finally {
            level = 0;
            phase = "off";
            if (voice != null) { voice.shutdown(); voice = null; }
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

    private boolean isTestApp() {
        return getPackageName().endsWith(".test");
    }

    /** Reads one 0.1 s frame and updates the sound bars. */
    private int read(AudioRecord recorder, byte[] frame, boolean anyMic) throws IOException {
        int n = recorder.read(frame, 0, frame.length);
        if (n <= 0) throw new IOException("The microphone stopped working.");
        AudioDeviceInfo used = recorder.getRoutedDevice();
        if (used != null) {
            if (!anyMic && !isHeadsetMic(used)) throw new IOException("Your earbuds stopped providing the microphone.");
            mic = String.valueOf(used.getProductName());
        }
        int peak = 0;
        for (int i = 0; i + 1 < n; i += 2) {
            int sample = (short) ((frame[i] & 0xff) | (frame[i + 1] << 8));
            peak = Math.max(peak, Math.abs(sample));
        }
        level = peak / 32768.0;
        loudest = Math.max(loudest, peak);
        return peak;
    }

    /** Bluetooth can take a few seconds to take over from the phone mic. */
    private void waitForRoute(AudioRecord recorder, boolean anyMic) throws IOException {
        if (anyMic) return;
        byte[] frame = new byte[FRAME];
        long began = System.currentTimeMillis();
        while (keepGoing && System.currentTimeMillis() - began < 6000) {
            if (recorder.read(frame, 0, frame.length) <= 0) throw new IOException("The microphone stopped working.");
            AudioDeviceInfo used = recorder.getRoutedDevice();
            if (used == null || isHeadsetMic(used)) return;
        }
        if (keepGoing) throw new IOException("Android is using the phone's microphone instead of your earbuds.");
    }

    private void test(AudioRecord recorder, boolean anyMic) throws IOException {
        phase = "listening";
        byte[] frame = new byte[FRAME];
        long total = 0;
        try (RandomAccessFile out = new RandomAccessFile(file(this), "rw")) {
            out.write(header(0));
            while (keepGoing && total < (long) RATE * 2 * TEST_SECONDS) {
                read(recorder, frame, anyMic);
                out.write(frame);
                total += frame.length;
                seconds = (int) (total / (RATE * 2));
            }
            out.seek(0);
            out.write(header((int) total));
        }
        note("loudest " + loudest + " of 32767");
    }

    private void converse(AudioRecord recorder, boolean anyMic) throws IOException, InterruptedException {
        startVoice();
        say(recorder, "Ready. Say hi.", "en");

        byte[] frame = new byte[FRAME];
        ArrayDeque<byte[]> before = new ArrayDeque<>();
        ByteArrayOutputStream clip = new ByteArrayOutputStream();
        JSONArray history = new JSONArray();
        long began = System.currentTimeMillis();
        long lastSound = began;
        double floor = -1;
        int voiced = 0;
        int quiet = 0;
        int clipPeak = 0;
        boolean greeted = false;
        boolean nudged = true;
        phase = "listening";

        while (keepGoing) {
            long now = System.currentTimeMillis();
            if (now - began > LIVE_LIMIT_MS || now - lastSound > IDLE_LIMIT_MS) {
                say(recorder, "SideKick is stopping.", "en");
                return;
            }
            int peak = read(recorder, frame, anyMic);
            // The floor follows background noise, so quiet earbud mics still trigger.
            floor = floor < 0 || peak < floor ? peak : floor * 1.01 + 0.3;
            boolean speech = peak > Math.max(floor * 2.5, 90);

            if (clip.size() == 0) {
                before.add(frame.clone());
                if (before.size() > 5) before.remove();
                if (speech) {
                    for (byte[] f : before) clip.write(f);
                    before.clear();
                    voiced = 1;
                    quiet = 0;
                    clipPeak = peak;
                }
            } else {
                clip.write(frame);
                clipPeak = Math.max(clipPeak, peak);
                if (speech) { voiced++; quiet = 0; } else quiet++;
            }

            boolean longSilence = !nudged && clip.size() == 0 && now - lastSound > 8000
                && options.getBooleanExtra("nudge", false);
            boolean wantLine = stuckAsked || longSilence;
            boolean ended = clip.size() > 0 && (quiet >= 9 || clip.size() >= RATE * 2 * 15);
            if (!ended && !wantLine) continue;

            byte[] heard = null;
            if (ended && voiced >= 3) {
                lastSound = now;
                // A short first sound is the user's "hi".
                if (!greeted && voiced <= 15) {
                    greeted = true;
                    say(recorder, "I'm with you.", "en");
                } else {
                    greeted = true;
                    heard = clip.toByteArray();
                }
            }
            clip.reset();
            if (heard == null && !wantLine) { phase = "listening"; continue; }
            stuckAsked = false;
            if (longSilence) nudged = true;

            phase = "thinking";
            long asked = System.currentTimeMillis();
            JSONObject answer;
            try {
                answer = ask(heard == null ? null : wav(heard, clipPeak), history);
            } catch (IOException | JSONException e) {
                if (!keepGoing) return;
                error = e.getMessage();
                note("AI: " + e.getMessage());
                if (e instanceof Refused) {
                    say(recorder, "The AI refused the request. Check your key.", "en");
                    return;
                }
                say(recorder, "I could not reach the AI.", "en");
                phase = "listening";
                continue;
            }
            if (!keepGoing) return;
            error = "";
            String reply = answer.optString("reply").trim();
            if (!reply.isEmpty()) {
                try {
                    JSONObject turn = new JSONObject();
                    turn.put("heard", answer.optString("heard"));
                    turn.put("reply", reply);
                    turn.put("ms", System.currentTimeMillis() - asked);
                    history.put(turn);
                    turns = history.toString();
                } catch (JSONException ignored) { }
                say(recorder, reply, answer.optString("lang", "en"));
                lastSound = System.currentTimeMillis();
                if (heard != null) nudged = false;
            }
            phase = "listening";
        }
    }

    private void startVoice() throws IOException, InterruptedException {
        CountDownLatch ready = new CountDownLatch(1);
        int[] status = { TextToSpeech.ERROR };
        voice = new TextToSpeech(this, s -> { status[0] = s; ready.countDown(); });
        if (!ready.await(8, TimeUnit.SECONDS) || status[0] != TextToSpeech.SUCCESS) {
            throw new IOException("This phone's text-to-speech did not start. Check it in Settings.");
        }
        voice.setAudioAttributes(speechAudio());
    }

    /** Speaks into the earbuds, discarding the mic meanwhile so SideKick doesn't hear itself. */
    private void say(AudioRecord recorder, String text, String language) {
        if (!keepGoing) return;
        phase = "speaking";
        CountDownLatch done = new CountDownLatch(1);
        voice.setOnUtteranceProgressListener(new UtteranceProgressListener() {
            @Override public void onStart(String id) { }
            @Override public void onDone(String id) { done.countDown(); }
            @Override public void onError(String id) { done.countDown(); }
        });
        Locale locale = Locale.forLanguageTag(language);
        voice.setLanguage(voice.isLanguageAvailable(locale) >= TextToSpeech.LANG_AVAILABLE ? locale : Locale.US);
        if (voice.speak(text, TextToSpeech.QUEUE_FLUSH, null, "line") != TextToSpeech.SUCCESS) {
            note("could not speak");
            return;
        }
        note("said: " + text);
        byte[] frame = new byte[FRAME];
        long limit = System.currentTimeMillis() + 20000;
        while (keepGoing && done.getCount() > 0 && System.currentTimeMillis() < limit) {
            if (recorder.read(frame, 0, frame.length) <= 0) break;
        }
        if (!keepGoing) voice.stop();
        for (int i = 0; i < 3; i++) recorder.read(frame, 0, frame.length);
    }

    /** Wraps sound as WAV, turned up so that quiet voices are easier to understand. */
    private static byte[] wav(byte[] pcm, int peak) {
        double gain = Math.max(1, Math.min(20, 23000.0 / Math.max(peak, 1)));
        ByteBuffer in = ByteBuffer.wrap(pcm).order(ByteOrder.LITTLE_ENDIAN);
        ByteBuffer out = ByteBuffer.allocate(44 + pcm.length).order(ByteOrder.LITTLE_ENDIAN);
        out.put(header(pcm.length));
        while (in.remaining() >= 2) {
            out.putShort((short) Math.max(-32768, Math.min(32767, Math.round(in.getShort() * gain))));
        }
        return out.array();
    }

    private static class Refused extends IOException {
        Refused(String message) { super(message); }
    }

    private JSONObject ask(byte[] audio, JSONArray history) throws IOException, JSONException {
        StringBuilder past = new StringBuilder("Conversation so far:\n");
        for (int i = Math.max(0, history.length() - 8); i < history.length(); i++) {
            JSONObject t = history.getJSONObject(i);
            past.append("Heard: ").append(t.optString("heard")).append("\nSuggested: ").append(t.optString("reply")).append('\n');
        }
        JSONArray parts = new JSONArray().put(new JSONObject().put("text", past.toString()));
        if (audio != null) {
            parts.put(new JSONObject().put("text", "Latest audio:"));
            parts.put(new JSONObject().put("inline_data", new JSONObject()
                .put("mime_type", "audio/wav").put("data", Base64.encodeToString(audio, Base64.NO_WRAP))));
        } else {
            parts.put(new JSONObject().put("text",
                "There is an awkward silence and the user is out of words. Give a natural line to keep it going. Leave heard empty."));
        }
        if (options.getBooleanExtra("search", false)) {
            try {
                return send(parts, true);
            } catch (Refused e) {
                note("search not available, answering without it");
            }
        }
        return send(parts, false);
    }

    private JSONObject send(JSONArray parts, boolean search) throws IOException, JSONException {
        JSONObject body = new JSONObject()
            .put("system_instruction", new JSONObject().put("parts",
                new JSONArray().put(new JSONObject().put("text", options.getStringExtra("system")))))
            .put("contents", new JSONArray().put(new JSONObject().put("role", "user").put("parts", parts)));
        if (search) {
            body.put("tools", new JSONArray().put(new JSONObject().put("google_search", new JSONObject())));
        } else {
            body.put("generationConfig", new JSONObject().put("responseMimeType", "application/json"));
        }

        String base = "https://generativelanguage.googleapis.com";
        String override = options.getStringExtra("baseUrl");
        if (isTestApp() && override != null && !override.isEmpty()) base = override;
        HttpURLConnection http = (HttpURLConnection) new URL(base + "/v1beta/models/" + options.getStringExtra("model") + ":generateContent").openConnection();
        try {
            http.setConnectTimeout(5000);
            http.setReadTimeout(9000);
            http.setRequestMethod("POST");
            http.setDoOutput(true);
            http.setRequestProperty("Content-Type", "application/json");
            http.setRequestProperty("x-goog-api-key", options.getStringExtra("apiKey"));
            http.getOutputStream().write(body.toString().getBytes("UTF-8"));
            int code = http.getResponseCode();
            InputStream stream = code < 400 ? http.getInputStream() : http.getErrorStream();
            ByteArrayOutputStream bytes = new ByteArrayOutputStream();
            if (stream != null) {
                byte[] chunk = new byte[4096];
                for (int n; (n = stream.read(chunk)) > 0; ) bytes.write(chunk, 0, n);
            }
            String text = bytes.toString("UTF-8");
            if (code >= 400) {
                String why = "The AI service returned error " + code + ".";
                try { why = new JSONObject(text).getJSONObject("error").getString("message"); } catch (JSONException ignored) { }
                // 429 means "too many requests": worth trying again later.
                if (code < 500 && (code != 429 || search)) throw new Refused(why);
                throw new IOException(why);
            }
            JSONArray out = new JSONObject(text).getJSONArray("candidates").getJSONObject(0)
                .getJSONObject("content").getJSONArray("parts");
            StringBuilder joined = new StringBuilder();
            for (int i = 0; i < out.length(); i++) joined.append(out.getJSONObject(i).optString("text"));
            int from = joined.indexOf("{");
            int to = joined.lastIndexOf("}");
            if (from < 0 || to < from) throw new IOException("The AI answer could not be read.");
            return new JSONObject(joined.substring(from, to + 1));
        } finally {
            http.disconnect();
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
