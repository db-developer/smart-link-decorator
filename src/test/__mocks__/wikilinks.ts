/**
 *  src/test/__mocks__/wikilinks.ts: ts-notes-smart-link-decorator
 *
 *  Hand-written replacement for the Markdown parser of Obsidian, which exists
 *  only in the app. It knows links with an alias and gives their parts the names
 *  they have in Obsidian. The parser of `@codemirror/lang-markdown` does not know
 *  such links.
 *
 *//*
 *  Issues:
 *  - #11 Cover the suggester, the settings page and the alias replacement with tests
 *
 *  © 2026, db-developer.
 *  Licensed under the MIT license.
 *
 *  Contributors: db-developer
 *
 *  Distributed  WITHOUT  ANY WARRANTY;  without  even the  implied
 *  warranty of MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE.
 */
import { StreamLanguage } from "@codemirror/language";
import { tags           } from "@lezer/highlight";

// A link with an alias, one group for each of its parts.
const LINK = /^(\[\[)([^|\]]+)(\|)([^\]]+)(\]\])/;

// The tokens of the parts; CodeMirror joins the words with "_" to the name of the node.
const TOKENS = [
  "formatting-link formatting-link-start",
  "hmd-internal-link link-has-alias",
  "hmd-internal-link link-alias-pipe",
  "hmd-internal-link link-alias",
  "formatting-link formatting-link-end"
];

// A part of a link that is still to be read.
interface Part { token: string; length: number }

export const wikilinks = StreamLanguage.define<{ parts: Part[] }>({
  startState: () => ({ parts: [] }),
  copyState:  state => ({ parts: [ ...state.parts ] }),
  token(stream, state) {
    if (state.parts.length === 0) {
      const groups = LINK.exec(stream.string.slice(stream.pos))?.slice(1) ?? [];
      state.parts  = groups.map((text, index) => ({ token: TOKENS[index] ?? "", length: text.length }));
    }

    const part = state.parts.shift();
    stream.pos += part?.length ?? 1;
    return part?.token ?? null;
  },
  // CodeMirror drops tokens it has no tag for
  tokenTable: Object.fromEntries(TOKENS.flatMap(token => token.split(" ")).map(word => [ word, tags.link ]))
});
