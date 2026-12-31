/**
 *  src/lib/suggester/SmartLinkSuggester.ts: ts-notes-smart-link-decorator
 *
 *  The suggestion list: it offers the notes of a link type while the user types.
 *
 *  @module ts-notes-smart-link-decorator/suggester/SmartLinkSuggester
 *
 *//*
 *  Issues:
 *  - initial implementation (before issues were tracked)
 *  - #1 Enforce 100 % coverage thresholds in the Vitest configuration
 *  - #4 A suggestion can link to another note with the same name
 *  - #10 Add ESLint and a type check
 *  - #14 Remove unused code and translate the German comments
 *  - #20 Add a setting for the number of characters before aliases are suggested
 *  - #28 Add file headers and doc comments to all source files
 *  - #39 Selecting a suggestion on a canvas card inserts nothing
 *  - #48 Follow the recommendations of the review of the Obsidian directory
 *
 *  © 2025 - 2027, db-developer.
 *  Licensed under the MIT license.
 *
 *  Contributors: db-developer
 *
 *  Distributed  WITHOUT  ANY WARRANTY;  without  even the  implied
 *  warranty of MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE.
 */
import      { App,
              CachedMetadata,
              Editor,
              EditorPosition,
              EditorSuggest,
              EditorSuggestContext,
              EditorSuggestTriggerInfo,
              TFile               } from "obsidian";
import      { SmartLinkSuggestion } from "./SmartLinkSuggestion";
import type   SmartLinkDecorator    from "../main";
import type { PrefixMapping       } from "../types/PrefixMapping";

/**
 *  Suggests notes after `@`, the prefix of a link type and the characters behind it. A
 *  selected note becomes a link with the emoji of the link type.
 *
 *  @issues initial implementation, #4, #20
 */
export class SmartLinkSuggester extends EditorSuggest<SmartLinkSuggestion> {
  // The plugin, for its settings.
  private plugin: SmartLinkDecorator;

  // The character that opens the suggestion list.
  private static readonly TRIGGER_START = "@";

  /**
   *  Creates the suggestion list; the plugin registers it.
   *
   *  @param app - The app of Obsidian.
   *  @param plugin - The plugin with the settings.
   *
   *  @issues none (initial implementation)
   */
  constructor(app: App, plugin: SmartLinkDecorator) {
    super(app);
    this.plugin = plugin;
  }

  /**
   *  Decides whether the suggestion list is open. Obsidian calls this for nearly every
   *  change in the editor.
   *
   *  The list is open if the text before the cursor ends with `@`, the prefix of a link
   *  type and any characters without a space. The `@` has to stand at the beginning of
   *  the line or behind a space.
   *
   *  @param cursor - The position of the cursor.
   *  @param editor - The editor of the note.
   *
   *  @returns The range of the typed text, which a selected link replaces, and the text
   *           as query; `null` if the list is not open.
   *
   *  @issues none (initial implementation)
   */
  public onTrigger(
    cursor: EditorPosition,
    editor: Editor
  ): EditorSuggestTriggerInfo | null {
    const line = editor.getLine(cursor.line);
    if (!line) return null;

    const beforeCursor = line.slice(0, cursor.ch);
    const match = beforeCursor.match(/(^|\s)(@+)([^\s]*)$/);
    if (!match) return null;

    // A match has an index and all three groups, an empty one at least.
    const triggerStart = match.index! + match[1]!.length;
    const atSequence   = match[2]!;
    const queryPart    = match[3]!;

    // The prefix is the character behind the first "@".
    const prefix = (atSequence + queryPart).charAt(1);
    if (!this.isTrigger(prefix)) return null;

    return {
      start: { line: cursor.line, ch: triggerStart },
      end: cursor,
      query: atSequence + queryPart
    };
  }

  /**
   *  Returns whether a note has one of two tags, in its text or in its properties.
   *
   *  @param cache - What Obsidian knows about the note.
   *  @param original - The name of the link type, as in the settings.
   *  @param normalized - The same name in lower case.
   *
   *  @returns `true` if one of the tags was found, otherwise `false`.
   *
   *  @issues none (initial implementation)
   */
  private hasTag(cache: CachedMetadata, original: string, normalized: string): boolean {
    // Tags in the text start with "#", those in the properties do not.
    const inlineTags = cache.tags?.map(t => t.tag.replace(/^#/, "")) ?? [];
    const fmTags: unknown   = cache.frontmatter?.tags;
    const fmList: unknown[] = Array.isArray(fmTags) ? fmTags : fmTags ? [fmTags] : [];
    const tags              = [ ...inlineTags, ...fmList ];

    return tags.includes(original) || tags.includes(normalized);
  }

  /**
   *  Returns whether a property of a note names the link type, e.g. `isPerson: true` or
   *  `is[Person]: true`. Upper and lower case do not matter; only the value `true`
   *  counts.
   *
   *  @param cache - What Obsidian knows about the note.
   *  @param original - The name of the link type, as in the settings.
   *  @param normalized - The same name in lower case.
   *
   *  @returns `true` if such a property was found, otherwise `false`.
   *
   *  @issues none (initial implementation)
   */
  private hasFlag(cache: CachedMetadata, original: string, normalized: string): boolean {
    const fm = cache.frontmatter;
    if (!fm) return false;

    const expectedKeys = new Set([
      `is${original}`.toLowerCase(),
      `is${normalized}`.toLowerCase(),
      `is[${original}]`.toLowerCase(),
      `is[${normalized}]`.toLowerCase()
    ]);

    for (const [key, value] of Object.entries(fm)) {
      if (value !== true) continue;
      if (expectedKeys.has(key.toLowerCase())) return true;
    }
    return false;
  }

  /**
   *  Returns whether the name of a note starts with the typed characters. Upper and
   *  lower case do not matter.
   *
   *  @param file - The note.
   *  @param str - The query: the prefix and the characters behind it.
   *
   *  @returns `true` if the name starts with the characters behind the prefix, also if
   *           there are none; otherwise `false`.
   *
   *  @issues initial implementation, #1
   */
  private fileStartsWith(file: TFile, str: string): boolean {
    // Without a name behind the prefix, every file matches
    if (str.length < 2) return true;

    const query = str.slice(1);

    const fileName = file.basename;

    return fileName.toLowerCase().startsWith(query.toLowerCase());
  }

  /**
   *  Returns the first alias that contains the given text.
   *
   *  @param aliases - The property `aliases` of a note: one alias, a list, or anything
   *    else that a user can write there. Everything that is no text is skipped.
   *  @param query - The text to find, in lower case.
   *
   *  @returns The alias, or `null` if none contains the text.
   *
   *  @issues initial implementation, #1
   */
  private getAliasListFirstMatch(aliases: unknown, query: string): string | null {
    const aliasList: unknown[] = Array.isArray(aliases) ? aliases : [aliases];

    for (const alias of aliasList) {
      if (typeof alias === "string" && alias.toLowerCase().includes(query)) {
        return alias;
      }
    }
    return null;
  }

  /**
   *  Returns the first alias of a note that contains the typed characters. Upper and
   *  lower case do not matter.
   *
   *  @param cache - What Obsidian knows about the note.
   *  @param query - The query: the prefix and at least one character behind it.
   *
   *  @returns The alias, or `null` if there is none.
   *
   *  @issues initial implementation, #1, #20
   */
  private findMatchingAlias(cache: CachedMetadata, query: string): string | null {
    const aliases: unknown = cache.frontmatter?.aliases;
    if (!aliases) return null;

    // The first character is the prefix.
    const needle = query.slice(1).toLowerCase();

    return this.getAliasListFirstMatch(aliases, needle);
  }

  /**
   *  Sorts the suggestions: the shorter the text of an entry, the higher it stands. A
   *  text that starts with the typed characters gets one point more, which is as much
   *  as one character. Entries with the same points are sorted by the alphabet.
   *
   *  @param query - The query: the prefix and the characters behind it.
   *  @param suggestions - The suggestions; this array is sorted.
   *
   *  @returns The same array.
   *
   *  @issues initial implementation, #1
   */
  private sortSuggestions(query: string, suggestions: SmartLinkSuggestion[]) {
    query = query.slice(1).toLowerCase();

    /**
     *  Returns the points of a suggestion.
     *
     *  @param s - The suggestion.
     *
     *  @returns The points; the entry with the most points stands first.
     *
     *  @issues initial implementation, #1
     */
    const score = (s: SmartLinkSuggestion) => {
      const name = s.displayName.toLowerCase();
      // Every suggestion contains the query, see getSuggestions.
      const baseScore = name.startsWith(query) ? 2 : 1;

      // The shorter a name, the more of it was typed.
      const lengthPenalty = name.length - query.length;

      return baseScore - lengthPenalty;
    };

    return  suggestions.sort((a, b) => {

      const scoreA = score(a);
      const scoreB = score(b);

      if (scoreB !== scoreA) return scoreB - scoreA;

      return a.displayName.localeCompare(b.displayName);
    });
  }

  /**
   *  Returns the entries of the suggestion list. Obsidian calls this as long as
   *  {@link onTrigger} finds a query.
   *
   *  A note is suggested if it belongs to the link type, by a tag or a property, and if
   *  one of these applies:
   *
   *  - Its name starts with the characters behind the prefix.
   *  - One of its aliases contains them. Aliases are left out until as many characters
   *    are typed as the settings require.
   *
   *  A note appears only once; its name comes before its aliases.
   *
   *  @param context - The context of the suggestion list, as Obsidian passes it.
   *
   *  @returns The sorted entries; empty if the prefix belongs to no link type.
   *
   *  @issues initial implementation, #20
   */
  public getSuggestions(context: EditorSuggestContext): SmartLinkSuggestion[] {
    const mapping = this.getMappingFromContext(context);
    if (!mapping) return [];

    const original = mapping.linkType;
    // A tag is found as the user has named the link type, and in lower case.
    const normalized = original.toLowerCase();

    const suggestions: SmartLinkSuggestion[] = [];

    // Without the "@" that opens the list.
    const query = context.query.startsWith(SmartLinkSuggester.TRIGGER_START) ?
                    context.query.slice(1) : context.query;

    // The first character of the query is the prefix, it does not count.
    const withAliases = query.length > this.plugin.settings.aliasMinLength;

    for (const file of this.app.vault.getMarkdownFiles()) {
      const cache = this.app.metadataCache.getFileCache(file);
      if (!cache) continue;

      const hasTag  = this.hasTag(cache, original, normalized);
      const hasFlag = this.hasFlag(cache, original, normalized);

      // The note does not belong to the link type.
      if (!hasTag && !hasFlag) continue;

      if (this.fileStartsWith(file, query)) {
        suggestions.push({
          file,
          displayName: file.basename,
          matchType: "filename"
        });
        continue;
      }

      const alias = withAliases ? this.findMatchingAlias(cache, query) : null;
      if (alias) {
        suggestions.push({
          file,
          displayName: alias,
          matchType: "alias"
        });
      }
    }

    return this.sortSuggestions(query, suggestions);
  }

  /**
   *  Shows an entry of the list: the name or the alias, and below it the path of the
   *  note. An alias is shown in italics.
   *
   *  @param suggestion - The entry.
   *  @param el - The element of the entry, empty.
   *
   *  @issues none (initial implementation)
   */
  public renderSuggestion(suggestion: SmartLinkSuggestion, el: HTMLElement): void {
    el.addClass("smartlink-suggestion");

    // An alias is shown in italics, see styles.css.
    const titleClass = "smartlink-suggestion-title" +
      (suggestion.matchType === "alias" ? " smartlink-suggestion-alias" : "");

    el.createDiv({
      text: suggestion.displayName,
      cls: titleClass
    });

    el.createEl("small", {
      text: suggestion.file.path,
      cls: "smartlink-suggestion-path"
    });
  }

  /**
   *  Replaces the typed text with a link to the selected note. The link leads to this
   *  note also if other notes have the same name.
   *
   *  Does nothing if the list has been closed or its link type does not exist anymore.
   *
   *  @param suggestion - The selected entry.
   *
   *  @issues initial implementation, #4, #39
   */
  selectSuggestion(suggestion: SmartLinkSuggestion): void {
    const context = this.context;
    if (!context) return;

    const mapping = this.getMappingFromContext(context);
    if (!mapping) return;

    /*
     *  The name of the note if it is unique, otherwise a path; see "New link format" in
     *  the settings of Obsidian. A card of a canvas has no file: Obsidian passes `null`,
     *  although its API does not say so.
     */
    const source = (context.file as TFile | null)?.path ?? "";
    const target = this.app.metadataCache.fileToLinktext(suggestion.file, source, true);

    // Old settings can contain a link type without an emoji.
    const alias  = `${mapping.emoji} ${suggestion.displayName}`.trimStart();
    const link   = `[[${target}|${alias}]]`;

    context.editor.replaceRange(link, context.start, context.end);
  }

  /**
   *  Returns whether a character is the prefix of a link type.
   *
   *  @param char - The character behind the first `@`; empty if there is none.
   *
   *  @returns `true` if a link type has this prefix, otherwise `false`.
   *
   *  @issues none (initial implementation)
   */
  private isTrigger(char: string): boolean {
    if (!char || char.length !== 1) {
      return false;
    }

    return this.findMappingByPrefix(char) !== null;
  }

  /**
   *  Returns the link type with the given prefix.
   *
   *  @param prefix - The prefix.
   *
   *  @returns The link type, or `null` if there is none.
   *
   *  @issues none (initial implementation)
   */
  private findMappingByPrefix(prefix: string): PrefixMapping | null {
    return (
      this.plugin.settings.mappings.find(
        m => m.prefix === prefix
      ) ?? null
    );
  }

  /**
   *  Returns the prefix that was typed.
   *
   *  @param context - The context of the suggestion list, as Obsidian passes it.
   *
   *  @returns The first character behind the `@`, or `null` if there is none.
   *
   *  @issues none (initial implementation)
   */
  private getQueryPrefix(context: EditorSuggestContext): string | null {
    let query = context.query ?? "";
    if (!query) return null;

    if (query.startsWith(SmartLinkSuggester.TRIGGER_START)) {
      query = query.slice(1);
    }

    if (!query) return null;

    return query.charAt(0);
  }

  /**
   *  Returns the link type whose notes are suggested.
   *
   *  @param context - The context of the suggestion list, as Obsidian passes it.
   *
   *  @returns The link type, or `null` if the prefix belongs to none.
   *
   *  @issues none (initial implementation)
   */
  private getMappingFromContext(context: EditorSuggestContext): PrefixMapping | null {
    const prefix = this.getQueryPrefix(context);
    if (!prefix) return null;

    return this.findMappingByPrefix(prefix);
  }
}
