---
sidebar_position: 5
title: Packaging and installation
description: Build the plugin ZIP, install it and remove it.
---

# Packaging and installation

## Build the ZIP

From the root of the Griffon checkout:

```bash
cargo build --release -p my_plugin
sh packaging/build-plugin-zips.sh target/release . target/plugins my_plugin
```

This writes `target/plugins/libmy_plugin.zip`. If you have
[`just`](https://github.com/casey/just), `just package-plugin my_plugin` runs
both commands.

The ZIP must contain exactly two files, at its root:

```text
libmy_plugin.so
libmy_plugin.toml
```

## Rules checked at installation

| Rule | Error if broken |
| --- | --- |
| One `.so` and one `.toml` | *Archive contains multiple shared libraries / TOML manifests* |
| Same name for both files | *The manifest and the library must have the same name* |
| Each file under 256 MiB | *Plugin file is too large* |

Before packaging, also check that:

- `uuid` in `export_plugin!` equals `id` and `uuid` in `[plugin]`;
- every `call`, `load` and table action names a function registered with `.method(...)`.

## Install

1. Open **Settings** › **Extensions**.
2. Click **Select .zip** and choose the ZIP.
3. Click **Install extension** and enter the administrator password.

The plugin appears in **Overview** › *Installed Extensions* and in the sidebar.
Installing a ZIP with the same file names overwrites the installed files.

## Remove

In **Settings** › **Extensions**, click **Delete** next to the plugin and confirm.

## Development without installing

In a development build of Griffon, plugins are read from `.config/griffon` in
the repository. Copy both files there and restart the daemon:

```bash
cp target/release/libmy_plugin.so plugins/my_plugin/libmy_plugin.toml .config/griffon/
```

The GUI reads the manifest each time the plugin page opens: after editing only
the `.toml`, copy it again and reopen the page.
