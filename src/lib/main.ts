/**
 *  src/lib/main.ts: ts-notes-smart-link-decorator
 *
 *  The entry point of the bundle: Obsidian loads the class of the plugin from here.
 *
 *  @module ts-notes-smart-link-decorator
 *
 *//*
 *  Issues:
 *  - initial implementation (before issues were tracked)
 *  - #10 Add ESLint and a type check
 *  - #28 Add file headers and doc comments to all source files
 *
 *  © 2025 - 2027, db-developer.
 *  Licensed under the MIT license.
 *
 *  Contributors: db-developer
 *
 *  Distributed  WITHOUT  ANY WARRANTY;  without  even the  implied
 *  warranty of MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE.
 */
import { SmartLinkDecorator } from "./plugin";

// Obsidian expects the class of the plugin as the default export.
export default SmartLinkDecorator;