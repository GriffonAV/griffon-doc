---
sidebar_position: 2
title: Rust SDK
description: Write plugin functions with plugin_sdk and export them.
---

# Rust SDK

## Crate setup

Create the crate inside a Griffon checkout of the **same version as the
installed application**, so it uses the same `plugin_sdk`:

```bash
cargo new --lib plugins/my_plugin
```

```toml title="plugins/my_plugin/Cargo.toml"
[package]
name = "my_plugin"
version = "1.0.0"
edition = "2024"

[lib]
crate-type = ["cdylib"]

[dependencies]
plugin_sdk = { workspace = true }
abi_stable = { workspace = true }
serde = { version = "1", features = ["derive"] }
```

`abi_stable` is required by the `export_plugin!` macro.

## A function

A function takes one argument that can be deserialized and returns
`Result<T, String>` where `T` can be serialized:

```rust
use plugin_sdk::{PluginRouter, export_plugin};
use serde::{Deserialize, Serialize};

#[derive(Deserialize)]
struct HashRequest {
    path: String,
    #[serde(default)]
    algorithm: String,
}

#[derive(Serialize)]
struct HashResult {
    digest: String,
}

fn hash(request: HashRequest) -> Result<HashResult, String> {
    if !request.path.starts_with('/') {
        return Err("Choose a file.".into());
    }
    Ok(HashResult { digest: "…".into() })
}

fn build_router() -> PluginRouter {
    PluginRouter::new().method("hash", hash)
}

export_plugin! {
    meta: PluginMeta {
        name: "My Plugin",
        uuid: "00000000-0000-4000-8000-000000000000",
        author: "Me",
        description: "What it does.",
    },
    router: build_router,
}
```

- `.method("hash", hash)` registers the function under the name used by `call = "hash"` in the manifest.
- `uuid` must be a unique UUID (`uuidgen` prints one) and must equal `id` and `uuid` in the manifest.

## Arguments

A button sends **all the fields of its tab** as one JSON object.

| Rule | Why |
| --- | --- |
| Name struct fields like the manifest `field`s. | `field = "path"` fills `path`. |
| Add `#[serde(default)]` to optional fields. | A field missing from the tab would make the call fail with `invalid params`. |
| Do not use `#[serde(deny_unknown_fields)]`. | Other fields of the same tab are sent too. |
| A function without arguments takes `plugin_sdk::params::NoParams`. | It accepts any input. |

Value types sent by the interface:

| Element | Rust type |
| --- | --- |
| `input`, `select` | `String` |
| `input` with `input_type = "number"` | `Option<f64>` (empty input sends `null`) |
| `checkbox`, `switch` | `bool` |
| `checkboxes`, `paths` | `Vec<String>` |
| table action (`send = "items"`) | `Vec<String>` |

## Results and errors

- `Ok(value)`: the value is stored under the function name; the manifest reads it as `{{hash.digest}}`.
- `Err(message)`: the message is shown in red under the button that made the call. Write it for the user.
- For a table action, return a `processed: Vec<String>` field listing the handled keys: those rows are removed from the table.

## Initialization

`on_init` runs once when the plugin is loaded. A panic there makes loading fail.

```rust
export_plugin! {
    meta: PluginMeta { /* … */ },
    router: build_router,
    on_init: || { /* prepare caches, check a binary exists… */ },
}
```

## Running a command-line tool

- Use `std::process::Command` with `.args(...)`; never build a shell command string.
- Validate every value before passing it: absolute paths only, no value starting with `-`.
- Check the exit status and return the first line of `stderr` as the error.

## Testing

Functions are plain Rust: test them directly.

```rust
#[test]
fn rejects_a_relative_path() {
    let error = hash(HashRequest { path: "a.txt".into(), algorithm: String::new() }).err();
    assert_eq!(error.as_deref(), Some("Choose a file."));
}
```

```bash
cargo test -p my_plugin
```
