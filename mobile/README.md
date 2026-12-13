# Animora for Android

This is a thin Android app that opens the live Animora website. When you push a
website update to Vercel, the app shows it straight away. You do not need to
rebuild the APK for normal updates.

The app opens `https://animora-ivory.vercel.app/videos`. If your site address is
different, change `server.url` in `capacitor.config.json` before building.

## Option A: build with GitHub (no Android Studio)
1. Put `build-apk.yml` in `.github/workflows/` and push.
2. On GitHub open Actions, then "Build Android APK", then Run workflow.
3. When it finishes, download `animora-apk` from the run. Unzip it and send
   `app-debug.apk` to your phone. Allow "install unknown apps" when asked.

## Option B: build with Android Studio
1. Install Node 20 or newer and Android Studio.
2. In a terminal, from this `mobile` folder:
   ```
   npm install
   npm run add
   npm run assets
   npm run sync
   npm run open
   ```
3. In Android Studio choose Build, Build Bundle(s) / APK(s), Build APK(s).
   The file is `android/app/build/outputs/apk/debug/app-debug.apk`.

## Play Store
A debug APK is only for your own phone and testers. For the Play Store you need a
signed release bundle (Build, Generate Signed Bundle) and a Play developer account.

## The video engine lives in the app
Inside the Android app (and on the website when you run `localStorage.setItem('animora-device-engine','1')`), the film is
made **on the phone**: the director, the looks and the film runtime are bundled in `web/src/engine/motion-device.gen.js`
(built from `server/ai/motion` by `npm run build:engine`, which `npm run build` runs for you). The phone asks the server only for:

- `GET /api/projects/:id/device-input` (the plan, brief and pictures; this is where the video credit is used),
- `POST /api/ai/gemini` (the AI's thinking, through a proxy so the Gemini key never reaches the phone),
- `POST /api/projects/:id/device-code` (saves the finished film).

If the AI is busy or off, the built-in designer on the phone still makes a film (or says "busy" for a brief too thin to build from).
The MP4 itself is already made on the phone by `web/src/lib/exportVideo.js`.
Not yet on the phone: flyers, voice-over audio, and storing projects offline (they still use the server).
