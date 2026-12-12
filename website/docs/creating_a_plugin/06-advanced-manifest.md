---
sidebar_position: 6
title: Advanced manifest
description: Store and interactions, for flows that fields and calls do not cover.
---

# Advanced manifest

Fields, `call`, `load` and table actions cover most plugins. For a custom flow
(several calls in a row, a value computed from another), add `[store]` and
`[[interactions]]` to a `[[tabs]]` manifest.

## Store

`[store]` declares extra values. Paths use dots:

```toml
[store.stats]
runs = 0
```

Its keys must not reuse a field name, a function name, `errors` or `selection`.

## Interactions

An element with `action` runs the interactions whose `on` matches, step by step:

```toml
[[tabs.elements]]
type = "button"
name = "Scan"
call = "scan"
action = "after_scan"

[[interactions]]
id = "count_runs"
on = "after_scan"

[[interactions.steps]]
type = "increment"
key = "stats.runs"
```

With both `call` and `action`, the call runs first, then the interaction.

The action `plugin:open` runs when the plugin page opens.

## Steps

| Step | Options | Effect |
| --- | --- | --- |
| `set` | `key`, `value` or `from` | Writes a literal, or the value at another path. |
| `toggle` | `key` | Inverts a boolean. |
| `increment` / `decrement` | `key`, `amount` (default 1) | Adds or subtracts. |
| `append_remove` | `key`, `value`, `from` | Adds `value` to the list at `key` if `from` is true, removes it otherwise. |
| `remove_matching` | `key`, `from`, `field` | Removes from the list at `key` the items whose `field` is listed at `from`. |
| `execute_function` | `fn`, `key`, `from` or `args`, `errorKey`, `returnType = "json"` | Calls a function with the value at `from` (or the list `args`), stores the result at `key` and an error at `errorKey`. |
| `log` | `key` | Prints the value in the developer console. |

In steps, `event.value` and `event.checked` read what the triggering element
sent (a table row, a checkbox state).

## Section manifests

Griffon's built-in plugins use the earlier layout: `[[ui.sections]]` with
`tab`, element `bind` to store paths and `[plugin] tabs = [...]`. It keeps
working, but a manifest uses either `[[tabs]]` or `[[ui.sections]]`, not both.
