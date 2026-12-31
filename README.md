# Smart Link Decorator

[\[BOTTOM\]](#contributing) • [\[AI\]](AI.md) • [\[CHANGELOG\]](CHANGELOG.md) • [\[LICENSE\]](LICENSE) • [\[ROADMAP\]](docs/roadmap.md)

The **Smart Link Decorator** plugin makes internal Obsidian links that use aliases more intelligent by automatically enriching them with relevant additional information.

- Smart Link Decorator extends internal Obsidian links with automatically generated supplementary information.
- Internal links are dynamically enriched, for example with metadata, status, or contextual information from the linked note.
- The visual presentation is configurable without modifying the actual link text.
- Links become more informative through enhanced visual styling, without duplicating content or requiring manual maintenance.
- The plugin improves orientation and readability in complex note networks.
- In addition, the plugin provides type-dependent selection lists that support the context-aware creation of internal links.

| Before | After |
| --- | --- |
| ![Links in a note without the plugin](docs/images/readme.before.png) | ![The same links, styled by their link type](docs/images/readme.after.png) |

## Settings

![The settings page: a table with prefix, name and an example link of every link type](docs/images/settings.png)

The settings page shows a table of the **link types**. A link type defines how internal links with an alias are recognized and how they are displayed. Every row shows an example link in its real styling.

- The pencil opens the dialog for a link type, the button below the table adds a new one, and the trash can removes a link type at once.
- Closing the dialog saves the link type, **Esc** discards the changes. On mobile devices, the button **Discard** at the end of the dialog discards them.
- A link type needs a prefix, an emoji and a name, and every prefix can be used only once. If something is missing, the dialog stays open and shows the problem at the field.

![The dialog for a link type](docs/images/settings.dialog.png)

**Prefix**  
A single character that is replaced with the emoji and opens the suggestion list. Emojis, spaces and the characters `[`, `]` and `|` are not possible.

When used at the beginning of an alias in an internal Obsidian link, the prefix determines the link type the link belongs to.

**Emoji**  
A single emoji that automatically replaces the prefix when the link is created. The field always keeps the emoji that was entered last.

**Name**  
The name of the link type. The suggestion list offers a note for this link type if **either**:

- the name is present in the note’s frontmatter `tags`, or
- the note has a frontmatter property named `is[Name]` set to `true`.

**Text color** and **Background**  
Each color is selected from the colors of the theme or with the color picker, and has an opacity. **Default** leaves the text in the color of the theme, and the link without a background.

**Underline**  
Underlines the links of this link type.

### Dynamic, Link-Type-Based Suggestion Lists

While editing a note, Smart Link Decorator enhances the creation of internal links by providing link-type–aware suggestion lists directly in the editor.

When typing `@<prefix><characters>`, the editor automatically opens a suggestion list that is filtered to notes matching the link type defined by `@<prefix>`. This makes it possible to create internal links quickly while ensuring that only contextually relevant notes are suggested.

The characters behind the prefix are compared with the beginning of the note names and, **from the second character on**, with any part of the aliases. Aliases are left out for a single character on purpose. If *Anna* and *Carl* are notes of the link type with the prefix `@`, and *Carl* has the alias *Anton*:

| Typed | Suggested |
| --- | --- |
| `@@` | *Anna*, *Carl* |
| `@@A` | *Anna* |
| `@@An` | *Anna*, *Anton* |

The inserted link leads to the selected note, also if several notes have the same name. It contains the path of the note in this case. If the option **New link format** of Obsidian is not set to the shortest path, the link follows this option.

A note appears in the suggestion list of one or more link types only, if it is explicitly associated with the corresponding link type in its frontmatter. This association can be defined in one of the following ways:

- by adding the link type identifier to the note’s frontmatter `tags`, without `@` and the prefix, e.g. `person`, or
- by defining a frontmatter property named `is[LinkType]` and setting it to `true`.

Notes that do not meet these conditions are excluded from the suggestion list, keeping link creation focused and reducing noise in the editor.

![The suggestion list with notes of one link type](docs/images/suggester.png)

## Documentation & Resources

- [Changelog](CHANGELOG.md): version history and release notes
- [Design decisions](docs/design-decisions.md): why the plugin is built the
  way it is
- [Roadmap](docs/roadmap.md): goal, planned releases, known limits and ideas
- [Grunt tasks](docs/grunt.md): how to test, build and deploy the plugin from its
  sources
- [Contributing guidelines](CONTRIBUTING.md): how to propose and submit a
  change
- [AI report](AI.md): about AI-assisted development in this repository
- [License](LICENSE): full license text

## Contributing

Contributions are welcome! Please read the
[contributing guidelines](CONTRIBUTING.md) or open an issue on
[GitHub](https://github.com/db-developer/ts-notes-smart-link-decorator/issues).

[\[TOP\]](#smart-link-decorator) • [\[AI\]](AI.md) • [\[CHANGELOG\]](CHANGELOG.md) • [\[LICENSE\]](LICENSE) • [\[ROADMAP\]](docs/roadmap.md)
