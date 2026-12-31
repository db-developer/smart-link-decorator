/**
 *  src/test/03.settings/10.00.character.test.ts: ts-notes-smart-link-decorator
 *
 *  Characters as the user sees them: an emoji counts as one.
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
import { typedCharacter } from "../../lib/settings/character";
import { invalid        } from "../helpers";

// Emojis that consist of 1, 2, 3, 4, 4 and 8 UTF-16 units.
const EMOJIS = ["\u274c", "\u{1f9d1}", "\u{1f3f7}\ufe0f", "\u{1f1e9}\u{1f1ea}", "\u{1f44d}\u{1f3fd}", "\u{1f468}\u200d\u{1f469}\u200d\u{1f467}"];

describe("Running 03.settings/10.00.character.test.ts", () => {
  describe("Testing function typedCharacter", () => {
    test.each([null, undefined, 5, {}])("returns an empty text for the text %s", value => {
      expect(typedCharacter(invalid<string>(value), 1)).toBe("");
    });

    test.each([null, undefined])("takes the end of the text for the caret %s", value => {
      expect(typedCharacter("ab", invalid<number>(value))).toBe("b");
    });

    test("returns an empty text for an empty text", () => { expect(typedCharacter("", 0)).toBe(""); });

    test.each(["x", " ", "a\u0308", ...EMOJIS])("keeps '%s' as one character", value => {
      expect(typedCharacter(value, value.length)).toBe(value);
    });

    test.each(EMOJIS)("replaces the old character by '%s' behind it", value => {
      expect(typedCharacter(`x${value}`, value.length + 1)).toBe(value);
    });

    test.each(EMOJIS)("replaces the old character by '%s' in front of it", value => {
      expect(typedCharacter(`${value}x`, value.length)).toBe(value);
    });

    test("keeps the last one of several characters", () => { expect(typedCharacter("abc", 3)).toBe("c"); });

    test("takes the last character if there is none in front of the caret", () => { expect(typedCharacter("abc", 0)).toBe("c"); });
  });
});
