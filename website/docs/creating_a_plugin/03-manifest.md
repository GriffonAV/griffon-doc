---
sidebar_position: 3
title: Manifest
description: Build a plugin interface with tabs, fields, calls and tables.
---

# Manifest

The manifest is `lib<name>.toml`, next to `Cargo.toml`. Every element is
listed in the [element reference](./04-element-reference.md).

## Identity

```toml
[plugin]
name = "My Plugin"
id = "00000000-0000-4000-8000-000000000000"
uuid = "00000000-0000-4000-8000-000000000000"
version = "1.0.0"
author = "Me"
description = "What it does."
```

All keys are required. `id` and `uuid` are the same UUID as in `export_plugin!`.

## Tabs and elements

```toml
[[tabs]]
name = "Scan"
title = "Scan files"

[[tabs.elements]]
type = "text"
name = "Choose what to scan."
```

- `name` is the tab label; `title` (optional) is shown as a heading.
- Elements are shown in order. Containers (`row`, `column`, `group`) take inline `children`:

```toml
[[tabs.elements]]
type = "row"
gap = "md"
children = [
  { type = "checkbox", field = "recursive", label = "Recursive" },
  { type = "checkbox", field = "archives", label = "Open archives" },
]
```

## Fields

`field` stores what the user enters, under that name:

```toml
[[tabs.elements]]
type = "input"
field = "target"
label = "Target"
default = "127.0.0.1"
```

- Field names are plain names (`target`, `max_depth`) and unique in the plugin.
- Without `default`: inputs and selects start empty (a select starts on its first option), checkboxes and switches unchecked, `checkboxes` and `paths` with an empty list.

## Calling a function

```toml
[[tabs.elements]]
type = "button"
name = "Scan"
call = "scan"
disabled_if = "!target"
```

- The button sends every field of **its tab** as one object: `{ "target": "127.0.0.1", "recursive": true, … }`.
- `with` adds or overrides values for this button only:

```toml
[[tabs.elements]]
type = "button"
name = "Quick scan"
call = "scan"
with = { recursive = false, profile = "quick" }
```

- The result is stored under the function name: `scan`.
- If the function returns `Err`, the message appears under the button. It is cleared on the next click.

## Showing results

Text, badges, cards and table messages accept templates:

```toml
[[tabs.elements]]
type = "text"
visible_if = "scan"
name = "{{scan.total | number}} files in {{scan.duration_ms | duration}}"
```

| Format | Input | Output |
| --- | --- | --- |
| `number` | `12345` | `12,345` |
| `bytes` | `1536` | `1.5 KB` |
| `duration` | milliseconds | `1.2 s` |
| `datetime` | epoch milliseconds or RFC 3339 | local date and time |

A table reads a list from a result:

```toml
[[tabs.elements]]
type = "table"
from = "scan.findings"
columns = [
  { key = "path", label = "Path" },
  { key = "size", label = "Size", format = "bytes" },
]
```

## Conditions

`visible_if` hides an element; `disabled_if` disables it.

| Condition | True when |
| --- | --- |
| `scan` | `scan` has a value (a non-empty list, non-zero number, non-empty text…) |
| `!target` | `target` is empty |
| `mode == custom` | `mode` equals `custom` (also `!=`, `>`, `<`, `>=`, `<=`) |

## Loading data when the plugin opens

`load` calls a function when the plugin page opens, and again after every
call made from the same tab:

```toml
[[tabs.elements]]
type = "table"
load = "list_history"
from = "list_history.entries"
columns = [{ key = "target", label = "Target" }]
```

## Acting on selected rows

With `key` and `actions`, table rows get checkboxes and each action becomes a
button under the table:

```toml
[[tabs.elements]]
type = "table"
load = "q_list"
from = "q_list.items"
key = "file_name"
columns = [{ key = "original_path", label = "Original path" }]
actions = [
  { name = "Restore", call = "q_restore", send = "file_names", confirmation = "Restore {{selection.count}} file(s)?" },
  { name = "Delete", call = "q_delete", send = "file_names", irreversible = true },
]
```

- `key` is the column that identifies a row; it does not have to be displayed.
- An action sends the tab's fields plus `send` = the list of selected keys (as text).
- After the call: rows listed in the result's `processed` list are removed, the selection is cleared, and `load` functions of the tab run again.
- `confirmation` asks before running; `irreversible = true` marks it as destructive.

## Problems

Mistakes are listed at the top of the plugin page: unknown element, field used
twice, a field named like a function, unknown format, invalid condition…
The names `errors` and `selection` are reserved.
