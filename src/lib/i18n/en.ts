/**
 *  src/lib/i18n/en.ts: ts-notes-smart-link-decorator
 *
 *  English texts. They define the keys for all languages.
 *
 *  @module ts-notes-smart-link-decorator/i18n/en
 *
 *//*
 *  Issues:
 *  - #7 Use the ts-obsidian packages for settings, translations and logging
 *  - #20 Add a setting for the number of characters before aliases are suggested
 *
 *  © 2025 - 2027, db-developer.
 *  Licensed under the MIT license.
 *
 *  Contributors: db-developer
 *
 *  Distributed  WITHOUT  ANY WARRANTY;  without  even the  implied
 *  warranty of MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE.
 */

/**
 *  The English texts by key.
 */
export const en = {
  "button.add":                  "Add link type",
  "button.edit":                 "Edit",
  "button.discard":              "Discard",
  "button.remove":               "Remove",
  "error.load":                  "The plugin could not be started.",
  "error.save":                  "The settings could not be saved.",
  "tab.types":                   "Link types",
  "types.intro":                 "A link belongs to a link type if its alias starts with the emoji of the type. While typing, the prefix is replaced with the emoji.",
  "types.column.prefix":         "Prefix",
  "types.column.name":           "Link type",
  "types.column.display":        "Display",
  "types.example":               "Example",
  "tab.suggestions":             "Suggestion list",
  "suggestions.aliases.name":    "Suggest aliases from",
  "suggestions.aliases.desc":    "So many characters have to follow the prefix before aliases are suggested as well. Names of notes are always found from the first character on.",
  "suggestions.aliases.1":       "1 character",
  "suggestions.aliases.2":       "2 characters",
  "suggestions.aliases.3":       "3 characters",
  "suggestions.aliases.4":       "4 characters",
  "suggestions.aliases.5":       "5 characters",
  "color.default":               "Default",
  "color.color-red":             "color: red",
  "color.color-orange":          "color: orange",
  "color.color-yellow":          "color: yellow",
  "color.color-green":           "color: green",
  "color.color-cyan":            "color: cyan",
  "color.color-blue":            "color: blue",
  "color.color-purple":          "color: purple",
  "color.color-pink":            "color: pink",
  "color.interactive-accent":    "color: accent",
  "color.text-normal":           "text: normal",
  "color.text-muted":            "text: muted",
  "color.text-faint":            "text: faint",
  "color.text-accent":           "text: accent",
  "color.text-success":          "text: success",
  "color.text-warning":          "text: warning",
  "color.text-error":            "text: error",
  "color.highlight-background":  "background: highlight",
  "color.background-secondary":  "background: secondary",
  "modal.title":                 "Link type",
  "modal.hint":                  "Closing saves the link type, Esc discards the changes.",
  "modal.hint.mobile":           "Closing saves the link type, the button \"Discard\" at the end discards the changes.",
  "field.prefix.name":           "Prefix",
  "field.prefix.desc":           "One character. It is replaced with the emoji at the beginning of an alias, and opens the suggestion list behind @.",
  "field.emoji.name":            "Emoji",
  "field.emoji.desc":            "One emoji. It stands at the beginning of the alias and tells the link type.",
  "field.name.name":             "Name",
  "field.name.desc":             "The suggestion list offers notes that have this name as a tag, or a property is[Name] that is set to true.",
  "field.color.name":            "Text color",
  "field.color.desc":            "Default: the color of links in the theme. Emojis keep their own colors.",
  "field.color.alpha.name":      "Opacity of the text color",
  "field.color.alpha.desc":      "100 % is fully opaque. Emojis become paler, too.",
  "field.background.name":       "Background",
  "field.background.desc":       "Default: no background.",
  "field.background.alpha.name": "Opacity of the background",
  "field.background.alpha.desc": "100 % is fully opaque.",
  "field.underline.name":        "Underline",
  "field.underline.desc":        "Underlines the link.",
  "problem.prefix.character":    "Enter exactly one character. Emojis, spaces and the characters [ ] | are not possible here.",
  "problem.prefix.duplicate":    "Another link type already has this prefix.",
  "problem.emoji":               "Enter an emoji.",
  "problem.name":                "Enter a name."
} as const;
