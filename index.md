# InRegion — 五端全原生远控、AI 会话控制台与防风控网络工具箱

*Always where the policy says you should be.* · 永远身处政策允许之地。

[官网主页](https://inregion.workova.top/) · [下载中心](https://inregion.workova.top/#download) · [上手指南](https://inregion.workova.top/guides/getting-started/) · [AI Skills](https://inregion.workova.top/#skills)

## 一句话概述

InRegion 是一款覆盖 **macOS、iOS / iPadOS、Windows、Android 与 HarmonyOS NEXT** 的五端全原生一体化客户端，底层共用同一套 **Rust 核心引擎与统一控制面**，把日常使用 AI 与跨设备协作绕不开的能力收进同一个应用：

- **全端远程控制**：QUIC BBR + TLS 1.3 mTLS + TCP 回退 + NAT 打洞 + WOL；20 轮位承诺 6 位动态配对码与精准防反控；桌面 HiDPI 虚拟屏、隐私黑屏自动回锁、断点续传文件管理、PTY/ConPTY 远程终端、防回环剪贴板、虚拟摄像头与虚拟麦克风。
- **AI 会话控制台（Surfaces）**：跨五端实时操控本机与 Windows WSL 中的 **Codex**、**Claude Code**、**Antigravity** 及标准 **ACP** 编程会话，同步推理过程、代码补丁、终端输出与额度，支持追问、模型/强度切换、会话交接（Handoff）、端侧语音输入与审批。
- **智能网络代理与分流**：自研 Rust 代理内核 `InRegionProxyEngine`，支持 SS2022、VMess、VLESS（Reality / Vision）、Trojan、Hysteria2、TUIC、SOCKS5 / HTTP 与内置 Tailscale / Headscale；受保护 AI 规则支持防泄漏固定出口（节点缺失时阻断绝不降级直连）；iOS 扩展走独立 `TunnelFFI` 严守 `< 35 MiB` 内存红线。
- **系统级定位模拟**：地图中央固定大头针、十进制经纬度双向同步、中心点缩放、收藏与历史、离线城市检索；五端原生定位保持。
- **Claude 防风控体检与清理**：一键体检出口地区稳定性、定位与时区一致性及 CLI 环境；Mac 端分类扫描并安全移至废纸篓清理缓存、日志、Cookie 与设备标识，不碰项目文件与 MCP 配置。
- **零后端端到端加密同步**：无账号、无开发者后端；纯 Apple 走你自己的 iCloud，跨五端走你自己的 OneDrive / Google Drive（鸿蒙隐藏 Google Drive）或 P2P 直传，离机前统一经 `zstd + AES-256-GCM` 加密。

## 技术规格

- **支持系统**：macOS 26+（Apple Silicon）、iOS / iPadOS 26+、Windows 10 2004 / 11（x64）、Android 8.0+（ARM64）、HarmonyOS NEXT 5.0+（ARM64）。
- **三层单源架构**：L1 唯一 Rust 工作区（`AppCore` / `ProxyEngine` / `RemoteEngine` / `FilterCore` / `SyncCore` / `Surfaces` / `Catalog` / `NetCommon`）· L2 UniFFI 0.29 + 零拷贝 C ABI + 无状态系统驱动 · L3 五端纯原生界面（SwiftUI / WinUI 3 / Jetpack Compose / ArkUI）。
- **默认远控端口**：TCP & UDP `59420`，局域网 Bonjour 服务类型 `_inregion-remote._tcp`，ALPN `inregion-remote/1`。
- **高敏数据边界**：私钥、登录密码、远控信任名单、Tailscale AuthKey、AppLock、生物识别、当前 GPS、AI 会话记录与本机清理记录严格留在本地，永不参与同步。

## 常见问题

### 出门在外远程控制电脑，还需要另外安装 Tailscale App 吗？
不需要。InRegion 五端已内置唯一一套 Tailscale / Headscale 互联引擎（`tsnet`），远程控制、跨端同步与代理分流共用同一组网状态，无需额外安装独立客户端。

### Windows、Android 和 HarmonyOS 与 Apple 端的功能有区别吗？
核心业务全部由同一套 Rust 核心引擎驱动，桌面端（Windows 对齐 macOS）与移动端（Android / HarmonyOS 对齐 iOS）保持交互一致。仅平台专属生态按系统适配（例如非 Apple 端不展示 iCloud，鸿蒙隐藏 Google Drive）。

### 开启「系统级定位模拟」后，出口 IP 也会改变吗？
不会。定位模拟改变系统 GPS 信号，出口 IP 由网络代理决定。防风控应先在「网络 → 分流」绑定稳定固定节点，再在「定位」页将坐标对齐到相同城市，最后跑一次「Claude 环境体检」核对。

### 远程桌面画面、密码或订阅配置会经过开发者服务器吗？
不会。InRegion 没有账号系统也没有开发者后端。远控流量经 TLS 1.3 mTLS 在设备间直连（或经你自己的 Tailscale）；跨端同步在离机前统一用 `zstd + AES-256-GCM` 加密，存放在你自己名下的云盘或走局域网 P2P 直传。

### 为什么 iPhone / iPad 无线安装后打不开或提示受限？
请使用 Safari 打开下载页点击「一键无线安装 / 更新」；安装前开启「设置 → 隐私与安全性 → 开发者模式」，首次打开若提示受限，前往「设置 → 通用 → VPN 与设备管理」信任证书。
