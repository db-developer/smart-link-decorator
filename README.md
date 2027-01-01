# Smart Link Decorator

**See at a glance what an internal link in Obsidian leads to: a person, a location or anything else you define.**

[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](https://opensource.org/licenses/MIT)
[![Built with Grunt](https://cdn.gruntjs.com/builtwith.svg)](https://gruntjs.com/)
![Build & Test](https://github.com/db-developer/ts-notes-smart-link-decorator/actions/workflows/ci.yml/badge.svg)
[![codecov](https://codecov.io/gh/db-developer/ts-notes-smart-link-decorator/branch/master/graph/badge.svg)](https://codecov.io/gh/db-developer/ts-notes-smart-link-decorator)
[![Obsidian>=1.15.1](docs/images/obsidian-version.svg)](https://obsidian.md)

[\[BOTTOM\]](#contributing) • [\[AI\]](AI.md) • [\[CHANGELOG\]](CHANGELOG.md) • [\[LICENSE\]](LICENSE) • [\[ROADMAP\]](docs/roadmap.md)

[Overview](#overview) • [Features](#features) • [Quick Start](#quick-start) • [Usage](#usage) • [Configuration](#configuration) • [Scope](#what-this-plugin-does-not-do) • [Versioning](#versioning)

---

## Overview

In a note with many links, all links look alike. This plugin sorts them into
link types, e.g. persons and locations. Every link type has an emoji and colors
of its own, so that you can tell the links apart while you read:

| Before | After |
| --- | --- |
| ![Links in a note without the plugin](docs/images/readme.before.png) | ![The same links, styled by their link type](docs/images/readme.after.png) |

The emoji at the beginning of the alias tells the link type. You do not have to
type it: the plugin inserts it for you.

## Features

- **Your own link types:** you define the prefix, emoji, name, colors and
  underline of each link type.
- **A suggestion list for every link type:** type `@` and a prefix, and select
  one of the notes that belong to the link type.
- **Emojis without searching:** type the prefix at the beginning of an alias, and
  the plugin replaces it with the emoji.
- **Live Preview and reading view:** links are styled in both, also in tables,
  callouts and headings.
- **No styling in your notes:** the colors come from the settings. If you change
  them, all links of the link type change at once.
- **English and German:** the settings follow the language of Obsidian.

## Quick Start

### Prerequisites

- Obsidian 1.15.1 or later

### Installation

The plugin is listed in the
[Obsidian community directory](https://community.obsidian.md/plugins/smart-link-decorator):

1. In Obsidian, open **Settings → Community plugins** and select **Browse**.
2. Search for **Smart Link Decorator** and select **Install**.
3. Select **Enable**.

You can also install it with [BRAT](https://github.com/TfTHacker/obsidian42-brat),
a plugin that installs and updates other plugins directly from their GitHub
releases:

1. Install and enable **BRAT** under **Settings → Community plugins**.
2. Run the command **BRAT: Plugins: Add a beta plugin for testing (with or
   without version)**.
3. Enter `https://github.com/db-developer/ts-notes-smart-link-decorator`, select
   **Latest version** and then **Add plugin**.

To install it by hand instead:

1. Download `main.js`, `manifest.json` and `styles.css` from the
   [latest release](https://github.com/db-developer/ts-notes-smart-link-decorator/releases).
2. Put the three files into the folder
   `.obsidian/plugins/smart-link-decorator/` of your vault. Create the folder if
   it does not exist.
3. Restart Obsidian and enable **Smart Link Decorator** under
   **Settings → Community plugins**.

### Your first link

The plugin starts with two link types:

| Prefix | Emoji | Name |
| --- | --- | --- |
| `@` | 🧑 | person |
| `>` | 📌 | location |

1. Create a note *Anna* and give it the tag `person`.
2. In another note, type `@@An`: the `@` that opens the suggestion list, the
   prefix `@` of the link type and the beginning of the name.
3. Select *Anna*. The plugin inserts the link `[[Anna|🧑 Anna]]` and displays it in
   the colors of the link type.

## Usage

### Suggestion list

Type `@`, the prefix of a link type and the beginning of a name. The list offers
only notes that belong to this link type:

![A note with a styled link to Anna; below it, "@@An" is typed, and the suggestion list offers the note Anna and, in italics, the alias Anton of the note Carl](docs/images/suggester.png)

A note belongs to a link type if **one** of these applies:

- It has the name of the link type as a tag, in its properties or in its text,
  e.g. `person`.
- It has a property with `is` and the name of the link type that is set to `true`,
  e.g. `isPerson: true`. The spelling `is[Person]: true` works as well, and upper
  and lower case do not matter.

What you type is compared with the beginning of the note names and, **from the
second character on**, with any part of the aliases. An alias is shown in italics.
In this example, *Anna* and *Carl* are persons, and *Carl* has the alias *Anton*:

| Typed | Suggested |
| --- | --- |
| `@@` | *Anna*, *Carl* |
| `@@A` | *Anna* |
| `@@An` | *Anna*, *Anton* |

A single character often matches many aliases. The setting
[Suggest aliases from](#settings-of-the-suggestion-list) changes the number of characters.

Good to know:

- The first `@` has to stand at the beginning of a line or behind a space.
- A space closes the list. For a name of several words, type the beginning of the
  first word.
- The link leads to the selected note, also if several notes have the same name. It
  contains the path of the note in this case. If the option **New link format** of
  Obsidian is not set to the shortest path, the link follows this option.

### Links typed by hand

Type the prefix at the beginning of the alias, e.g. `[[Anna|@Anna]]`. As soon as you
go on typing behind the link or move the cursor out of it, the plugin replaces the
prefix with the emoji: `[[Anna|🧑Anna]]`. Code and math blocks stay as they are.

This also works for links that exist already: add the prefix or the emoji to the
beginning of the alias.

## Configuration

Open **Settings → Smart Link Decorator**.

### Link types

![The settings page: a table with prefix, name and an example link of every link type](docs/images/settings.png)

Every row of the table shows an example link in its real styling.

- **Add link type** adds a row to the table.
- The pencil opens a link type for editing.
- The trash can removes a link type at once. Its links lose their styling, but
  keep the emoji.

A link type opens in a window of its own:

![The dialog for a link type](docs/images/settings.dialog.png)

- **Closing the window saves the link type.** If a value is not valid, the window
  stays open and shows the problem at its field.
- **Esc discards your changes.** On phones and tablets, the button **Discard** at the
  end of the window does the same.

| Field | Values | Effect |
| --- | --- | --- |
| Prefix | One character, required | Opens the suggestion list behind `@`, and is replaced with the emoji at the beginning of an alias. Every prefix can be used only once. Emojis, spaces and the characters `[`, `]` and `\|` are not possible. |
| Emoji | One emoji, required | Stands at the beginning of the alias and tells the link type. |
| Name | Any text, required | Decides which notes the [suggestion list](#suggestion-list) offers. |
| Text color | Default, a color of the theme or a color from the color picker | Color of the link. Default is the color of links in the theme. Emojis keep their own colors. |
| Opacity of the text color | 0 % to 100 % | Makes the text transparent, and emojis paler. |
| Background | The same as for the text color | Color behind the link. Default is no background. |
| Opacity of the background | 0 % to 100 % | Makes the background transparent. |
| Underline | on, off | Underlines the link. |

If you change the emoji of a link type, links that exist already keep the old
emoji and lose their styling.

In the reading view, a link to a note that does not exist keeps the text color that
Obsidian gives to such links. In Live Preview, it has the text color of its link type.

### Settings of the suggestion list

The tab **Suggestion list** has one setting, which applies to all link types:

| Setting | Values | Default | Effect |
| --- | --- | --- | --- |
| Suggest aliases from | 1 to 5 characters | 2 | So many characters have to follow the prefix before the list offers aliases as well. |

## What This Plugin Does Not Do

To avoid misunderstandings, this plugin intentionally does **not**:

- change your notes, with two exceptions: it replaces the prefix in an alias with
  the emoji, and it inserts the link that you select from the suggestion list,
- style links without an alias, or without the emoji of a link type at the beginning
  of the alias: if you remove the emoji, the link is not styled anymore,
- change the graph view.

If you disable the plugin, the colors disappear. The emojis are part of your notes
and stay.

## Access to Your Vault

The plugin styles the links in the notes that you open, and it changes a note only as
described above. It makes no network requests.

### Vault Enumeration

In the community directory of Obsidian, the scorecard of this plugin contains this note:

> **Vault Enumeration:** Enumerates all files in the vault (`vault.getFiles`, `getMarkdownFiles`, etc.). Gives the plugin access to every file path in the vault.

That is true, and there is one reason for it: **the suggestion list.** It offers the
notes that belong to a link type. To find them, the plugin has to go through the list
of all notes (`getMarkdownFiles`).

- The plugin reads the names, paths, aliases, tags and properties of the notes from the
  cache of Obsidian, not their text.
- It goes through the notes only while the suggestion list is in use, not when Obsidian
  starts.
- It does not store the list and does not send it anywhere. Only the link that you
  select is inserted into your note.

## Documentation & Resources

- [Changelog](CHANGELOG.md): version history and release notes
- [Design decisions](docs/design-decisions.md): why the plugin is built the
  way it is
- [Roadmap](docs/roadmap.md): goal, planned releases, known limits and ideas
- [Grunt tasks](docs/grunt.md): how to test, build and deploy the plugin from its
  sources
- [Obsidian vault](docs/obsidian.md): why this repository is a vault, and which
  plugins it contains
- [Contributing guidelines](CONTRIBUTING.md): how to propose and submit a
  change
- [AI report](AI.md): about AI-assisted development in this repository
- [License](LICENSE): full license text

## Versioning

This plugin follows [Semantic Versioning](https://semver.org/).

The public interface of the plugin is:

- the settings: their fields, the values they accept and their defaults, as
  described under [Configuration](#configuration),
- the settings you have saved: a new version can read them,
- what the plugin writes into your notes, and how it assigns links and notes to a
  link type, as described under [Usage](#usage),
- the lowest supported version of Obsidian (`minAppVersion` in
  `manifest.json`).

Not part of the public interface:

- the modules in `src/lib/`,
- the generated CSS, the CSS classes and the attributes of the links,
- the texts and messages of the plugin.

Changes are classified as follows:

- **Major:** removing a setting or an accepted value; changing a default or
  documented behavior; a version that cannot read saved settings; raising the
  lowest supported version of Obsidian.
- **Minor:** new settings, additional accepted values; marking a part of the
  public interface as deprecated without removing it.
- **Patch:** bug fixes that restore documented behavior; documentation;
  internal changes that leave the public interface unchanged.
- In doubt, a change is major.

From version 2.0.0 on, breaking changes are announced: before a major release
removes or changes a part of the public interface, a minor release marks it as
deprecated, in this README and in the section "Deprecated" of the
[CHANGELOG](CHANGELOG.md).

## Contributing

Contributions are welcome! Please read the
[contributing guidelines](CONTRIBUTING.md) or open an issue on
[GitHub](https://github.com/db-developer/ts-notes-smart-link-decorator/issues).

[\[TOP\]](#overview) • [\[AI\]](AI.md) • [\[CHANGELOG\]](CHANGELOG.md) • [\[LICENSE\]](LICENSE) • [\[ROADMAP\]](docs/roadmap.md)
