/**
 *  src/test/07.suggester/01.00.SmartLinkSuggester.test.ts: ts-notes-smart-link-decorator
 *
 *  The suggester finds the notes of a link type and inserts the selected link.
 *
 *//*
 *  Issues:
 *  - #4 A suggestion can link to another note with the same name
 *  - #20 Add a setting for the number of characters before aliases are suggested
 *  - #11 Cover the suggester, the settings page and the alias replacement with tests
 *  - #28 Add file headers and doc comments to all source files
 *  - #39 Selecting a suggestion on a canvas card inserts nothing
 *
 *  © 2025 - 2027, db-developer.
 *  Licensed under the MIT license.
 *
 *  Contributors: db-developer
 *
 *  Distributed  WITHOUT  ANY WARRANTY;  without  even the  implied
 *  warranty of MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE.
 */
import type { App,
              CachedMetadata,
              Editor,
              EditorSuggestContext,
              TFile               } from "obsidian";
import type   SmartLinkDecorator    from "../../lib/main";
import      { SmartLinkSuggester  } from "../../lib/suggester/SmartLinkSuggester";
import type { SmartLinkSuggestion } from "../../lib/suggester/SmartLinkSuggestion";
import      { invalid,
              mapping             } from "../helpers";

// The name of the first link type starts with a capital letter, tags are often in lower case.
const MAPPINGS = [mapping("@", "🧑", "Person"), mapping(">", "📌", "location"), mapping("!", "", "none")];

// Name of a note and what Obsidian knows about it.
type Notes = Record<string, { tags?: string[]; frontmatter?: Record<string, unknown> } | null>;

/**
 *  Returns a suggester for a vault with the given notes.
 *
 *  Like in Obsidian, the text of a link is the name of the note if it is unique, and
 *  its path otherwise.
 *
 *  @param notes - The notes with their tags and properties.
 *  @param paths - The paths of all notes that a link can lead to.
 *  @param aliasMinLength - The number of characters from which on aliases are
 *    suggested.
 *
 *  @returns The suggester.
 *
 *  @issues #20
 */
function createSuggester(notes: Notes = {}, paths: string[] = [], aliasMinLength = 2): SmartLinkSuggester {
  const app = {
    vault: { getMarkdownFiles: () => Object.keys(notes).map(name => createFile(name)) },
    metadataCache: {
      getFileCache({ basename }: TFile): CachedMetadata | null {
        const note = notes[basename];
        return note ? invalid<CachedMetadata>({ ...note, tags: note.tags?.map(tag => ({ tag })) }) : null;
      },
      fileToLinktext({ basename, path }: TFile, source: string, omitExtension: boolean): string {
        expect(["diary/Today.md", ""]).toContain(source);
        expect(omitExtension).toBe(true);
        const unique = paths.filter(other => other.endsWith(`/${basename}.md`)).length === 1;
        return unique ? basename : path.replace(/\.md$/, "");
      }
    }
  };
  return new SmartLinkSuggester(invalid<App>(app), invalid<SmartLinkDecorator>({ settings: { mappings: MAPPINGS, aliasMinLength } }));
}

/**
 *  Returns a note.
 *
 *  @param basename - The name of the note.
 *  @param folder - The folder of the note.
 *
 *  @returns The note.
 *
 *  @issues #4
 */
function createFile(basename: string, folder = "notes"): TFile {
  return invalid<TFile>({ basename, path: `${folder}/${basename}.md` });
}

/**
 *  Returns what is suggested for a query.
 *
 *  @param notes - The notes with their tags and properties.
 *  @param query - The typed text.
 *  @param aliasMinLength - The number of characters from which on aliases are
 *    suggested.
 *
 *  @returns The suggested names, each with the kind of the match.
 *
 *  @issues #20
 */
function suggest(notes: Notes, query: unknown, aliasMinLength?: number): string[] {
  return createSuggester(notes, [], aliasMinLength).getSuggestions(invalid<EditorSuggestContext>({ query }))
           .map(({ displayName, matchType }) => `${matchType}: ${displayName}`);
}

/**
 *  Returns what the suggester detects in a line.
 *
 *  @param line - The line, with the mark "|" at the cursor.
 *
 *  @returns The result of `onTrigger`.
 *
 *  @issues #11
 */
function trigger(line: string) {
  const ch = line.indexOf("|");
  return createSuggester().onTrigger({ line: 3, ch }, invalid<Editor>({ getLine: () => line.replace("|", "") }));
}

describe("Running 07.suggester/01.00.SmartLinkSuggester.test.ts", () => {
  describe("Testing onTrigger", () => {
    test("detects a prefix at the beginning of a line", () => {
      expect(trigger("@@An|")).toEqual({ start: { line: 3, ch: 0 }, end: { line: 3, ch: 4 }, query: "@@An" });
    });

    test("detects a prefix after a space", () => {
      expect(trigger("with @>Ber| and")).toEqual({ start: { line: 3, ch: 5 }, end: { line: 3, ch: 10 }, query: "@>Ber" });
    });

    test("detects a prefix without a name", () => {
      expect(trigger("@>|")).toEqual({ start: { line: 3, ch: 0 }, end: { line: 3, ch: 2 }, query: "@>" });
    });

    test.each([
      ["an empty line", "|"],
      ["a line without the trigger", "text|"],
      ["the trigger without a prefix", "@|"],
      ["an unknown prefix", "@#An|"],
      ["the trigger inside of a word", "me@>Ber|"],
      ["a space after the name", "@>Ber |"],
      ["a cursor in front of the trigger", "a| @>Ber"]
    ])("detects nothing for %s", (_name, line) => {
      expect(trigger(line)).toBeNull();
    });
  });

  describe("Testing getSuggestions: which notes belong to a link type", () => {
    test.each<[string, Notes[string]]>([
      ["a tag in the text", { tags: ["#Person"] }],
      ["a tag in lower case", { tags: ["#other", "#person"] }],
      ["a list of tags in the properties", { frontmatter: { tags: ["other", "person"] } }],
      ["a single tag in the properties", { frontmatter: { tags: "Person" } }],
      ["the property isPerson", { frontmatter: { isPerson: true } }],
      ["the property is[person]", { frontmatter: { "is[person]": true } }]
    ])("suggests a note with %s", (_name, note) => {
      expect(suggest({ Anna: note }, "@@An")).toEqual(["filename: Anna"]);
    });

    test.each<[string, Notes[string]]>([
      ["without metadata", null],
      ["without tags and properties", {}],
      ["with another tag", { tags: ["#personal"], frontmatter: { tags: ["location"] } }],
      ["with a property that is not true", { frontmatter: { isPerson: "true" } }],
      ["with the property of another link type", { frontmatter: { isLocation: true } }]
    ])("does not suggest a note %s", (_name, note) => {
      expect(suggest({ Anna: note }, "@@An")).toEqual([]);
    });
  });

  describe("Testing getSuggestions: which names match", () => {
    const person = (aliases?: unknown) => ({ tags: ["#person"], frontmatter: { aliases } });
    const notes  = { Berta: person(), Anna: person(), Andi: person(), Carl: person(["Boss", 7, "Anton"]), Dora: person("Joanna") };

    test("suggests all notes of the link type for a prefix without a name", () => {
      expect(suggest(notes, "@@")).toEqual(["filename: Andi", "filename: Anna", "filename: Carl", "filename: Dora", "filename: Berta"]);
    });

    test("suggests notes by the beginning of their name or a part of an alias, the best match first", () => {
      expect(suggest(notes, "@@an")).toEqual(["filename: Andi", "filename: Anna", "alias: Anton", "alias: Joanna"]);
    });

    test("prefers the beginning of a name to a part of an alias of the same length", () => {
      expect(suggest({ Nala: person(), Zoe: person("Anna") }, "@@na")).toEqual(["filename: Nala", "alias: Anna"]);
    });

    test("suggests aliases from the second character on, as described in the README", () => {
      const names = { Anna: person(), Carl: person("Anton") };

      expect(suggest(names, "@@")).toEqual(["filename: Anna", "filename: Carl"]);
      expect(suggest(names, "@@A")).toEqual(["filename: Anna"]);
      expect(suggest(names, "@@An")).toEqual(["filename: Anna", "alias: Anton"]);
    });

    test.each([
      [1, "@@",    []],
      [1, "@@A",   ["alias: Anton"]],
      [1, "@@An",  ["alias: Anton"]],
      [2, "@@A",   []],
      [2, "@@An",  ["alias: Anton"]],
      [2, "@@Ant", ["alias: Anton"]],
      [3, "@@An",  []],
      [3, "@@Ant", ["alias: Anton"]],
      [3, "@@Anto", ["alias: Anton"]]
    ])("with %i as the setting, '%s' suggests the aliases %j", (aliasMinLength, query, expected) => {
      const names = { Carl: person("Anton") };
      expect(suggest(names, query, aliasMinLength).filter(name => name.startsWith("alias"))).toEqual(expected);
    });

    test.each([1, 2, 5])("finds names from the first character on, also with %i as the setting", aliasMinLength => {
      expect(suggest({ Anna: person(), Berta: person() }, "@@A", aliasMinLength)).toEqual(["filename: Anna"]);
    });

    test("suggests a note once, by its name, if an alias matches as well", () => {
      expect(suggest({ Anna: person(["Annabel", "Hanna"]) }, "@@A", 1)).toEqual(["filename: Anna"]);
    });

    test("compares every character of the query with an alias, also the first one", () => {
      const names = { Carl: person("Anton") };

      expect(suggest(names, "@@nt")).toEqual(["alias: Anton"]);
      expect(suggest(names, "@@xt")).toEqual([]);
    });

    test("ignores case", () => {
      expect(suggest(notes, "@@ANT")).toEqual(["alias: Anton"]);
    });

    test("prefers the name of a note to its aliases", () => {
      expect(suggest({ Anna: person(["Annabel"]) }, "@@Anna")).toEqual(["filename: Anna"]);
    });

    test("accepts a query without the trigger", () => {
      expect(suggest({ Berlin: { tags: ["#location"] } }, ">Ber")).toEqual(["filename: Berlin"]);
    });

    test.each([
      ["a name nobody has", "@@xyz"],
      ["an unknown prefix", "@#An"],
      ["the trigger without a prefix", "@"],
      ["an empty query", ""],
      ["null", null],
      ["undefined", undefined]
    ])("suggests nothing for %s", (_name, query) => {
      expect(suggest(notes, query)).toEqual([]);
    });
  });

  describe("Testing renderSuggestion", () => {
    /**
     *  Shows a suggestion of the note "Anna".
     *
     *  @param displayName - The text of the entry.
     *  @param matchType - Whether the name or an alias was found.
     *
     *  @returns The rendered entry.
     *
     *  @issues #11
     */
    function render(displayName: string, matchType: SmartLinkSuggestion["matchType"]): string {
      const el = document.createElement("div");
      createSuggester().renderSuggestion({ file: createFile("Anna"), displayName, matchType }, el);
      return el.outerHTML;
    }

    test("shows the name and the path of a note", () => {
      expect(render("Anna", "filename")).toBe(
        '<div class="smartlink-suggestion"><div class="smartlink-suggestion-title">Anna</div>' +
        '<small class="smartlink-suggestion-path">notes/Anna.md</small></div>'
      );
    });

    test("marks an alias", () => {
      expect(render("Annie", "alias")).toContain('<div class="smartlink-suggestion-title smartlink-suggestion-alias">Annie</div>');
    });
  });

  describe("Testing selectSuggestion", () => {
    const start = { line: 3, ch: 5 };
    const end   = { line: 3, ch: 9 };

    /**
     *  Selects a suggestion, by default an alias of the note "Anna".
     *
     *  @param query - The typed text; `null` if the list has been closed.
     *  @param suggestion - The values that differ from the default.
     *  @param paths - The paths of all notes that a link can lead to.
     *  @param file - The note in the editor; `null` on a card of a canvas.
     *
     *  @returns The calls of `replaceRange`.
     *
     *  @issues #4, #39
     */
    function select(
      query: string | null,
      suggestion: Partial<SmartLinkSuggestion> = {},
      paths = ["notes/Anna.md"],
      file: TFile | null = createFile("Today", "diary")
    ): unknown[][] {
      const replaceRange = vi.fn();
      const suggester    = createSuggester({}, paths);
      const context      = { query, start, end, editor: { replaceRange }, file };

      suggester.context = query === null ? null : invalid<EditorSuggestContext>(context);
      suggester.selectSuggestion({ file: createFile("Anna"), displayName: "Annie", matchType: "alias", ...suggestion });
      return replaceRange.mock.calls;
    }

    test("replaces the query by a link with the emoji and the selected name", () => {
      expect(select("@@An")).toEqual([["[[Anna|🧑 Annie]]", start, end]]);
    });

    test.each<[string, Partial<SmartLinkSuggestion>, string]>([
      ["the name of a note", { displayName: "Anna", matchType: "filename" }, "Anna"],
      ["an alias", { displayName: "Annie", matchType: "alias" }, "Annie"]
    ])("links to the selected one of several notes with the same name by %s", (_name, suggestion, shown) => {
      const paths = ["family/Anna.md", "work/Anna.md"];

      expect(select("@@An", { ...suggestion, file: createFile("Anna", "family") }, paths))
        .toEqual([[`[[family/Anna|🧑 ${shown}]]`, start, end]]);
      expect(select("@@An", { ...suggestion, file: createFile("Anna", "work") }, paths))
        .toEqual([[`[[work/Anna|🧑 ${shown}]]`, start, end]]);
    });

    test("inserts the link if the editor has no file, as on a card of a canvas", () => {
      expect(select("@@An", {}, undefined, null)).toEqual([["[[Anna|🧑 Annie]]", start, end]]);
    });

    test("inserts no space in front of the name if the link type has no emoji", () => {
      expect(select("@!An")).toEqual([["[[Anna|Annie]]", start, end]]);
    });

    test("inserts nothing without a context", () => {
      expect(select(null)).toEqual([]);
    });

    test("inserts nothing if the link type does not exist anymore", () => {
      expect(select("@#An")).toEqual([]);
    });
  });
});
