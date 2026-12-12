---
sidebar_position: 1
title: Overview
description: What a Griffon plugin is made of and how a call travels through it.
---

# Overview

New to plugins? Start with the tutorial: [Your first plugin](/docs/first_plugin).

## Two files

| File | Written in | Role |
| --- | --- | --- |
| `lib<name>.so` | Rust, with `plugin_sdk` | The logic: functions that take JSON and return JSON. |
| `lib<name>.toml` | TOML | The interface: tabs, inputs, buttons, tables. |

Both files share the same name (`<name>` is the Rust crate name) and are
installed together as one ZIP.

## How a call works

```text
Button "Run audit"  ──▶  GUI  ──▶  daemon  ──▶  runner process  ──▶  audit({ paths, checks })
Table, text        ◀──  result stored as "audit"  ◀──────────────  Ok(...) or Err("message")
```

1. Inputs with a `field` hold the values the user entered.
2. A button with `call = "audit"` sends the fields of its tab as one JSON object.
3. The daemon runs the function in the plugin's runner process.
4. The returned value is stored under the function name (`audit`); text and
   tables that read it update. An error is shown under the button.

## Security

The plugin runs in its own process, with the privileges of the Griffon daemon
(root on an installed system). A separate process is **not a sandbox**: only
install plugins you trust, and validate every value your functions receive.

## Pages

- [Rust SDK](./02-rust-sdk.md): write and register functions.
- [Manifest](./03-manifest.md): build the interface.
- [Element reference](./04-element-reference.md): every element and its options.
- [Packaging and installation](./05-packaging.md): build the ZIP and install it.
- [Advanced manifest](./06-advanced-manifest.md): store and interactions, for custom flows.
