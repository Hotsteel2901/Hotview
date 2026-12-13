# Hotview · 相册

<p align="center">
  <b>纯 Rust 内核的照片 / 视频查看器</b><br/>
  桌面三端（Windows · macOS · Linux）+ Android（targetSdk 37 / Android 17）
</p>

Hotview 用一个 Rust 核心完成解码、色彩转换与渲染：桌面端使用 **egui/wgpu + FFmpeg**，
Android 端使用 **wgpu(Vulkan) + NDK MediaCodec 硬件解码**，UI 分别是 egui 与
**Jetpack Compose + Material 3 Expressive**（含 Monet 动态取色与 Haze 液态玻璃）。

作者：**Hotsteel** · GitHub：<https://github.com/Hotsteel2901>
许可证：**Apache-2.0**

---

## 安装

安装包由 `Release` 工作流构建。应用与包名使用 `packaging/version.sh` 指向的 SemVer，GitHub 数字 tag 保持兼容旧发布记录。

| 平台 | 文件 | 安装 |
| --- | --- | --- |
| Arch Linux | `hotview-<ver>-1-x86_64.pkg.tar.zst` | `sudo pacman -U hotview-<ver>-1-x86_64.pkg.tar.zst` |
| Debian 13 (trixie) amd64 | `hotview_<ver>_amd64.deb` | `sudo apt install ./hotview_<ver>_amd64.deb` |
| Windows x64 | `Hotview-<ver>-x64-setup.exe` | 双击安装（按用户安装，无需管理员权限） |
| macOS Apple Silicon | `Hotview-<ver>-arm64.dmg` | 拖入「应用程序」 |
| macOS Intel | `Hotview-<ver>-x86_64.dmg` | 拖入「应用程序」 |
| Android 8+ | `hotview-android-<ver>.apk` | 直接安装（release 签名） |

- Linux 包会通过包管理器自动拉取 `ffmpeg` / `alsa-lib` 等运行库，装好即可在应用菜单打开；
  同时注册 `image/*`、`video/*` 的「打开方式」、桌面图标和 AppStream 元数据。
- Windows 安装包包含完整 FFmpeg / MinGW DLL 闭包，注册开始菜单、桌面快捷方式、
  「打开方式」与卸载项；不会抢占已有默认程序。安装包未做代码签名，SmartScreen 若提示
  「未知发布者」，点「更多信息 → 仍要运行」即可。
- macOS 包内置 FFmpeg 动态库，但未做 Apple 公证：第一次打开需在「应用程序」中右键 → 打开，
  或在 系统设置 → 隐私与安全性 中点击「仍要打开」（DMG 内附 `INSTALL.txt`）。
- 自 1.1.0 起，Android CI 的 `versionCode` 为 `11000 + commits`，高于旧发布的计数。仍须同一应用包名及签名方可覆盖升级。

---

## 特性

### 1.1.0
- 桌面相册改为虚拟化行，后台缩略图队列有上限，缩略图纹理按约 96 MiB 估算限制，而不是按张数估算。
- 桌面看图使用两个工作线程，仅保留最新的待处理请求。切图时丢弃过期结果，部分第三方解码调用自身不可中断。
- Android 首启不主动索取整个相册权限，支持系统照片选择器、其他应用的打开/分享和宽屏导航轨。
- 静态图支持 RGB ICC 到 sRGB、EXIF 方向和 Alpha 感知缩放；YUV 可无额外 CPU 平面复制地渲染 NV21。
- 桌面设置增加「减少界面动效」。安装图标、Android 操作图标与 Pages 视觉采用原创取景框标志。
- [English quick start](README.en.md) · [验证与已知限制](QA.md)

### 通用
- 图片解码（纯 Rust `image` crate，自动应用 EXIF 方向）：
  JPEG / PNG / GIF / WebP / BMP / TIFF / ICO / QOI / DDS / EXR / HDR / PNM / TGA / Farbfeld，
  桌面端对 `image` 不认识的格式（AVIF / HEIC / JPEG XL / JP2…）自动回退到 FFmpeg 首帧解码
- **动图播放**：GIF 与动画 WebP 按文件自身的帧延迟播放并循环，单帧 GIF / 静态 WebP 自动按普通图片处理（APNG 当前仅显示首帧）
- **透明背景**：透明图片正确做 Alpha 合成，透明区域残留的原始 RGB 不再泄漏到画面（此前会渲染成蓝色）；
  桌面端查看器可切换 深色 / 棋盘格 / 浅色 背景（`B`），Android 端合成到查看器背景
- 视频解码：桌面端 FFmpeg 支持构建所带的本地格式；Android 端 MediaCodec 硬件解码
  （H.264 / HEVC / VP8 / VP9 / AV1 / MPEG-4，取决于设备解码器）
- **视频声音**：两端都有声音，音频时钟作为主时钟做音画同步
  - 桌面：FFmpeg 解码 + `swresample` → cpal 输出
  - Android：MediaCodec 音频解码 → AAudio 输出（无锁环形缓冲，AudioFlinger 重采样）
  - 多声道自动下混到立体声；退到后台立即暂停（符合 Android 17 后台音频限制）
- 缩略图后台线程池、原图缩放、加载失败降级
- 仅依赖一个 Rust 核心，桌面与 Android 共享解码/帧转换代码

### 桌面端（egui + wgpu）
- **Hot-Steel 视觉主题**：支持 跟随系统 / 深色 / 浅色 三态切换，自动加载 Windows / macOS / Linux 系统 CJK 字体，无方块乱码
- **多语言**：中文 / English / 日本語 / Deutsch / Русский（自动识别系统语言，也可在设置中随时切换）
- **相册网格**：视口裁剪异步缩略图、LRU 缓存、实时搜索（`Ctrl+F`）、类型筛选（全部 / 照片 / 视频）、自然排序（名称 / 修改时间 / 大小 / 类型）、缩略图尺寸无级调节（滑块或 `Ctrl + 滚轮`）、键盘方向键导航（选中项平滑滚动居中）、最近打开文件夹列表
- **查看器**：滚轮光标中心缩放、双击切换 Fit / 2× 放大、拖拽平移、适应（Fit）/ 填满（Fill）/ 1:1、向左/向右 90° 旋转（`R` / `Shift+R`）、水平/垂直翻转（`H` / `V`）、透明背景切换（深色 / 透明棋盘格 / 浅色，`B`）、底部胶片条（`T`）、右侧媒体信息面板（`I`）、复制画面到剪贴板（`Ctrl+C`）、在系统文件管理器中定位、全屏模式（`F11`）、鼠标侧键（← / →）快速切换
- **动图播放**：GIF / 动画 WebP 在查看器内按帧延迟循环播放，缩放 / 平移 / 旋转 / 翻转同样作用于动图
- **视频播放**：播放/暂停、丝滑拖拽/点击进度条、`-5s` / `+5s` 快退快进、循环播放、静音（`M`）与音量滑块、倍速播放（`0.5×`–`2.0×`）、自适应系统音频采样率与声道数
- **动效与手感**：切换图片交叉淡化转场、缩放 / 平移丝滑缓动（滚轮、双击、Fit / 1:1 全部带过渡）、缩略图悬停抬升与解码淡入、加载动画指示、Toast 胶囊淡入淡出、胶片条当前帧高亮与两侧滚动渐隐、浮动细滚动条与柔和窗口阴影
- **跨平台体验**：打开单文件时自动载入同目录相邻媒体、拖拽文件/目录视觉引导遮罩、配置自动持久化；
  Windows 提供按用户安装的 Setup（含完整 FFmpeg / MinGW DLL 闭包），macOS 提供内置 FFmpeg 的 `.app` + DMG，
  Linux 提供 pacman 与 `.deb` 安装包

### Android 端（Compose + M3 Expressive）
- **Material 3 Expressive**：`MaterialExpressiveTheme` + `MotionScheme.expressive()`，
  expressive 圆角体系，动态 Monet 取色（Android 12+ 直接读取壁纸主题，
  低版本回退到内置配色），可切换 跟随系统 / 浅色 / 深色
- **液态玻璃悬浮底栏**：Haze 2 实时模糊 + 滑动指示器 + 拖拽切换 + 按压回弹
- **图标**：自适应图标（取景框 + 双峰，深紫背景）+ **monochrome 单色层**，
  Android 13+ 上跟随壁纸实现 MD3E 动态取色（Material You 主题图标）
- **动效**：页面切换共享动效、缩略图首次进场从空白错落浮现（已加载过的缩略图
  在回滚/下滑再次出现时只做轻微依次抖动，不再重播空白淡入）、卡片按压缩放、渐变骨架屏、
  查看器分页缩放淡入、预测性返回（手势进度驱动缩放）、播放/暂停图标弹性切换、
  线性签名绘制动画
- **相册体验**：按日期分组的网格（带当日条目计数）、缩略图按压回弹、视频时长角标、信息面板、
  查看器顶栏显示文件名与时间，图片底部显示分辨率与大小、
  系统照片选择器（无需权限）、`READ_MEDIA_VISUAL_USER_SELECTED` 部分授权处理
- **动图播放**：GIF / 动画 WebP 在原生渲染线程上按帧延迟播放并循环，切页或退到后台立即暂停；
  透明图片正确混合，不再出现透明区域的蓝色残留
- **Android 17 适配**：`compileSdk/targetSdk 37`、强制 edge-to-edge、
  预测性返回默认开启、16 KB 页面对齐链接参数、后台音频严格遵守
  （退到后台立即暂停播放，不使用前台服务）、大屏忽略方向限制
- **多语言**：中文（默认）/ English / 日本語 / Deutsch / Русский，
  通过 Android 13+ 的 per-app 语言设置切换（`locales_config.xml`）

---

## 落地页

`docs/` 是一份纯静态的 GitHub Pages 落地页（零构建、零依赖）：

- 简体中文、English、日本語、Deutsch、Русский；可手动切换并记住。
- 轻量静态 HTML、CSS、JavaScript，不要求远程字体或 CDN；支持明暗、跟随系统、键盘及减少动态效果。
- 原创标志与插图，下载指向 GitHub 已发布版本；本地可直接打开 `docs/index.html`。

推送 `docs/` 后由 `.github/workflows/pages.yml` 自动发布。首次使用需在
**Settings → Pages → Build and deployment → Source** 选择 **GitHub Actions**。

在线地址：<https://hotsteel2901.github.io/Hotview/>

---

## 仓库结构

```
crates/
  hotview-core/      # 解码核心：图片(image)、视频(FFmpeg / MediaCodec)、帧与色彩转换
  hotview-render/    # wgpu 渲染器：RGBA 与 YUV(I420/NV12) 着色器、缩放/平移变换
  hotview-desktop/   # egui 桌面应用（缩略图线程池、播放器线程、音频输出）
android/
  rust/           # JNI bridge + 渲染线程（cdylib: libhotview_android.so）
  app/            # Kotlin / Compose 应用
packaging/
  linux/          # .pkg.tar.zst / .deb 打包脚本 + desktop entry + AppStream
  macos/          # .app / .dmg 打包脚本 + Info.plist
  windows/        # NSIS 安装包脚本
  icons/          # 各平台图标（PNG / ICO / 构建 ICNS 用母版）
.github/workflows/
  desktop.yml     # Arch 包 / .deb / macOS DMG / Windows Setup
  android.yml     # release APK（可选 AAB）
  release.yml     # 一键构建全部产物并发布 Release
  pages.yml       # 落地页
```

渲染管线：解码器输出 `MediaFrame`（RGBA 或 YUV 4:2:0），
`hotview-render` 在 GPU 上做 BT.601/709/2020 + 有限/完整范围的色彩矩阵变换，
`fit_transform()` 统一处理 contain 适配与平移钳制，桌面端与 Android 端行为一致。

---

## 桌面端构建

依赖：Rust stable、FFmpeg 开发库、pkg-config；Linux 额外需要 ALSA 开发库。
（只用到 FFmpeg 的 decode / format / swscale / swresample，avfilter 与 avdevice 已关闭。）

```bash
# Linux (Debian/Ubuntu)
sudo apt install pkg-config libavcodec-dev libavformat-dev libavutil-dev \
     libswscale-dev libswresample-dev libasound2-dev

# macOS
brew install ffmpeg pkg-config

# Windows
# 建议使用 MSYS2：pacman -S mingw-w64-x86_64-ffmpeg mingw-w64-x86_64-pkgconf
# 并使用 x86_64-pc-windows-gnu 目标构建：
#   rustup target add x86_64-pc-windows-gnu
#   cargo build --release --target x86_64-pc-windows-gnu

cargo build --release -p hotview-desktop
./target/release/hotview            # 或 hotview <文件/目录>
```

### 打安装包

```bash
# Linux：先 cargo build --release，再按目标发行版打包
sh ./packaging/linux/package.sh arch      # -> dist/hotview-<ver>-1-x86_64.pkg.tar.zst
sh ./packaging/linux/package.sh debian    # -> dist/hotview_<ver>_amd64.deb

# macOS（必须在 macOS 上执行；需要 dylibbundler）
sh ./packaging/macos/package.sh arm64     # -> dist/Hotview-<ver>-arm64.dmg

# Windows（必须在 Windows 上执行；需要 NSIS）
# 先把 hotview.exe + 全部 DLL 放进 dist/windows/app，然后：
makensis -DVERSION=<ver> -DAPPDIR=<绝对路径> -DOUTFILE=<绝对路径> packaging/windows/installer.nsi
```

CI（`.github/workflows/desktop.yml`）会在目标发行版容器里构建 Arch / Debian 包
（保证 ffmpeg 与 glibc ABI 匹配），在 macOS 上生成内置 FFmpeg 的 `.app` + DMG，
在 Windows 上生成按用户安装的 NSIS Setup 与 portable zip。

## Android 构建

本机需要：JDK 17+、Android SDK（platform `android-37.0`、build-tools 36）、
NDK r28c、`cargo-ndk`、Rust 目标 `aarch64-linux-android` 等。

```bash
rustup target add aarch64-linux-android armv7-linux-androideabi x86_64-linux-android
cargo install cargo-ndk

cd android
ANDROID_NDK_HOME=$ANDROID_HOME/ndk/28.2.13676358 ./gradlew :app:assembleDebug
```

不想编译 Rust 时可用 `-PskipRust=true` 只构建 Kotlin 层。
签名：项目使用两个密钥库（release + debug），密码 / 别名 / 密钥密码默认全部为
`hotsteel`。**密钥库永远不会提交到仓库**（`android/keystore/*.jks` 已 gitignore）：

- CI：把两个 jks 做 base64 后放进仓库 Secrets
  （`HOTVIEW_KEYSTORE_BASE64`、`HOTVIEW_DEBUG_KEYSTORE_BASE64`），
  工作流只在 runner 内解码使用；没有密钥时 release 会回退到 debug 签名，
  产物依然可以安装，只是不能上架。
- 本地：设置 `HOTVIEW_KEYSTORE` / `HOTVIEW_DEBUG_KEYSTORE` 环境变量，
  或使用已 gitignore 的 `android/keystore.properties`。
- 细节见 [`android/keystore/README.md`](android/keystore/README.md)。

CI（`.github/workflows/android.yml`）只跑一次 Rust 三 ABI 构建，产出 release APK；
需要 Play Store 包时手动触发并勾选 `build_aab`。
CI 通过 `-PversionCode` / `-PversionName`（也兼容 `HOTVIEW_VERSION_CODE` /
`HOTVIEW_VERSION_NAME` 环境变量）注入提交数版本，保证覆盖升级的 versionCode 递增。

### CI 用量

- `desktop.yml` 与 `android.yml` 只手动触发，普通提交不会构建；
- Android 从 3 个 job（debug APK / release APK / AAB，各编译一遍 Rust）合并为 1 个 job，
  AAB 默认不构建，`cargo-ndk` 二进制与 Rust 缓存复用；
- macOS Intel 构建（10x runner 计费）在手动/Release 运行时可关；
- Linux 包在目标发行版容器里各构建一次（Arch / Debian 13），保证 FFmpeg ABI 正确；
- 所有构建 job 都有 `timeout-minutes` 与 `concurrency`，重复触发会取消旧运行。

## 已知限制

- Android 上 Rust 解码器不认识的图片格式（如 HEIC/AVIF）会回退到系统 `ImageDecoder`，
  再以 RGBA 上屏；桌面端这类格式由 FFmpeg 兜底。
- 桌面端音频输出依赖系统默认设备；没有可用设备时自动回退到墙钟节奏播放。
- 音频解码失败（极端编码或损坏文件）时只静音播放视频，不会中断播放。
- Android 端硬件解码使用 MediaCodec ByteBuffer + flexible YUV；
  极少数仅支持 Surface 输出的编码器可能无法播放（会给出错误提示）。
- APNG（动画 PNG）目前只显示首帧（GIF / 动画 WebP 已支持动图播放）。

## 致谢

- [FFmpeg](https://ffmpeg.org/)（桌面解码）
- [wgpu](https://wgpu.rs/) · [egui](https://github.com/emilk/egui)
- [Haze](https://github.com/chrisbanes/haze)（液态玻璃模糊，Apache-2.0）
- [Jetpack Compose](https://developer.android.com/compose) · Material 3 Expressive
- 悬浮底栏结构参考 [ReSukiSU](https://github.com/ReSukiSU/ReSukiSU) 管理器
  （Apache-2.0）与 miuix 液态玻璃导航栏

## License

Apache License 2.0，详见 [LICENSE](LICENSE)。
