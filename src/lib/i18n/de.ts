/**
 *  src/lib/i18n/de.ts: ts-notes-smart-link-decorator
 *
 *  German texts.
 *
 *  @module ts-notes-smart-link-decorator/i18n/de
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
import type { I18NResource } from "ts-obsidian-i18n";
import type { TextKeys     } from "./types";

/**
 *  The German texts by key.
 */
export const de: I18NResource<TextKeys> = {
  "button.add":                  "Linktyp hinzufügen",
  "button.edit":                 "Bearbeiten",
  "button.discard":              "Verwerfen",
  "button.remove":               "Entfernen",
  "error.load":                  "Das Plugin konnte nicht gestartet werden.",
  "error.save":                  "Die Einstellungen konnten nicht gespeichert werden.",
  "tab.types":                   "Linktypen",
  "types.intro":                 "Ein Link gehört zu einem Linktyp, wenn sein Alias mit dem Emoji des Typs beginnt. Beim Schreiben wird das Präfix durch das Emoji ersetzt.",
  "types.column.prefix":         "Präfix",
  "types.column.name":           "Linktyp",
  "types.column.display":        "Anzeige",
  "types.example":               "Beispiel",
  "tab.suggestions":             "Vorschlagsliste",
  "suggestions.aliases.name":    "Aliase vorschlagen ab",
  "suggestions.aliases.desc":    "So viele Zeichen müssen hinter dem Präfix stehen, bevor auch Aliase vorgeschlagen werden. Namen von Notizen werden immer ab dem ersten Zeichen gefunden.",
  "suggestions.aliases.1":       "1 Zeichen",
  "suggestions.aliases.2":       "2 Zeichen",
  "suggestions.aliases.3":       "3 Zeichen",
  "suggestions.aliases.4":       "4 Zeichen",
  "suggestions.aliases.5":       "5 Zeichen",
  "color.default":               "Standard",
  "color.color-red":             "Farbe: Rot",
  "color.color-orange":          "Farbe: Orange",
  "color.color-yellow":          "Farbe: Gelb",
  "color.color-green":           "Farbe: Grün",
  "color.color-cyan":            "Farbe: Cyan",
  "color.color-blue":            "Farbe: Blau",
  "color.color-purple":          "Farbe: Violett",
  "color.color-pink":            "Farbe: Rosa",
  "color.interactive-accent":    "Farbe: Akzent",
  "color.text-normal":           "Text: Normal",
  "color.text-muted":            "Text: Gedämpft",
  "color.text-faint":            "Text: Blass",
  "color.text-accent":           "Text: Akzent",
  "color.text-success":          "Text: Erfolg",
  "color.text-warning":          "Text: Warnung",
  "color.text-error":            "Text: Fehler",
  "color.highlight-background":  "Hintergrund: Hervorhebung",
  "color.background-secondary":  "Hintergrund: Sekundär",
  "modal.title":                 "Linktyp",
  "modal.hint":                  "Schließen speichert den Linktyp, Esc verwirft die Änderungen.",
  "modal.hint.mobile":           "Schließen speichert den Linktyp, der Knopf „Verwerfen“ am Ende verwirft die Änderungen.",
  "field.prefix.name":           "Präfix",
  "field.prefix.desc":           "Ein Zeichen. Es wird am Anfang eines Alias durch das Emoji ersetzt und öffnet hinter @ die Vorschlagsliste.",
  "field.emoji.name":            "Emoji",
  "field.emoji.desc":            "Ein Emoji. Es steht am Anfang des Alias und bestimmt den Linktyp.",
  "field.name.name":             "Name",
  "field.name.desc":             "Die Vorschlagsliste zeigt Notizen, die diesen Namen als Tag haben oder deren Eigenschaft is[Name] auf true steht.",
  "field.color.name":            "Textfarbe",
  "field.color.desc":            "Standard: die Linkfarbe des Themes. Emojis behalten ihre eigenen Farben.",
  "field.color.alpha.name":      "Deckkraft der Textfarbe",
  "field.color.alpha.desc":      "100 % ist voll deckend. Auch Emojis werden blasser.",
  "field.background.name":       "Hintergrund",
  "field.background.desc":       "Standard: kein Hintergrund.",
  "field.background.alpha.name": "Deckkraft des Hintergrunds",
  "field.background.alpha.desc": "100 % ist voll deckend.",
  "field.underline.name":        "Unterstreichen",
  "field.underline.desc":        "Unterstreicht den Link.",
  "problem.prefix.character":    "Gib genau ein Zeichen ein. Emojis, Leerzeichen und die Zeichen [ ] | sind hier nicht möglich.",
  "problem.prefix.duplicate":    "Dieses Präfix hat schon ein anderer Linktyp.",
  "problem.emoji":               "Gib ein Emoji ein.",
  "problem.name":                "Gib einen Namen ein."
};
