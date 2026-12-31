/**
 *  src/test/__mocks__/wikilinks.ts: ts-notes-smart-link-decorator
 *
 *  Hand-written replacement for the Markdown parser of Obsidian, which exists
 *  only in the app. It knows links with an alias and gives their parts the names
 *  they have in Obsidian. The parser of `@codemirror/lang-markdown` does not know
 *  such links. It also knows inline code, and blocks of code and math.
 *
 *//*
 *  Issues:
 *  - #11 Cover the suggester, the settings page and the alias replacement with tests
 *  - #28 Add file headers and doc comments to all source files
 *  - #32 The prefix is replaced in code and across lines
 *  - #41 Links with brackets or a second "|" in the alias are not styled in the editor
 *
 *  © 2025 - 2027, db-developer.
 *  Licensed under the MIT license.
 *
 *  Contributors: db-developer
 *
 *  Distributed  WITHOUT  ANY WARRANTY;  without  even the  implied
 *  warranty of MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE.
 */
import { StreamLanguage } from "@codemirror/language";
import { tags           } from "@lezer/highlight";

// A link with an alias, one group for each of its parts. It ends at the first "]]".
const LINK = /^(\[\[)([^|\]]+)(\|)(.+?)(\]\])/;

// The parts into which Obsidian splits an alias: brackets, "|" and the text between them.
const ALIASPARTS = /\[\[?|\||[^[|]+/g;

// The tokens of the parts; CodeMirror joins the words with "_" to the name of the node.
const TOKENS = [
  "formatting-link formatting-link-start",
  "hmd-internal-link link-has-alias",
  "hmd-internal-link link-alias-pipe",
  "hmd-internal-link link-alias",
  "formatting-link formatting-link-end"
];

// The tokens of the parts of an alias that are not text.
const ALIASTOKENS: Record<string, string> = {
  "[":  "formatting formatting-link hmd-internal-link link link-alias",
  "[[": "formatting formatting-link hmd-internal-link link link-alias",
  "|":  "hmd-internal-link link-alias-pipe"
};

// Inline code with its marks.
const INLINECODE = /^`[^`]+`/;

// The lines that start and end a block, and the token of the lines between them.
const BLOCKS: Record<string, string> = { "```": "hmd-codeblock", "$$": "math" };

// A part of a link that is still to be read.
interface Part { token: string; length: number }

// The language of a note, as an extension of the editor.
export const wikilinks = StreamLanguage.define<{ parts: Part[]; block: string | null }>({
  startState: () => ({ parts: [], block: null }),
  copyState:  state => ({ parts: [ ...state.parts ], block: state.block }),

  /**
   *  Reads the next part of a link, inline code, a line of a block, or one character of
   *  other text.
   *
   *  @param stream - The current line, at the position to read.
   *  @param state - The parts of the current link that are still to be read, and the token
   *    of the current block.
   *
   *  @returns The names of the part, or `null` for other text.
   *
   *  @issues #11, #32, #41
   */
  token(stream, state) {
    const block = stream.sol() ? BLOCKS[stream.string] : undefined;
    if (block) state.block = state.block ? null : block;
    if (block || state.block) {
      stream.skipToEnd();
      return state.block;
    }
    if (state.parts.length === 0 && stream.match(INLINECODE)) return "inline-code";

    if (state.parts.length === 0) {
      const groups = LINK.exec(stream.string.slice(stream.pos))?.slice(1) ?? [];
      state.parts  = groups.flatMap((text, index) => {
        const token = TOKENS[index] ?? "";
        const parts = index === 3 ? text.match(ALIASPARTS) ?? [] : [text];
        return parts.map(part => ({ token: index === 3 ? ALIASTOKENS[part] ?? token : token, length: part.length }));
      });
    }

    const part = state.parts.shift();
    stream.pos += part?.length ?? 1;
    return part?.token ?? null;
  },
  // CodeMirror drops tokens it has no tag for
  tokenTable: Object.fromEntries([ ...TOKENS, ...Object.values(ALIASTOKENS), ...Object.values(BLOCKS), "inline-code" ].flatMap(token => token.split(" ")).map(word => [ word, tags.link ]))
});
