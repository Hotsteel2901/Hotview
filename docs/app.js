"use strict";
const translations = {
  "en": {
    "access.skip": "Skip to content",
    "nav.features": "Features",
    "nav.formats": "Formats",
    "nav.download": "Download",
    "theme.auto": "System theme",
    "hero.kicker": "LOCAL MEDIA VIEWER",
    "hero.newline": "Your photos and videos. Right here.",
    "hero.newdesc": "Open a folder on your desktop or pick a few shots on your phone. Hotview reads and plays your media locally, with a shared Rust core.",
    "hero.download": "Download now",
    "hero.source": "View on GitHub",
    "art.caption": "Original illustration",
    "features.title": "Why Hotview",
    "f1.title": "Rust decoding core",
    "f1.desc": "The image crate covers common formats; FFmpeg backs AVIF / HEIC / JPEG XL. Desktop and Android share the same frame and colour pipeline.",
    "f3.title": "Hardware decoding + real audio",
    "f3.desc": "Android uses MediaCodec video/audio plus lock-free AAudio output; desktop uses FFmpeg + swresample + cpal. The audio clock drives A/V sync.",
    "f4.title": "Material 3 Expressive",
    "f4.desc": "Dynamic colors, responsive navigation and expressive motion on Android.",
    "f6.title": "Local · private · open",
    "f6.desc": "No network, no uploads. Android supports the system photo picker and partial access; the whole project is Apache-2.0.",
    "formats.title": "Broad format support",
    "formats.note": "GIF and animated WebP play in the viewer. APNG displays its first frame. Additional formats depend on available decoders.",
    "download.title": "Download Hotview",
    "downloads.note": "See the latest published release for installers and platform notes.",
    "downloads.cta": "Open latest release on GitHub",
    "footer.issues": "Report an issue",
    "page.title": "Hotview · Photo & video viewer with a pure Rust core",
    "page.desc": "Hotview — a photo & video viewer powered by a pure Rust core, on desktop and Android 17.",
    "theme.light": "Light theme",
    "theme.dark": "Dark theme",
    "access.language": "Language",
    "access.sections": "Sections",
    "access.formats": "Image formats",
    "gallery.caption": "Hotview running on Linux. Simplified Chinese interface with sample media."
  },
  "zh": {
    "access.skip": "跳到正文",
    "nav.features": "功能",
    "nav.formats": "格式",
    "nav.download": "下载",
    "theme.auto": "跟随系统",
    "hero.kicker": "本地媒体查看器",
    "hero.newline": "照片和视频，留在你的设备上。",
    "hero.newdesc": "在电脑上打开文件夹，或在手机上选几张照片。Hotview 用同一套 Rust 核心在本机读取和播放。",
    "hero.download": "立即下载",
    "hero.source": "在 GitHub 上查看",
    "art.caption": "原创插图",
    "features.title": "为什么是 Hotview",
    "f1.title": "Rust 解码核心",
    "f1.desc": "image crate 覆盖常见图片格式，FFmpeg 兜底 AVIF / HEIC / JPEG XL；桌面与 Android 共用同一套帧与色彩管线。",
    "f3.title": "硬件解码 + 真声音",
    "f3.desc": "Android 走 MediaCodec 视频/音频与 AAudio 无锁输出；桌面走 FFmpeg + swresample + cpal。音频时钟做音画同步。",
    "f4.title": "Material 3 Expressive",
    "f4.desc": "Android 上的动态取色、自适应导航与灵动过渡。",
    "f6.title": "本地 · 隐私 · 开源",
    "f6.desc": "不联网、不上传。Android 支持系统照片选择器与部分授权，仓库以 Apache-2.0 完全开放。",
    "formats.title": "格式广泛支持",
    "formats.note": "GIF 和动画 WebP 可播放。APNG 显示首帧。其他格式能否打开，取决于可用解码器。",
    "download.title": "下载 Hotview",
    "downloads.note": "查看最新已发布版本的安装包和平台说明。",
    "downloads.cta": "在 GitHub 打开最新发布",
    "footer.issues": "报告问题",
    "page.title": "Hotview · 纯 Rust 照片与视频查看器",
    "page.desc": "Hotview —— 一颗 Rust 核心驱动的照片与视频查看器，桌面三端与 Android 17 同源。",
    "theme.light": "浅色主题",
    "theme.dark": "深色主题",
    "access.language": "语言",
    "access.sections": "章节",
    "access.formats": "图片格式",
    "gallery.caption": "Hotview 在 Linux 运行的实拍截图。界面为简体中文，画面为测试素材。"
  },
  "ja": {
    "access.skip": "コンテンツへ移動",
    "nav.features": "機能",
    "nav.formats": "形式",
    "nav.download": "ダウンロード",
    "theme.auto": "システムテーマ",
    "hero.kicker": "ローカルメディアビューア",
    "hero.newline": "写真も動画も、この端末で。",
    "hero.newdesc": "PC でフォルダーを開くか、スマートフォンで写真を選択。共通の Rust コアでローカル再生します。",
    "hero.download": "ダウンロード",
    "hero.source": "GitHub で見る",
    "art.caption": "オリジナルイラスト",
    "features.title": "Hotview の理由",
    "f1.title": "Rust デコードコア",
    "f1.desc": "image crate が一般的な形式を担当し、AVIF / HEIC / JPEG XL は FFmpeg が補完。デスクトップと Android で同じフレーム・色パイプラインを共有します。",
    "f3.title": "ハードウェアデコードと本物の音",
    "f3.desc": "Android は MediaCodec と AAudio のロックフリー出力、デスクトップは FFmpeg + swresample + cpal。音声クロックで A/V 同期します。",
    "f4.title": "Material 3 Expressive",
    "f4.desc": "Android の動的配色、適応型ナビゲーション、表現豊かな動き。",
    "f6.title": "ローカル・プライベート・オープン",
    "f6.desc": "通信もアップロードもしません。Android はフォトピッカーと部分アクセスに対応、プロジェクトは Apache-2.0 です。",
    "formats.title": "幅広いフォーマット対応",
    "formats.note": "GIF とアニメーション WebP を再生します。APNG は先頭フレームのみ。追加形式はデコーダーに依存します。",
    "download.title": "Hotview をダウンロード",
    "downloads.note": "インストーラーと対応環境は公開済みの最新版を参照してください。",
    "downloads.cta": "GitHub で最新リリースを開く",
    "footer.issues": "問題を報告",
    "page.title": "Hotview · 純 Rust の写真・動画ビューア",
    "page.desc": "Hotview — Rust コアで動く写真・動画ビューア。デスクトップと Android 17 に対応。",
    "theme.light": "ライトテーマ",
    "theme.dark": "ダークテーマ",
    "access.language": "言語",
    "access.sections": "セクション",
    "access.formats": "画像形式",
    "gallery.caption": "Linux で起動した Hotview。簡体字中国語の画面とサンプル素材です。"
  },
  "de": {
    "access.skip": "Zum Inhalt",
    "nav.features": "Funktionen",
    "nav.formats": "Formate",
    "nav.download": "Download",
    "theme.auto": "Systemdesign",
    "hero.kicker": "LOKALER MEDIENBETRACHTER",
    "hero.newline": "Deine Fotos und Videos. Direkt hier.",
    "hero.newdesc": "Öffne einen Ordner am Rechner oder wähle Bilder am Handy. Hotview liest und spielt Medien lokal mit einem gemeinsamen Rust-Kern ab.",
    "hero.download": "Jetzt herunterladen",
    "hero.source": "Auf GitHub ansehen",
    "art.caption": "Eigene Illustration",
    "features.title": "Warum Hotview",
    "f1.title": "Rust-Dekodierkern",
    "f1.desc": "Die image-Crate deckt gängige Formate ab, FFmpeg übernimmt AVIF / HEIC / JPEG XL. Desktop und Android teilen dieselbe Frame- und Farbpipeline.",
    "f3.title": "Hardware-Dekodierung + echter Ton",
    "f3.desc": "Android nutzt MediaCodec für Video/Audio und lockere AAudio-Ausgabe; Desktop nutzt FFmpeg + swresample + cpal. Die Audiouhr steuert die A/V-Synchronisation.",
    "f4.title": "Material 3 Expressive",
    "f4.desc": "Dynamische Farben, adaptive Navigation und ausdrucksstarke Bewegung auf Android.",
    "f6.title": "Lokal · privat · offen",
    "f6.desc": "Kein Netzwerk, keine Uploads. Android unterstützt den System-Fotopicker und Teilzugriff; das Projekt ist Apache-2.0.",
    "formats.title": "Breite Formatunterstützung",
    "formats.note": "GIF und animiertes WebP werden abgespielt. APNG zeigt das erste Bild. Weitere Formate hängen vom Decoder ab.",
    "download.title": "Hotview herunterladen",
    "downloads.note": "Installationsdateien und Plattformhinweise gibt es in der neuesten Veröffentlichung.",
    "downloads.cta": "Neuesten Release auf GitHub öffnen",
    "footer.issues": "Problem melden",
    "page.title": "Hotview · Foto- und Videobetrachter mit reinem Rust-Kern",
    "page.desc": "Hotview — ein Foto- und Videobetrachter mit reinem Rust-Kern, für Desktop und Android 17.",
    "theme.light": "Helles Design",
    "theme.dark": "Dunkles Design",
    "access.language": "Sprache",
    "access.sections": "Abschnitte",
    "access.formats": "Bildformate",
    "gallery.caption": "Hotview unter Linux: vereinfachtes Chinesisch und Beispieldateien."
  },
  "ru": {
    "access.skip": "К содержанию",
    "nav.features": "Возможности",
    "nav.formats": "Форматы",
    "nav.download": "Скачать",
    "theme.auto": "Системная тема",
    "hero.kicker": "ЛОКАЛЬНЫЙ МЕДИАПРОСМОТР",
    "hero.newline": "Ваши фото и видео. Прямо здесь.",
    "hero.newdesc": "Откройте папку на компьютере или выберите фото на телефоне. Hotview воспроизводит медиа локально через общее ядро Rust.",
    "hero.download": "Скачать",
    "hero.source": "Открыть на GitHub",
    "art.caption": "Авторская иллюстрация",
    "features.title": "Почему Hotview",
    "f1.title": "Ядро декодирования на Rust",
    "f1.desc": "Крейт image покрывает популярные форматы, FFmpeg берёт на себя AVIF / HEIC / JPEG XL. Компьютер и Android используют один конвейер кадров и цвета.",
    "f3.title": "Аппаратное декодирование и настоящий звук",
    "f3.desc": "На Android — MediaCodec для видео/аудио и вывод AAudio без блокировок; на компьютере — FFmpeg + swresample + cpal. Аудиочасы задают синхронизацию.",
    "f4.title": "Material 3 Expressive",
    "f4.desc": "Динамические цвета, адаптивная навигация и выразительная анимация в Android.",
    "f6.title": "Локально · приватно · открыто",
    "f6.desc": "Без сети и загрузок. Android поддерживает системный выбор фото и частичный доступ, проект полностью открыт под Apache-2.0.",
    "formats.title": "Широкая поддержка форматов",
    "formats.note": "GIF и анимированный WebP воспроизводятся. У APNG отображается первый кадр. Дополнительные форматы зависят от декодеров.",
    "download.title": "Скачать Hotview",
    "downloads.note": "Установщики и примечания к платформам доступны в последнем опубликованном выпуске.",
    "downloads.cta": "Открыть последний выпуск на GitHub",
    "footer.issues": "Сообщить о проблеме",
    "page.title": "Hotview · просмотрщик фото и видео на чистом Rust",
    "page.desc": "Hotview — просмотрщик фото и видео с ядром на чистом Rust, для компьютеров и Android 17.",
    "theme.light": "Светлая тема",
    "theme.dark": "Тёмная тема",
    "access.language": "Язык",
    "access.sections": "Разделы",
    "access.formats": "Форматы изображений",
    "gallery.caption": "Hotview в Linux: интерфейс на упрощённом китайском и примеры медиа."
  }
};

const root = document.documentElement;
const language = document.querySelector('#language');
const theme = document.querySelector('#theme');
const modes = ['auto', 'light', 'dark'];
function read(key) { try { return localStorage.getItem(key); } catch { return null; } }
function write(key, value) { try { localStorage.setItem(key, value); } catch {} }
let mode = read('hotview.theme');
if (!modes.includes(mode)) mode = 'auto';

function translate(code) {
  const strings = translations[code];
  root.lang = code === 'zh' ? 'zh-CN' : code;
  language.value = code;
  document.title = strings['page.title'];
  document.querySelector('meta[name="description"]').content = strings['page.desc'];
  for (const el of document.querySelectorAll('[data-i18n]')) el.textContent = strings[el.dataset.i18n];
  const aria = {'#language':'access.language','nav':'access.sections','.format-plate ul':'access.formats'};
  for (const [selector,key] of Object.entries(aria)) document.querySelector(selector).setAttribute('aria-label', strings[key]);
  theme.textContent = strings['theme.' + mode];
}

const stored = read('hotview.lang');
const detected = (navigator.languages || [navigator.language]).map(x => x.split('-')[0]).find(x => Object.hasOwn(translations, x));
if (mode !== 'auto') root.dataset.theme = mode;
translate(Object.hasOwn(translations, stored) ? stored : detected || 'en');
language.addEventListener('change', () => {
  write('hotview.lang', language.value);
  translate(language.value);
});
theme.addEventListener('click', () => {
  mode = modes[(modes.indexOf(mode) + 1) % modes.length];
  if (mode === 'auto') delete root.dataset.theme;
  else root.dataset.theme = mode;
  write('hotview.theme', mode);
  theme.textContent = translations[language.value]['theme.' + mode];
});
