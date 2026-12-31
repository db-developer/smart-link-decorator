# Changelog

[\[BOTTOM\]](#100---2025-12-23) • [\[AI\]](AI.md) • [\[LICENSE\]](LICENSE) • [\[ROADMAP\]](docs/roadmap.md) • [\[README\]](README.md)

This file records every change that affects users of the package, including changes to what its documentation says. Changes to files that only concern the repository, updates of devDependencies and pure revisions of the documentation (typos, style, rewording) are not recorded. The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/), with the deviations listed in [docs/design-decisions.md](docs/design-decisions.md); versions follow [Semantic Versioning](https://semver.org/).

## [Unreleased] - \<date\>

### Added

- No additions yet

### Changed

- No changes yet

### Deprecated

- No deprecations yet

### Removed

- No removals yet

### Fixed

- No fixes yet

### Security

- No security fixes yet

## [2.0.1] - 2026-12-31

### Added

- README: says what the plugin reads in the vault, and that it makes no network
  requests (#48)

### Changed

- The code follows the recommendations of the review of the Obsidian directory. Links
  look the same as before (#48)

## [2.0.0] - 2026-12-31

### Added

- The files of a release carry an artifact attestation (#9)
- Settings page: the new tab "Suggestion list" sets the number of characters after
  which aliases are suggested, from 1 to 5. The default is 2, as before (#20)
- README: describes how the suggestion list compares names and aliases (#20)
- Settings page: an example link shows how the links of a link type look (#7)
- Settings page: the colors of the theme can be selected, and text color and
  background have an opacity (#7)

### Changed

- **Breaking:** Obsidian 1.15.1 or later is required, before it was 1.6.0. Older versions of
  Obsidian keep version 1.1.1 of the plugin (#7)
- The settings page shows the link types in a table and edits them in a dialog.
  It checks a link type before it is saved: prefix, emoji and name are required,
  and every prefix can be used only once (#7)
- Colors are stored in a new form. Settings of version 1.1.1 are converted, but
  older versions of the plugin cannot read the new colors correctly (#7)
- Texts, settings and messages come from the packages `ts-obsidian-i18n`,
  `ts-obsidian-plugin`, `ts-obsidian-ui-settings` and `ts-obsidian-log` (#7)
- The manifest names `db-developer` as the author and links to the profile on GitHub (#6)
- The changelog says what it records and has sections for deprecated and removed features
  and for security fixes

### Fixed

- Settings that a sync has changed apply at once (#7)
- An emoji that consists of several parts is no longer cut off in the settings (#7)
- A failed start and failed saving of the settings are reported in a notice (#7)
- Links are styled in Live Preview again. An update of Obsidian had changed the
  structure of links, so that the styles applied in the reading view only (#7)
- Links in tables and callouts are styled in notes that are open already when the
  plugin is enabled or its settings change (#7)
- A link type without a prefix no longer changes notes. It inserted its emoji every
  time the cursor left a link. An empty prefix or emoji matches no link anymore (#2)
- An emoji that begins with a possible prefix, e.g. `1️⃣` with `1`, is inserted only
  once (#2)
- The cursor stays behind a link that has just been completed, and keeps its place
  in the text when it leaves a link (#3)
- Typing on right after a link was completed no longer damages its alias (#3)
- The prefix is replaced only in a link. Code, math blocks and text that extends over
  several lines stay as they are (#32)
- All link types without a prefix are styled in Live Preview, not only the last one.
  Settings of version 1.1.1 can contain them (#33)
- A link type no longer styles the links of other link types whose name contains its
  own, e.g. `note` and `meeting-note` (#35)
- Links in the same HTML element of a note, e.g. a `<span>`, are styled by their own
  link types, and links without a link type stay as they are (#37)
- Links with brackets, a second `|`, a tag or `*` in the alias, and links with a space in
  front of the emoji, are styled in Live Preview as in the reading view (#41, #45)
- Links whose target contains a tag or characters such as `*` are styled in Live Preview (#43)
- The suggestion list inserts no space in front of the name if a link type has no emoji.
  Settings of version 1.1.1 can contain such a link type (#39)
- A selected suggestion always links to the selected note, also if several notes have
  the same name. The link follows the option "New link format" of Obsidian (#4)
- Links in open notes are no longer marked twice after the plugin was disabled and
  enabled again (#5)
- The styles of the links disappear when the plugin is disabled (#8)
- A link type whose name contains quotes or other special characters no longer
  breaks the styles of the other link types (#8)
- README: the introduction describes what the plugin does. It no longer promises
  metadata or the status of the linked note, which the plugin has never shown (#20)
- README: the tag of a link type is written without `@` and the prefix (#17)

## [1.1.1] - 2025-12-24

### Added

- Added suggester image to README.md

### Changed

- Moved plugin class source file to folder plugin

### Fixed

- Fixed suggester trigger and suggested file filtering.

## [1.1.0] - 2025-12-23

### Added

- i18n handling introduced
- i18n full set of unittests added

## [1.0.3] - 2025-12-23

### Fixed

- Fixed unmet requirements by  obsidianmd/obsidian-releases
  See [pull request #9071](https://github.com/obsidianmd/obsidian-releases/pull/9071)

## [1.0.0] - 2025-12-23

- Initial version

### Features

- Support for link-type–based decoration of internal Obsidian links using aliases.
- Configurable link types with prefix and emoji replacement.
- Dynamic, link-type–aware suggestion lists for internal links in the editor.
- Frontmatter-based link type assignment via tags or `is[LinkType]` properties.
- Type-specific visual styling, including font color, background color, and underline options.
- Automatic generation of link-type–specific CSS identifiers.

[\[TOP\]](#changelog) • [\[AI\]](AI.md) • [\[LICENSE\]](LICENSE) • [\[ROADMAP\]](docs/roadmap.md) • [\[README\]](README.md)

<!-- markdownlint-configure-file { "MD024": { "siblings_only": true }, "template-version": "2026-12-30 05:53" } -->
