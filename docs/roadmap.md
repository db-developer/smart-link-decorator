# Roadmap

[\[BOTTOM\]](#feedback) • [\[AI\]](../AI.md) • [\[CHANGELOG\]](../CHANGELOG.md) • [\[LICENSE\]](../LICENSE) • [\[README\]](../README.md)

Where `ts-notes-smart-link-decorator` is meant to go: the goal of its
further development, the current state, the planned releases, known limits
and collected ideas. Nothing here is a promise. There are no dates, the
content of a planned release can change, and an idea is not a decision.
Work is tracked as issues in the repository; released changes are listed
in [CHANGELOG.md](../CHANGELOG.md).

## Goal

Everyone who links people, places or other things in their notes can see at a
glance what a link leads to, and can insert such a link while typing. The
feature set stays small and focused: the user defines the link types, nothing
happens without a setting for it, and the plugin works together with the core
features of Obsidian. It does not get in the way while typing, and no content
has to be written twice.

The plugin does not:

- change the content of notes, with two exceptions: it replaces the prefix in
  the alias of a link with the emoji of its link type, and it inserts the link
  that is selected from the suggestion list,
- analyze the content of notes,
- change the graph view,
- automate anything beyond links.

## Current state

- A list in the settings defines the link types: prefix, emoji, name, colors
  and underline. The settings page is available in English and German.
- Links with an alias are styled by their link type in Live Preview and in the
  reading view.
- The suggestion list offers the notes of a link type while typing. Note names
  are found from the first character on, aliases from the second character on.

## Planned releases

Patch releases are not planned: they follow when a bug is fixed.

| Version | Kind | Topic | State |
| --- | --- | --- | --- |
| 1.2.0 | minor | Aliases in the suggestion list | planned |

<!-- volatile begin: legend of the marks; check it on every update, do not copy it unchanged -->

<!-- volatile end -->

### 1.2.0: Aliases in the suggestion list

- **A setting for the number of characters before aliases are suggested.** So
  far, aliases are always suggested from the second character on. This stays
  the default
  ([#20](https://github.com/db-developer/smart-link-decorator/issues/20)).

## Known limits

- Only links with an alias are styled: the emoji at the beginning of the alias
  tells the link type.
- Obsidian documents neither the way to the editor behind a note nor the names
  it gives to the parts of a link. The plugin relies on both, so an update of
  Obsidian can affect the styling in Live Preview.

## Ideas and open questions

Settings:

- Check the link types and refuse invalid ones: a link type needs a name
  without invalid characters, and a prefix belongs to one link type only.
- Mark required and invalid fields, with a message at the field that says what
  is wrong.
- Explain every field with a description or a tooltip; so far, the colors and
  the underline have none.
- Make the colors easier to choose: a preview of the link, and the transparency
  as a setting.
- Sort and group the link types, and use the list with the keyboard.
- Show the language in use on the settings page.
- More styling options for each link type.

Editor:

- Highlight the trigger (`@` and the prefix) while typing.
- Style a link by its link type while it is typed, before it is complete.
- Show information of the linked note at the link, e.g. its metadata or status.

Performance and stability:

- React faster while typing. The suggestion list can lag in very large notes,
  and notes that are very long or have many links can slow down the editor.
- Use less memory with many link types or notes, e.g. with a cache for the
  suggestion list.
- Handle damaged frontmatter and missing tags or properties without errors.
- Stay reliable if link types are added and deleted quickly while a note is
  open.
- Avoid conflicts with themes and with other plugins that style or change links.

Code:

- More tests
  ([#11](https://github.com/db-developer/smart-link-decorator/issues/11)).
- Replace own helper functions with shared packages
  ([#7](https://github.com/db-developer/smart-link-decorator/issues/7)).

## Feedback

Do you feel this page is missing essential information? Found a typo?
Please file an issue in the repository of this project.

[\[TOP\]](#roadmap) • [\[AI\]](../AI.md) • [\[CHANGELOG\]](../CHANGELOG.md) • [\[LICENSE\]](../LICENSE) • [\[README\]](../README.md)

<!-- template version: 2026-12-30 05:53 -->
