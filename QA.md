# Hotview 1.1.0 工作版：验收与未验证项

基线：GitHub `main` 的 `2e59c971d11f0c2f25f16e7a0039f5f0d1a5a0ad`（tag `10041`，应用版本 1.0.41）。这是独立 checkout 的本地交付，不是已发布版本。未推送、未创建 tag、未部署 Pages。

## 平台和功能

| 路径 | 实际验证 | 未验证 |
| --- | --- | --- |
| Linux amd64 | Debian 13 构建，使用原生 egui 应用运行中文首页、目录网格、JPEG 查看、信息面板、600×520 窄窗及 H.264 视频入口。Xvfb / Mesa llvmpipe，软件 GL。.deb 提取及二进制校对。 | 没有物理 GPU、Wayland 会话、音频输出设备或门户文件选择器测试；非优化 dev 构建，不是正式发布包 |
| Windows x64 / macOS Intel、Apple Silicon / Arch | 保留原项目打包配方及启动器版本传播 | 未交叉编译、未跑对应 CI、未在对应系统安装 |
| Android | Compose XML、图标静态解析及 5 语参数检查；arm64 Rust/JNI `cargo check --locked --target aarch64-linux-android` 通过（未链接） | Gradle wrapper JVM 下载报网络不可达，环境无配置好的 SDK/NDK 或模拟器；没有 APK 或原生截图。未验证 JNI 链接、Gradle/Kotlin 编译、armv7 及 x86_64 |
| GitHub Pages | Debian Chromium 离线 `file://` 从相同 docs 目录测试了 8 组：资源、语言、持久主题、锚点与键盘、5 语 × 320/390/768/1440 宽度、减少动效、官方发布链接、浏览器错误 | 未部署远端；首页插图明确标注原创插图；另附实拍 Linux 桌面截图，不用插图冒充 Android |

## 功能与行为边界

- Rust 中的 RGB ICC 仅静态 RGBA 路线，统一到 8 位 sRGB；不保证多显示器色彩管理、灰度或 CMYK ICC、HDR 色调映射、动画 ICC。保留 EXIF 方向和动画时间。对有透明度的缩放先按 alpha 加权再还原；未缩放像素不被改写。APNG 还是只展示首帧。
- JPEG、PNG、GIF、WebP、BMP、TIFF、ICO、QOI、Farbfeld、PNM、TGA 用测试生成的编码实例往返（不是所有子格式组合）；DDS / EXR / HDR 仍保留原基础解码功能。AVIF/HEIC/JXL/JP2 是桌面 FFmpeg 回退，具体支持取决于安装的库及封装，不笼统标为通过。
- 共享渲染器 headless 测试执行到像素读回，验证 RGBA、透明度、NV12 和同尺寸同/跨布局切换（I420、NV12、NV21）。Android TV、设备驱动、HDR 以及实机音视频不能用这个结果替代。
- 文件尺寸与并发设预算，不等于完整进程沙箱。桌面 FFmpeg 只允许 `file` 协议。桌面前台两线程 + 一个最新待处理请求，丢弃旧队列；不能在任意解码器调用中强制中断。图库缩略图请求 64、结果 8，最多三个 worker，纹理约 96 MiB（不包含驱动、查看器纹理、解码及应用内存）。
- Android 首启不索取整库，相册权限由用户主动触发；外部分享只收 `content://`，最多 100 项，临时 URI 的有效期由提供方决定。位图回退不等于无 GPU 视频播放器；原生媒体控制仍走现有 native Surface 的路径。
- FlClash 的 [prism_ui 项目说明](https://github.com/concord-net/FlClash/blob/main/.agents/project.md) 显示它是 Flutter/Dart 组件；其项目使用 [GPL-3.0](https://github.com/concord-net/FlClash/blob/main/LICENSE)。不把它作为 Compose 依赖，不改 Hotview 的 Apache-2.0，不拷贝它的代码或资源。宽屏采用 [Android 官方 Compose 自适应导航](https://developer.android.com/develop/ui/compose/layouts/adaptive/build-adaptive-navigation) 的栏/轨方案；沿用 [Compose 预测性返回](https://developer.android.com/develop/ui/compose/system/predictive-back-setup) 的现有查看器交互。

## 本地化矩阵

| 语言 | Desktop | Android | Pages |
| --- | --- | --- | --- |
| 简体中文 | 原生运行可见 | 76/76 键静态 | Chromium 已切换 |
| English | 原生启动可见 | 76/76 键静态 | Chromium 已切换 |
| 日本語 / Deutsch / Русский | 保留，新增动效设置各有翻译 | 76/76 键静态 | 各自在 Chromium 切换 |

桌面仍有部分旧命令符号。第三方系统文件选择器依赖平台翻译。未宣称 100% 本地化或所有图标都替换。Android 原有用于播放等的手绘路径未全数重做。

## 复现方式

```sh
python3 tools/check-locales.py
HOTVIEW_REQUIRE_GPU=1 cargo test --locked -p hotview-core -p hotview-render
cargo clippy --locked -p hotview-core -p hotview-render --all-targets -- -D warnings
cargo build --locked -p hotview-desktop
cargo test --locked -p hotview-desktop
cargo run --locked -p hotview-core --example scale_bench
cargo run --locked -p hotview-core --example scale_bench -- input.png input.jpg
```

将同一份 `scale_bench.rs` 放入基线工作树同路径以对照。默认 dev 构建指标仅用于本机同条件对比，不代表硬件加速后的实际 FPS；first 为该进程第一次调用，不清系统文件缓存。没有在实机记录帧时间、耗电、Android 16 KB 页加载、FFmpeg 各版本回放和长时间内存压力。


## 同机对照数据（非优化 dev）

同一 Rust 1.100.1、同一 Debian amd64 环境、同一媒体，基线先测，新版本后测；没有绑核或排除其他进程争用。RGBA 12 次，每种文件 6 次，p95 在该样本数等于最大值。JPEG/PNG 样本均为 4000×3000 的合成梯度。RSS 是基准子进程的峰值，不是常驻内存。

| 路径 | first：旧 → 新 | p50：旧 → 新 | p95：旧 → 新 | 峰值 RSS |
| --- | ---: | ---: | ---: | ---: |
| RGBA 4000×3000 → 1024 | 2115.52 → 2483.83 ms | 2390.05 → 2793.62 ms | 2655.41 → 3955.22 ms | 198,796 → 152,608 KiB（−23.2%） |
| PNG → 420 缩略图 | 3779.07 → 5047.03 ms | 3825.67 → 4436.98 ms | 3983.94 → 5047.03 ms | PNG/JPEG 同进程，见下一行 |
| JPEG → 420 缩略图 | 3744.76 → 4443.55 ms | 3774.05 → 4498.70 ms | 3949.79 → 4574.37 ms | 两格式整段 169,776 → 169,868 KiB |

本轮验证到的是全图缩放峰值下降，而不是单解码路径变快。该环境下三组 p50 都变慢；虚拟列表、NV21 不复制平面和队列预算是独立改进，不能据此换算成 FPS。未做冷盘缓存基准或可复现独占 Release 性能测试。

回归：共享 Rust 8 项，wgpu 5 项（要求适配器可用并执行像素读回）、WGSL 1 项、桌面 1 项；核心与渲染器严格 Clippy 通过。桌面 X11 同时启用信息和胶片条曾把画面压到 2% 缩放，固定胶片条高度后复验可正确适应画布。Android 只进行上述源码/arm64 Rust 类型验证。
