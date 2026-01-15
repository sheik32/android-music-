# Deployment Guide for Android APK

This guide explains how to build and deploy the APK for the Music Player app using Capacitor and Android Studio.

## Prerequisites

1.  **Node.js**: Ensure Node.js is installed (`node -v`).
2.  **Android Studio**: Download and install Android Studio.
3.  **Java JDK**: Ensure a compatible JDK is installed (JDK 17 or later recommended).
4.  **Android SDK**: Ensure the Android SDK platforms and build tools are installed via Android Studio SDK Manager.

## Step 1: Build the Web Assets

First, compile the React application into static files.

```bash
npm install
npm run build
```

This commands creates a `build` directory containing the compiled HTML, CSS, and JS files.

## Step 2: Sync with Capacitor

Synchronize the web assets and dependencies with the Android native project.

```bash
npx cap sync
```

This command copies the contents of the `build` folder into the `android/app/src/main/assets/public` directory (or wherever Capacitor is configured to place them) and updates the native plugins.

## Step 3: Open in Android Studio

Open the Android project in Android Studio.

```bash
npx cap open android
```

Alternatively, you can manually open the `android` folder in Android Studio.

## Step 4: Build the APK

### Debug APK (for testing)
1.  In Android Studio, wait for Gradle sync to finish.
2.  Connect an Android device or start an Emulator.
3.  Click the **Run** button (Green Play icon) to install and run the app on the device.
4.  To get the APK file: Go to `Build` > `Build Bundle(s) / APK(s)` > `Build APK(s)`.
5.  The APK will be generated in `android/app/build/outputs/apk/debug/`.

### Signed APK (for release)
1.  In Android Studio, go to `Build` > `Generate Signed Bundle / APK`.
2.  Select **APK** and click Next.
3.  **Key Store Path**: Create a new key store or choose an existing one. Keep this file safe!
4.  Fill in the **Key Store Password**, **Key Alias**, and **Key Password**.
5.  Click Next, select **release** build variant, and check **V1** and **V2** signature versions.
6.  Click **Finish**.
7.  The signed APK will be generated in `android/app/release/` (or the destination you selected).

## Troubleshooting

-   **"WebDir not found"**: Ensure you ran `npm run build` before `npx cap sync`.
-   **Gradle Errors**: Try `File` > `Invalidate Caches / Restart` in Android Studio. Ensure your Android SDK tools are up to date.
-   **Plugin Issues**: If you added new native plugins, run `npx cap update` and `npx cap sync`.

## Additional Configuration

-   **App Icon & Splash Screen**: Use `capacitor-assets` to generate icons and splash screens.
    ```bash
    npm install @capacitor/assets --save-dev
    npx capacitor-assets generate --android
    ```
    (Ensure you have `assets/icon.png` and `assets/splash.png` in your project root before running this).
