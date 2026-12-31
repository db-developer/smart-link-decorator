/**
 *  src/lib/utils/log.ts: ts-notes-smart-link-decorator
 *
 *  Messages to the user and to the console.
 *
 *  @module ts-notes-smart-link-decorator/utils/log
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
import { Log } from "ts-obsidian-log";

// The name of the plugin, as it stands in front of a message.
export const PLUGINNAME = "Smart Link Decorator";

// Writes messages to the console and shows notices.
export const LOG = Log.init(PLUGINNAME, { loglevel: "info" });
