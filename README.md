# Local proxy notice

[English](README.md) | [简体中文](README.zh-CN.md)

A DeepSeek Harness plugin that adds a local proxy section to the system prompt and a port setting to **Settings → General**.

![License: GPL-3.0-only](https://img.shields.io/badge/license-GPL--3.0--only-blue)

## Overview

The plugin registers one global system-prompt section, `local-proxy:notice`, that tells the model which local HTTP proxy is available and how to use it for a single command. It also registers a **Local proxy port** row in **Settings → General**.

The section covers:

- per-command proxy environment variables;
- `git -c http.proxy=...`;
- tool-specific flags such as `curl -x`;
- the requirement to keep proxy settings per command and not proxy loopback or local-network addresses.

## Requirements

- DeepSeek Harness 0.2.3-alpha.2 (the version this package was tested with).
- A running HTTP proxy. The default address is `http://127.0.0.1:7890`.

The plugin does not provide a proxy.

## Installation

1. Clone the repository:

   ```bash
   git clone https://github.com/liam-hyl/local-proxy-settings.git
   ```

2. In DSH, open **Settings → Plugins → Add plugin** and select the cloned directory.
3. Confirm that the bundle is listed and enabled.

`cordis.patch.yml` inserts one loader row:

```yaml
- insert:
    - id: local-proxy-settings
      name: '@local/local-proxy-settings'
```

The port row appears in **Settings → General** after installation. No restart is required.

## Configuration

### Port

1. Open **Settings → General** and locate **Local proxy port**.
2. Enter a value from 1 to 65535.
3. Select **Save**.

The plugin stores the value in its Config. The `host` and `port` fields are volatile and are re-read each time a prompt is assembled, so a saved port applies from the next model request. An invalid value is rejected inline and is not saved.

### Host

The host defaults to `127.0.0.1`. The settings row edits the port only. To change the host, override the loader row in the profile patch `~/.dsh/profiles/<profile>/cordis.patch.yml`:

```yaml
- id: local-proxy-settings
  name: '@local/local-proxy-settings'
  config:
    host: 192.168.1.10
    port: 7890
```

Replace `192.168.1.10` with the proxy host. A patch override replaces the complete `config` for the row, so specify both `host` and `port`.

## Prompt section

With the default address, the injected section is:

```text
## Local network proxy

This machine can reach outbound networks through a local proxy at http://127.0.0.1:7890. When a direct request is blocked, times out, or downloads slowly (package installs, git, curl, model or dataset downloads), route it through the proxy:
- Any command: add the variables for that command only, e.g. `https_proxy=http://127.0.0.1:7890 http_proxy=http://127.0.0.1:7890 curl -fsSL https://example.com`.
- Git: `git -c http.proxy=http://127.0.0.1:7890 clone <url>`, or use the same environment variables.
- Tools with their own proxy flag: pass `-x http://127.0.0.1:7890` (curl) or the equivalent instead of relying on the environment.

Keep proxy settings per command; do not add them to shell profiles or persistent configuration, and do not proxy loopback or local-network addresses.
```

The section is registered once and applies to every agent and subagent in every session.

## Behavior and limits

- The plugin only injects prompt text. It does not start, stop, or test a proxy, and it does not modify environment variables, shell profiles, or tool settings.
- The section is global. It adds prompt text to every model request, including requests from subagents.
- The plugin does not verify that the model follows the section, and it cannot observe whether a request used the proxy.
- The prompt provides an HTTP proxy URL only; it does not describe SOCKS proxies, proxy authentication, or PAC files.
- The settings row is registered with `auto: false`, so it does not appear on an automatically generated plugin settings page.
- Disabling the plugin removes the prompt section and the settings row from subsequent use.

## Files

| File | Purpose |
|---|---|
| `index.js` | Host plugin: global prompt section and Config schema |
| `client.js` | Web UI: port row in Settings → General |
| `cordis.patch.yml` | Loader row inserted by the bundle |
| `locale/en.json`, `locale/zh.json` | Plugin title and description |
| `icon.svg` | Plugin icon |
| `README.md` | English README |
| `README.zh-CN.md` | Chinese README |
| `LICENSE` | GNU GPL v3.0 license text |

## License

Copyright (C) 2026 liam-hyl.

Licensed under the GNU General Public License, version 3 only. See [LICENSE](LICENSE).
