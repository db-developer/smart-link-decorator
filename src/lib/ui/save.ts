/**
 *  src/lib/ui/save.ts: ts-notes-smart-link-decorator
 *
 *  Saves the settings from the settings page.
 *
 *  @module ts-notes-smart-link-decorator/ui/save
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
import { I18N       } from "../i18n";
import { LOG,
         PLUGINNAME } from "../utils/log";

/**
 *  Saves the settings and shows a notice if that fails. The function does not
 *  wait for the result and throws no exception for a failed save.
 *
 *  @param saveSettings - Saves the settings, e.g. of the plugin.
 *
 *  @issues #7
 */
export function save(saveSettings: () => Promise<void>): void {
  saveSettings().catch((error: unknown) => { LOG.notice(`${PLUGINNAME}: ${I18N("error.save")}`, error); });
}
