# Aurora Launcher

A lightweight, minimal, web-powered Android home launcher.

## Project status

**Version:** 0.1.0  
**Stage:** Initial foundation  
**Interface:** HTML, CSS and JavaScript inside Android WebView  
**Native integration:** Kotlin  
**Target:** Android devices, including Android Go

## Features in 0.1.0

- Home screen with live clock and date.
- Installed-app discovery through Android launcher activities.
- App drawer with instant search.
- Launch installed applications.
- Automatic light/dark appearance following the system.
- Local web assets bundled inside the APK; no web server required.

## Build

Requirements: JDK 17, Android SDK Platform 36 and Gradle 8.13.

~~~bash
gradle -p android assembleDebug
~~~

The debug APK is generated at android/app/build/outputs/apk/debug/app-debug.apk.

## GitHub Actions

Every push to main and every manual workflow dispatch runs the Android build. The generated debug APK is uploaded as a workflow artifact.

## Architecture

- android/: Android application and minimal Kotlin bridge.
- web/: all launcher UI, styles, and JavaScript.
- .github/workflows/: automated APK build.

Aurora must be selected as the default Home application in Android settings after installation. The launcher does not replace or remove the device's existing launcher.
