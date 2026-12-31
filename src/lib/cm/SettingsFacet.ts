/**
 *  src/lib/cm/SettingsFacet.ts: ts-notes-smart-link-decorator
 *
 *  Provides the link types of the settings to the extensions of the editor.
 *
 *  @module ts-notes-smart-link-decorator/cm/SettingsFacet
 *
 *//*
 *  Issues:
 *  - initial implementation (before issues were tracked)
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
import { Facet         } from "@codemirror/state";
import { PrefixMapping } from "../types/PrefixMapping";

/**
 *  The link types that apply in an editor.
 *
 *  Several extensions can contribute link types. They become one list; of several link
 *  types with the same prefix, the last one applies, as usual in CodeMirror.
 *
 *  @issues none (initial implementation)
 */
export const SLD_SettingsFacet = Facet.define<PrefixMapping[], PrefixMapping[]>({
  // Joins the contributed lists; there is one entry for every prefix.
  combine: values => {
    const byPrefix = new Map<string, PrefixMapping>();

    for (const mappings of values) {
      for (const mapping of mappings) {
        // A later link type with the same prefix replaces the earlier one.
        byPrefix.set(mapping.prefix, mapping);
      }
    }

    return Array.from(byPrefix.values());
  }
});
