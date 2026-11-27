# 本机代理提示

[English](README.md) | [简体中文](README.zh-CN.md)

为 DeepSeek Harness 增加系统提示中的本机代理说明，并在**设置 → 通用设置**中提供端口设置。

![License: GPL-3.0-only](https://img.shields.io/badge/license-GPL--3.0--only-blue)

## 概述

插件注册一个全局系统提示段 `local-proxy:notice`，告知模型本机可用的 HTTP 代理地址，以及针对单条命令使用代理的方式；同时在**设置 → 通用设置**中注册「本机代理端口」行。

提示段包含：

- 按命令生效的代理环境变量；
- `git -c http.proxy=...`；
- `curl -x` 等工具自带的代理参数；
- 不写入持久化配置、不代理回环地址和本地网络地址的约束。

## 环境要求

- DeepSeek Harness 0.2.3-alpha.2（本插件测试所用版本）。
- 一个正在运行的 HTTP 代理。默认地址为 `http://127.0.0.1:7890`。

插件本身不提供代理服务。

## 安装

1. 克隆仓库：

   ```bash
   git clone https://github.com/liam-hyl/local-proxy-settings.git
   ```

2. 在 DSH 中打开**设置 → 插件 → 添加插件**，选择克隆后的目录。
3. 确认插件已列出并启用。

`cordis.patch.yml` 插入一行加载器配置：

```yaml
- insert:
    - id: local-proxy-settings
      name: '@local/local-proxy-settings'
```

安装后，**设置 → 通用设置**中会出现端口行，无需重启。

## 配置

### 端口

1. 打开**设置 → 通用设置**，找到**本机代理端口**。
2. 输入 1–65535 之间的端口号。
3. 选择**确定**。

插件将端口保存在自身的 Config 中。`host` 和 `port` 是易变（volatile）字段，每次组装提示时重新读取，因此新端口从下一次模型请求开始生效。非法值会在行内提示，且不会被保存。

### 主机

主机默认为 `127.0.0.1`，设置行只修改端口。如需修改主机，在 profile 的 `cordis.patch.yml`（`~/.dsh/profiles/<profile>/cordis.patch.yml`）中覆盖该加载器行：

```yaml
- id: local-proxy-settings
  name: '@local/local-proxy-settings'
  config:
    host: 192.168.1.10
    port: 7890
```

将 `192.168.1.10` 替换为实际代理主机。补丁中的 `config` 会替换该行的完整配置，因此需要同时写出 `host` 和 `port`。

## 提示内容

使用默认地址时，注入的提示段为：

```text
## Local network proxy

This machine can reach outbound networks through a local proxy at http://127.0.0.1:7890. When a direct request is blocked, times out, or downloads slowly (package installs, git, curl, model or dataset downloads), route it through the proxy:
- Any command: add the variables for that command only, e.g. `https_proxy=http://127.0.0.1:7890 http_proxy=http://127.0.0.1:7890 curl -fsSL https://example.com`.
- Git: `git -c http.proxy=http://127.0.0.1:7890 clone <url>`, or use the same environment variables.
- Tools with their own proxy flag: pass `-x http://127.0.0.1:7890` (curl) or the equivalent instead of relying on the environment.

Keep proxy settings per command; do not add them to shell profiles or persistent configuration, and do not proxy loopback or local-network addresses.
```

提示段只注册一次，对每个会话中的所有代理和子代理生效。

## 行为与限制

- 插件只注入提示文字；不启动、停止或检测代理，也不修改环境变量、shell 配置或工具设置。
- 提示段全局生效，每次模型请求（包括子代理请求）都会附加这段文字。
- 插件不验证模型是否遵守提示，也无法观察请求是否实际经过代理。
- 提示只提供 HTTP 代理地址，不包含 SOCKS 代理、代理认证或 PAC 文件的说明。
- 端口行以 `auto: false` 注册，不会出现在自动生成的插件设置页中。
- 停用该插件后，提示段和端口行从后续使用中移除。

## 文件

| 文件 | 用途 |
|---|---|
| `index.js` | Host 端插件：全局提示段与 Config 定义 |
| `client.js` | Web UI：设置 → 通用设置 中的端口行 |
| `cordis.patch.yml` | 插件包插入的加载器行 |
| `locale/en.json`、`locale/zh.json` | 插件标题与描述 |
| `icon.svg` | 插件图标 |
| `README.md` | 英文 README |
| `README.zh-CN.md` | 中文 README |
| `LICENSE` | GNU GPL v3.0 许可证全文 |

## 许可证

Copyright (C) 2026 liam-hyl。

本项目使用 GNU 通用公共许可证第 3 版（仅限第 3 版）。见 [LICENSE](LICENSE)。
