---
sidebar_position: 4
title: Element reference
description: Every manifest element and its options.
---

# Element reference

All elements accept `id` (optional, unique), `visible_if` and `disabled_if`.
Text options marked *template* accept `{{path | format}}`.

## Inputs

These elements accept `field` and `default` (see [Fields](./03-manifest.md#fields)).

### input

```toml
{ type = "input", field = "target", label = "Target", placeholder = "127.0.0.1" }
```

| Option | Values |
| --- | --- |
| `label`, `placeholder`, `description` | text |
| `input_type` | `text` (default), `number`, `password`, `email`, `url`, `search` |

### select

```toml
{ type = "select", field = "mode", label = "Mode", options = [{ value = "fast", label = "Fast" }, { value = "deep", label = "Deep" }] }
```

| Option | Values |
| --- | --- |
| `options` | list of `{ value, label }` |
| `label`, `placeholder`, `description` | text |

### checkbox / switch

```toml
{ type = "checkbox", field = "recursive", label = "Recursive scan" }
{ type = "switch", field = "dry_run", label = "Dry run", default = true }
```

| Option | Values |
| --- | --- |
| `label`, `description` | text |

### checkboxes

Several choices stored as one list.

```toml
{ type = "checkboxes", field = "checks", label = "Look for", default = ["suid"], options = [{ value = "suid", label = "SUID" }, { value = "sgid", label = "SGID" }] }
```

| Option | Values |
| --- | --- |
| `options` | list of `{ value, label }` (required) |
| `label` | heading above the list |

### paths

Native file and folder pickers; stores a list of absolute paths, with a remove
button on each row.

```toml
{ type = "paths", field = "paths", label = "Targets" }
```

| Option | Values |
| --- | --- |
| `label` | heading above the list |
| `files`, `folders` | `false` hides the *Add file* / *Add folder* button |
| `file_label`, `folder_label` | button labels |
| `accept` | file extensions, e.g. `".log,.txt"` |
| `empty_text` | shown when the list is empty |

## Actions

### button

```toml
{ type = "button", name = "Scan", call = "scan", disabled_if = "!paths" }
```

| Option | Values |
| --- | --- |
| `name` | label, *template* |
| `call` | function to call |
| `with` | table of values added to the call |
| `variant` | `primary` (default), `secondary`, `outline` |
| `size` | `sm`, `md`, `lg` |
| `confirmation` | question asked before running, *template* |
| `irreversible` | `true` marks the confirmation as destructive |

## Display

### text

```toml
{ type = "text", name = "{{scan.total | number}} files", variant = "subtitle" }
```

| Option | Values |
| --- | --- |
| `name` | content, *template* |
| `variant` | `body` (default), `title`, `subtitle`, `caption`, `status` |
| `tone` | `neutral`, `info`, `success`, `warning`, `danger` |
| `align` | `left`, `center`, `right` |

### badge

```toml
{ type = "badge", name = "{{status.state}}", variant = "secondary" }
```

| Option | Values |
| --- | --- |
| `name` | label, *template* |
| `variant` | `default`, `secondary`, `outline`, `destructive`, `success` |

### card

```toml
{ type = "card", name = "Rules", description = "{{db.rules_count | number}} rules loaded" }
```

| Option | Values |
| --- | --- |
| `name`, `description` | *template* |

### table

```toml
{ type = "table", from = "scan.findings", empty_text = "Nothing found.", columns = [{ key = "path", label = "Path" }, { key = "size", label = "Size", format = "bytes" }] }
```

| Option | Values |
| --- | --- |
| `from` | path of a list, e.g. `scan.findings` |
| `columns` | list of `{ key, label, format?, hide? }`; `format` is `number`, `bytes`, `duration` or `datetime` |
| `empty_text` | shown when the list is empty, *template* |
| `load` | function to call when the plugin opens (see [Loading data](./03-manifest.md#loading-data-when-the-plugin-opens)) |
| `key`, `actions` | selectable rows (see [Acting on selected rows](./03-manifest.md#acting-on-selected-rows)) |

An action is `{ name, call, send, with?, confirmation?, irreversible?, variant? }`.

### divider

```toml
{ type = "divider", label = "Results" }
```

## Layout

### row / column

```toml
{ type = "row", gap = "md", align = "center", children = [ … ] }
```

| Option | Values |
| --- | --- |
| `children` | elements |
| `gap` | `none`, `xs`, `sm`, `md`, `lg`, `xl` |
| `align` | `start`, `center`, `end`, `stretch` |
| `justify` | `start`, `center`, `end`, `space-between`, `space-around` |
| `wrap` | `true` (row only) |

### group

A titled block of elements.

```toml
{ type = "group", title = "Options", description = "Applied to every scan.", children = [ … ] }
```

| Option | Values |
| --- | --- |
| `title`, `description` | text |
| `children`, `gap` | as for `row` |

Any element can also use `load`.
