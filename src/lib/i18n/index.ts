/**
 *  src/lib/i18n/index.ts: ts-notes-smart-link-decorator
 *
 *  Texts in the language of Obsidian; English if there is no translation.
 *
 *  @module ts-notes-smart-link-decorator/i18n
 *
 *//*
 *  Issues:
 *  - #7 Use the ts-obsidian packages for settings, translations and logging
 *
 *  © 2025 - 2027, db-developer.
 *  Licensed under the MIT license.
 *
 *  Contributors: db-developer
 *
 *  Distributed  WITHOUT  ANY WARRANTY;  without  even the  implied
 *  warranty of MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE.
 */
import      { I18NService         } from "ts-obsidian-i18n";
import type { I18NResourcesByLang } from "ts-obsidian-i18n";
import      { de                  } from "./de";
import      { en                  } from "./en";
import type { TextKeys            } from "./types";

export { I18NService } from "ts-obsidian-i18n";

// The texts of all languages.
export const RESOURCES: I18NResourcesByLang<TextKeys> = { en, de };

/**
 *  Returns the text for a key, in English if the language of Obsidian has none.
 *
 *  @issues #7
 */
export const I18N = I18NService.init<TextKeys>({ resources: RESOURCES, fallbackLanguage: "en" });
