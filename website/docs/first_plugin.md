---
sidebar_position: 2.5
title: Your first plugin
description: Build, package and install a Griffon plugin that puts a simple UI on top of the find command.
---

# Your first plugin

In about 15 minutes you will build **Permission Audit**, a plugin that runs a
`find` command looking for risky file permissions and shows the result in a
table. The user picks folders and ticks boxes; the plugin builds the command,
runs it and parses its output.

You will produce one file, `libpermission_audit.zip`, and install it from the
Griffon settings.

:::info Before you start
- Ubuntu or Fedora, with Griffon installed and running (see [Installation](./installation.md)).
- An administrator password.
- Internet access.

Copy every command exactly as written. Run them in the same terminal, one block
after the other.
:::

## 1. Install the build tools

On **Ubuntu**:

```bash
sudo apt update && sudo apt install -y git curl build-essential zip unzip
```

On **Fedora**:

```bash
sudo dnf install -y git curl gcc zip unzip
```

Then install Rust (on both systems):

```bash
curl --proto '=https' --tlsv1.2 -sSf https://sh.rustup.rs | sh -s -- -y
. "$HOME/.cargo/env"
```

## 2. Download the Griffon source

A plugin must be built from the **same Griffon version** as the installed
application. This reads the installed version:

```bash
VERSION=$(dpkg-query -W -f='${Version}' griffon 2>/dev/null || rpm -q --qf '%{VERSION}' griffon)
VERSION=${VERSION%%-*}
echo "$VERSION"
```

It must print a version number such as `0.3.6`. If it prints anything else,
Griffon is not installed: install it first.

Download the matching source code:

```bash
cd ~
git clone --depth 1 --branch "v$VERSION" https://github.com/GriffonAV/griffon.git griffon-plugin-dev
cd ~/griffon-plugin-dev
```

## 3. Create the plugin

```bash
cargo new --lib plugins/permission_audit
```

The first `cargo` command downloads the Rust version used by Griffon, which
takes a minute. It ends with:
``Adding `permission_audit` as member of workspace``.

A plugin is made of three files. Create each one by copying its whole block.

**The build settings**, `Cargo.toml`:

```bash
cat > plugins/permission_audit/Cargo.toml <<'EOF'
[package]
name = "permission_audit"
version = "1.0.0"
edition = "2024"

[lib]
crate-type = ["cdylib"]

[dependencies]
plugin_sdk = { workspace = true }
abi_stable = { workspace = true }
serde = { version = "1", features = ["derive"] }
EOF
```

**The logic**, `src/lib.rs`. The `audit` function receives the user's choices,
runs `find` and returns what it found:

```bash
cat > plugins/permission_audit/src/lib.rs <<'EOF'
use plugin_sdk::{PluginRouter, export_plugin};
use serde::{Deserialize, Serialize};
use std::process::Command;

#[derive(Deserialize)]
struct AuditRequest {
    paths: Vec<String>,
    checks: Vec<String>,
}

#[derive(Serialize)]
struct Finding {
    issue: String,
    mode: String,
    owner: String,
    path: String,
}

#[derive(Serialize)]
struct AuditReport {
    command: String,
    total: usize,
    findings: Vec<Finding>,
}

const CHECKS: [(&str, &str, u32, &str); 3] = [
    ("suid", "-4000", 0o4000, "SUID"),
    ("sgid", "-2000", 0o2000, "SGID"),
    ("world_writable", "-0002", 0o0002, "World-writable"),
];

fn audit(request: AuditRequest) -> Result<AuditReport, String> {
    if request.paths.is_empty() {
        return Err("Add at least one folder.".into());
    }
    if let Some(path) = request.paths.iter().find(|path| !path.starts_with('/')) {
        return Err(format!("Not an absolute path: {path}"));
    }
    let checks: Vec<_> = CHECKS
        .iter()
        .filter(|(name, ..)| request.checks.iter().any(|check| check == name))
        .collect();
    if checks.is_empty() {
        return Err("Select at least one check.".into());
    }

    let mut args: Vec<String> = request.paths.clone();
    args.extend(["-xdev", "-type", "f", "("].map(String::from));
    for (index, (_, perm, ..)) in checks.iter().enumerate() {
        if index > 0 {
            args.push("-o".into());
        }
        args.extend(["-perm".to_string(), perm.to_string()]);
    }
    args.extend([")", "-printf", "%m\t%u\t%p\n"].map(String::from));

    let output = Command::new("find")
        .args(&args)
        .output()
        .map_err(|error| format!("Could not run find: {error}"))?;

    let findings: Vec<Finding> = String::from_utf8_lossy(&output.stdout)
        .lines()
        .filter_map(|line| {
            let mut parts = line.splitn(3, '\t');
            let mode = parts.next()?;
            let owner = parts.next()?;
            let path = parts.next()?;
            let bits = u32::from_str_radix(mode, 8).ok()?;
            let issue = checks
                .iter()
                .filter(|(_, _, bit, _)| bits & bit != 0)
                .map(|(.., label)| *label)
                .collect::<Vec<_>>()
                .join(", ");
            Some(Finding {
                issue,
                mode: mode.to_string(),
                owner: owner.to_string(),
                path: path.to_string(),
            })
        })
        .collect();

    if !output.status.success() && findings.is_empty() {
        let error = String::from_utf8_lossy(&output.stderr);
        return Err(format!("find failed: {}", error.lines().next().unwrap_or("unknown error")));
    }

    Ok(AuditReport {
        command: format!("find {}", args.join(" ").replace('\t', "\\t").replace('\n', "\\n")),
        total: findings.len(),
        findings,
    })
}

fn build_router() -> PluginRouter {
    PluginRouter::new().method("audit", audit)
}

export_plugin! {
    meta: PluginMeta {
        name: "Permission Audit",
        uuid: "787d3b9c-6738-4157-beb5-dd471303cb1e",
        author: "Griffon tutorial",
        description: "Finds risky file permissions with find.",
    },
    router: build_router,
}
EOF
```

**The interface**, `libpermission_audit.toml`. Each element with a `field`
fills the argument of the same name in `AuditRequest`; the button calls
`audit`; the result is then available as `audit`:

```bash
cat > plugins/permission_audit/libpermission_audit.toml <<'EOF'
[plugin]
name = "Permission Audit"
id = "787d3b9c-6738-4157-beb5-dd471303cb1e"
uuid = "787d3b9c-6738-4157-beb5-dd471303cb1e"
version = "1.0.0"
author = "Griffon tutorial"
description = "Finds risky file permissions with find."

[[tabs]]
name = "Audit"
title = "Permission audit"

[[tabs.elements]]
type = "paths"
field = "paths"
label = "Folders to audit"
files = false

[[tabs.elements]]
type = "checkboxes"
field = "checks"
label = "Look for"
default = ["suid", "world_writable"]
options = [
  { value = "suid", label = "SUID programs" },
  { value = "sgid", label = "SGID programs" },
  { value = "world_writable", label = "World-writable files" },
]

[[tabs.elements]]
type = "button"
name = "Run audit"
call = "audit"
disabled_if = "!paths"

[[tabs.elements]]
type = "text"
visible_if = "audit"
name = "{{audit.total | number}} risky file(s) found"
variant = "subtitle"

[[tabs.elements]]
type = "text"
visible_if = "audit"
name = "{{audit.command}}"
variant = "caption"

[[tabs.elements]]
type = "table"
visible_if = "audit"
from = "audit.findings"
empty_text = "Nothing risky found."
columns = [
  { key = "issue", label = "Issue" },
  { key = "mode", label = "Mode" },
  { key = "owner", label = "Owner" },
  { key = "path", label = "Path" },
]
EOF
```

## 4. Build and package

```bash
cargo build --release -p permission_audit
sh packaging/build-plugin-zips.sh target/release . target/plugins permission_audit
unzip -l target/plugins/libpermission_audit.zip
```

The build ends with `Finished`, and the last command lists exactly two files:

```text
libpermission_audit.so
libpermission_audit.toml
```

Your plugin is `~/griffon-plugin-dev/target/plugins/libpermission_audit.zip`.

## 5. Install it

1. In Griffon, open **Settings** (icon at the bottom of the left sidebar) and go to **Extensions**.
2. Click **Select .zip** and choose `griffon-plugin-dev/target/plugins/libpermission_audit.zip` in your home folder.
3. Click **Install extension** and enter your administrator password.
4. Open the **Overview** page: **Permission Audit** is listed in *Installed Extensions* and in the left sidebar.

## 6. Try it

1. Click **Permission Audit** in the sidebar.
2. Click **Add folder** and choose `/usr/bin`.
3. Click **Run audit**.

The plugin shows how many files it found, the exact `find` command it ran, and
a table that includes `/usr/bin/passwd` (*SUID*, owner `root`): a normal system
program that runs with root rights.

## What you built

```text
UI (libpermission_audit.toml)          Plugin (src/lib.rs)
  paths  ─┐                              audit(AuditRequest { paths, checks })
  checks ─┴─ Run audit ── { paths, checks } ──▶  runs find, parses its output
  table ◀── audit.findings ◀─────────── Ok(AuditReport { command, total, findings })
  red text under the button ◀────────── Err("Add at least one folder.")
```

- The names in the UI (`paths`, `checks`) are the names of the fields of
  `AuditRequest`. That is the whole contract between the two files.
- `call = "audit"` calls the function registered with `.method("audit", audit)`.
- The returned value is stored under the function name: `{{audit.total}}`, `from = "audit.findings"`.
- An `Err` is shown under the button automatically.
- The `uuid` in `export_plugin!` and in `[plugin]` must be identical.

Next: [Plugin Development](/docs/category/plugin-development) covers every
element, the Rust SDK and packaging rules.

## If something goes wrong

| Problem | Fix |
| --- | --- |
| `cargo: command not found` | Run `. "$HOME/.cargo/env"`, or open a new terminal. |
| `Remote branch v… not found` | `echo "$VERSION"` did not print a version: check that Griffon is installed. |
| The build fails with `error:` | A file was not copied whole. Copy its block again and rebuild. |
| *The manifest and the library must have the same name* | Do not rename the files: both must be `libpermission_audit`. |
| The plugin page shows a list of problems | The `.toml` file was changed: copy its block again, rebuild and reinstall. |
| *Could not run find* | `find` is missing: install `findutils`. |
