# Hotview 1.1.0

Hotview is an Apache-2.0 local photo and video viewer. A Rust decoding and frame pipeline is shared between the egui desktop app and native Android Jetpack Compose app. Desktop video decoding uses FFmpeg; Android uses MediaCodec with an image fallback to system decoders.

- [Latest published installers](https://github.com/Hotsteel2901/Hotview/releases/latest)
- [简体中文说明](README.md) · [Validation and known limits](QA.md)
- Run `hotview <file-or-directory>`, drag files into the desktop window, or use Ctrl+O to open files. Use the arrow keys to navigate; R rotates; B switches the alpha background; F11 enters fullscreen. Settings includes reduced motion.
- On Android, either use the system Photo Picker, allow access to the media library, or open shared images/videos from another app. You need not grant broad access to use the picker.
- For an offline landing page, open `docs/index.html`; no install or network is needed to read the page.

## Build

Install Rust stable, pkg-config, FFmpeg development libraries and, on Linux, ALSA development libraries. Compile with `cargo build --release --locked -p hotview-desktop`. Linux, Windows, macOS and Android packaging commands and limitations are described in the [Chinese README](README.md) and existing CI workflows. Android requires the pinned SDK/NDK from `.github/workflows/android.yml`; run `cd android && ./gradlew :app:assembleDebug` in a configured environment. An APK signed by a different key will not install over the existing signed release.

## Scope

JPEG, PNG, GIF, WebP, BMP, TIFF, ICO, QOI, DDS, EXR, HDR, PNM, TGA and Farbfeld are carried by the Rust codec configuration. Additional desktop formats depend on FFmpeg; Android format support depends on its OS/device. GIF/animated WebP animate; APNG is first-frame only. Embedded RGB ICC is converted to 8-bit sRGB on the Rust still-image path, not a claim of full HDR/wide-gamut display management.
