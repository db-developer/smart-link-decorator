/**
 *  src/lib/i18n/types.ts: ts-notes-smart-link-decorator
 *
 *  Types of the texts.
 *
 *  @module ts-notes-smart-link-decorator/i18n/types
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
import type { en } from "./en";

// All keys of the texts, in the form `ts-obsidian-i18n` expects.
export type TextKeys = Record<keyof typeof en, true>;
