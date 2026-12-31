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

![The settings: a table with one row for every link type](docs/images/settings.png)

The settings consist of an extendable list of configurations used to define and control how internal Obsidian links with aliases are handled.

Each entry represents a **link type** and defines both the behavior and visual appearance of links of that type.

---

**Prefix**  
A single typable character that triggers automatic replacement and opens context-aware selection lists.

When used at the beginning of an alias in an internal Obsidian link, the prefix determines the link type the link belongs to.

**Emoji**  
An emoji that automatically replaces the triggering prefix when the link is created.

**Link Type**  
A unique identifier with the following purposes:

- It is used to generate type-specific CSS classes dynamically.
- It is used to restrict internal link selection lists to notes that match this link type.

A note matches a link type if **either**:

- the identifier is present in the note’s frontmatter `tags`, or
- the note has a frontmatter property named `is[LinkType]` set to `true`.

**Font Color**  
The text color applied to internal Obsidian links of this link type.

**Background**  
A semi-transparent background color applied to internal Obsidian links of this link type.

**Underline**  
Specifies whether a text underline (`text-decoration`) is applied to internal Obsidian links of this link type.

**Delete**  
Removes this link type from the settings.

### Dynamic, Link-Type-Based Suggestion Lists

While editing a note, Smart Link Decorator enhances the creation of internal links by providing link-type–aware suggestion lists directly in the editor.

When typing `@<prefix><characters>`, the editor automatically opens a suggestion list that is filtered to notes matching the link type defined by `@<prefix>`. This makes it possible to create internal links quickly while ensuring that only contextually relevant notes are suggested.

The characters behind the prefix are compared with the beginning of the note names and, **from the second character on**, with any part of the aliases. Aliases are left out for a single character on purpose. If *Anna* and *Carl* are notes of the link type with the prefix `@`, and *Carl* has the alias *Anton*:

| Typed | Suggested |
| --- | --- |
| `@@` | *Anna*, *Carl* |
| `@@A` | *Anna* |
| `@@An` | *Anna*, *Anton* |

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
- [Contributing guidelines](CONTRIBUTING.md): how to propose and submit a
  change
- [AI report](AI.md): about AI-assisted development in this repository
- [License](LICENSE): full license text

## Contributing

Contributions are welcome! Please read the
[contributing guidelines](CONTRIBUTING.md) or open an issue on
[GitHub](https://github.com/db-developer/smart-link-decorator/issues).

[\[TOP\]](#smart-link-decorator) • [\[AI\]](AI.md) • [\[CHANGELOG\]](CHANGELOG.md) • [\[LICENSE\]](LICENSE) • [\[ROADMAP\]](docs/roadmap.md)
