/**
 *  src/lib/cm/buildDecorations.ts: ts-notes-smart-link-decorator
 *
 *  Finds the links with an alias in the syntax tree of the editor and marks them
 *  with their link type.
 *
 *  @module ts-notes-smart-link-decorator/cm/buildDecorations
 *
 *//*
 *  Issues:
 *  - initial implementation (before issues were tracked)
 *  - #2 A link type without a prefix inserts its emoji again and again
 *  - #10 Add ESLint and a type check
 *  - #14 Remove unused code and translate the German comments
 *  - #28 Add file headers and doc comments to all source files
 *  - #41 Links with brackets or a second "|" in the alias are not styled in Live Preview
 *  - #43 Links whose target contains a tag or "*" are not styled in Live Preview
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
import { RangeSetBuilder } from "@codemirror/state";
import { Decoration,
         DecorationSet,
         EditorView      } from "@codemirror/view";
import { syntaxTree      } from "@codemirror/language";
import { PrefixMapping   } from "../types/PrefixMapping";
import { startsWithMark,
         toVisibleText   } from "../utils/match";
import { parseWikiLink   } from "../utils/parse";

// What `Decoration.mark` takes: the class and the attributes of a decoration.
type MarkDecorationSpec = Parameters<typeof Decoration.mark>[0];

// The cursor of a syntax tree. Its own package is no dependency of the plugin.
type TreeCursor = ReturnType<ReturnType<typeof syntaxTree>["cursor"]>;

// Goes around an alias with several parts; `styles.css` lets them look like one link.
const PARTS = Decoration.mark({ class: "smartlink-parts" });

/*
 *  Obsidian splits a link with an alias, [[target|alias]], into five nodes. The name of
 *  a node consists of two of the parts below, joined with "_":
 *
 *    [[      formatting-link_formatting-link-start
 *    target  hmd-internal-link_link-has-alias
 *    |       hmd-internal-link_link-alias-pipe
 *    alias   hmd-internal-link_link-alias
 *    ]]      formatting-link_formatting-link-end
 *
 *  A target or an alias with certain characters, e.g. "*" or the "\" in front of the "|" in
 *  a table, is split into several nodes. All of them have the parts of the target or the
 *  alias in their name. A further "|" has the name of the first.
 */

// The brackets of a link.
const FLINK         = "formatting-link";
// The opening brackets.
const FLINKSTART    = "formatting-link-start";
// The closing brackets.
const FLINKEND      = "formatting-link-end";
// Everything between the brackets.
const ILINK         = "hmd-internal-link";
// The target of a link that has an alias.
const LINKHASALIAS  = "link-has-alias";
// The "|" between target and alias.
const LINKALIASPIPE = "link-alias-pipe";
// The alias.
const LINKALIAS     = "link-alias";

/**
 *  Splits the name of the current node into its parts, e.g.
 *  `formatting-link_formatting-link-start` into `formatting-link` and
 *  `formatting-link-start`.
 *
 *  @param cursor - A cursor at the node; it is not moved.
 *
 *  @returns The parts of the name, in their order.
 *
 *  @issues none (initial implementation)
 */
export function getFragments(cursor: TreeCursor): string[] {
  return cursor.node.type.name.split("_");
}

/**
 *  Returns whether a node is the "[[" of a link.
 *
 *  @param fragments - The parts of the name of a node, see {@link getFragments}.
 *
 *  @returns `true` for the opening brackets, otherwise `false`.
 *
 *  @issues none (initial implementation)
 */
export function isFLinkStart(fragments: string[]): boolean {
  return fragments.includes(FLINK) && fragments.includes(FLINKSTART);
}

/**
 *  Returns whether a node is the "]]" of a link.
 *
 *  @param fragments - The parts of the name of a node, see {@link getFragments}.
 *
 *  @returns `true` for the closing brackets, otherwise `false`.
 *
 *  @issues none (initial implementation)
 */
export function isFLinkEnd(fragments: string[]): boolean {
  return fragments.includes(FLINK) && fragments.includes(FLINKEND);
}

/**
 *  Returns whether a node is the target of a link that has an alias.
 *
 *  @param fragments - The parts of the name of a node, see {@link getFragments}.
 *
 *  @returns `true` for the target of such a link, otherwise `false`.
 *
 *  @issues none (initial implementation)
 */
export function isInternalLinkWithAlias(fragments: string[]): boolean {
  return fragments.includes(ILINK) && fragments.includes(LINKHASALIAS);
}

/**
 *  Returns whether a node is the "|" between the target and the alias of a link.
 *
 *  @param fragments - The parts of the name of a node, see {@link getFragments}.
 *
 *  @returns `true` for the "|" of a link, otherwise `false`.
 *
 *  @issues none (initial implementation)
 */
export function isInternalLinksPipe(fragments: string[]): boolean {
  return fragments.includes(ILINK) && fragments.includes(LINKALIASPIPE);
}

/**
 *  Returns whether a node is the alias of a link.
 *
 *  @param fragments - The parts of the name of a node, see {@link getFragments}.
 *
 *  @returns `true` for the alias of a link, otherwise `false`.
 *
 *  @issues none (initial implementation)
 */
export function isInternalLinksAlias(fragments: string[]): boolean {
  return fragments.includes(ILINK) && fragments.includes(LINKALIAS);
}

/**
 *  Returns whether a node behind the first node of an alias still belongs to it. A
 *  further "|" is a part of the alias.
 *
 *  @param fragments - The parts of the name of a node, see {@link getFragments}.
 *
 *  @returns `true` for a further node of the alias, otherwise `false`.
 *
 *  @issues #41
 */
function isAliasPart(fragments: string[]): boolean {
  return isInternalLinksAlias(fragments) || isInternalLinksPipe(fragments);
}

/**
 *  Moves a cursor behind the nodes of the target or the alias of a link.
 *
 *  @param cursor - A cursor at the first of these nodes; it is moved.
 *  @param isPart - Decides from the parts of its name whether a node still belongs to
 *    them.
 *
 *  @returns `true` if the cursor is at the first node behind them, `false` if there is no
 *           such node.
 *
 *  @issues #43
 */
function moveBehind(cursor: TreeCursor, isPart: (fragments: string[]) => boolean): boolean {
  do {
    if (!cursor.nextSibling()) return false;
  } while (isPart(getFragments(cursor)));

  return true;
}

/**
 *  Continues with `next` if the current node is the expected one.
 *
 *  @param cursor - A cursor at the node to check.
 *  @param match - Decides from the parts of its name whether the node is the expected
 *    one.
 *  @param next - Gets the cursor if the node is the expected one.
 *
 *  @returns The result of `next`, or `null` if the node is another one.
 *
 *  @issues none (initial implementation)
 */
export function onMatchContinue(
  cursor: TreeCursor,
  match: (fragments: string[]) => boolean,
  next: (cursor: TreeCursor) => TreeCursor | null
): TreeCursor | null {
  const fragments = getFragments(cursor);

  if (!match(fragments)) return null;

  return next(cursor);
}

/**
 *  Returns the end of the link that starts at the current node.
 *
 *  A link consists of nodes that follow each other: "[[", one or more nodes of the target,
 *  "|", one or more nodes of the alias and "]]". A link without an alias is not found.
 *
 *  @param cursor - A cursor at the node to check; it is not moved.
 *
 *  @returns A new cursor at the "]]" of the link, or `null` if no complete link with an
 *           alias starts at the node.
 *
 *  @example
 *  ```ts
 *  const end = matchesInternalLink(cursor);
 *  if (end) console.log(`a link from ${cursor.from} to ${end.to}`);
 *  ```
 *
 *  @issues initial implementation, #41, #43
 */
export function matchesInternalLink(cursor: TreeCursor): TreeCursor | null {
  // A cursor of its own: the cursor of the caller stays where it is.
  const probe = cursor.node.cursor();

  return onMatchContinue(probe, (fragments) => {return isFLinkStart(fragments);}, (cursor)=> {
    if (!cursor.nextSibling()) return null;
    else return onMatchContinue( cursor, (fragments) => {return isInternalLinkWithAlias(fragments);}, (cursor)=> {
      if (!moveBehind(cursor, isInternalLinkWithAlias)) return null;
      else return onMatchContinue( cursor, (fragments) => {return isInternalLinksPipe(fragments);}, (cursor)=> {
        if (!cursor.nextSibling()) return null;
        else return onMatchContinue( cursor, (fragments) => {return isInternalLinksAlias(fragments);}, (cursor)=> {
          if (!moveBehind(cursor, isAliasPart)) return null;
          else return onMatchContinue( cursor, (fragments) => {return isFLinkEnd(fragments);}, (cursor)=> {
            // The end of the link.
            return cursor.node.cursor();
          });
        });
      });
    });
  });
}

/**
 *  Marks a link with its link type, in the attribute `data-sld-type`.
 *
 *  The first link type applies whose prefix or emoji stands at the beginning of the
 *  alias. An empty prefix or emoji matches nothing. If no link type matches, nothing is
 *  added.
 *
 *  Spaces in front of an emoji are ignored, as in the reading view. In front of a prefix
 *  they are not: such a prefix is not replaced with the emoji either.
 *
 *  @param builder - Collects the decorations.
 *  @param settings - The link types.
 *  @param spec - Further properties of the decoration, e.g. a class.
 *  @param alias - The alias of the link.
 *  @param startFrom - The position at which the link starts.
 *  @param endTo - The position behind the link.
 *
 *  @issues initial implementation, #2, #41
 */
export function decorate(builder: RangeSetBuilder<Decoration>, settings: PrefixMapping[], spec: MarkDecorationSpec, alias: string, startFrom: number, endTo: number) {
  const visible = toVisibleText(alias);

  for (const setting of settings) {
    if (startsWithMark(alias, setting.prefix) || startsWithMark(visible, setting.emoji)) {
        const attributes = {"data-sld-type": setting.linkType};
        const newspec    = {...spec, attributes: { ...spec.attributes || {}, ...attributes }};
        const decoration = Decoration.mark( newspec );
        return builder.add(startFrom, endTo, decoration);
    }
  }
}

/**
 *  Reports every link with an alias, in the order of the text.
 *
 *  @param view - The editor with the text.
 *  @param cursor - A cursor at the node to start with. It is moved.
 *  @param callback - Gets the start and the end of a link, its target and its alias.
 *
 *  @example
 *  ```ts
 *  findWikiLinks(view, syntaxTree(view.state).cursor(), (from, to, target, alias) => {
 *    console.log(`${target} is called ${alias} at ${from}-${to}`);
 *  });
 *  ```
 *
 *  @issues none (initial implementation)
 */
export function findWikiLinks(view: EditorView, cursor: TreeCursor,
  callback: (startFrom: number, endTo: number, fname: string, alias: string) => void
) {
  /**
   *  Visits the current node, the nodes inside of it and all nodes behind it.
   *
   *  @param cursor - A cursor at the first node; it is moved.
   *
   *  @issues none (initial implementation)
   */
  const traverse = (cursor: TreeCursor) => {
    do {
      // Does a complete link start at this node?
      const matchCursor = matchesInternalLink(cursor);

      if (matchCursor) {
        const from = cursor.node.from;
        const to   = matchCursor.node.to;

        const linkText = view.state.sliceDoc(from, to);
        const [fname, alias] = parseWikiLink(linkText);
        callback(from, to, fname, alias);
      }

      // Links can be inside of other nodes, e.g. in a list.
      if (cursor.firstChild()) {
        traverse(cursor);
        cursor.parent();
      }
    } while (cursor.nextSibling());
  };

  traverse(cursor);
}

/**
 *  Returns the decorations of all links in an editor.
 *
 *  @param view - The editor with the text.
 *  @param settings - The link types.
 *
 *  @returns One decoration for every link that belongs to a link type.
 *
 *  @issues initial implementation, #14
 */
export function buildLinkDecorations(view: EditorView, settings: PrefixMapping[]): DecorationSet {
  const builder = new RangeSetBuilder<Decoration>();
  const tree = syntaxTree(view.state);
  const cursor = tree.cursor();

  findWikiLinks(view, cursor, (startFrom, endTo, _fname, alias) => {
    decorate(builder, settings, {}, alias, startFrom, endTo);
  });

  return builder.finish();
}

/**
 *  Returns the decorations of the aliases that Obsidian splits into several nodes.
 *
 *  @param view - The editor with the text.
 *  @param links - The decorations of the links that belong to a link type, see
 *    {@link buildLinkDecorations}.
 *
 *  @returns One decoration for every such alias. An alias with a single node has none.
 *
 *  @issues #48
 */
export function buildAliasDecorations(view: EditorView, links: DecorationSet): DecorationSet {
  const builder = new RangeSetBuilder<Decoration>();
  const tree    = syntaxTree(view.state);

  links.between(0, view.state.doc.length, (from, to) => {
    const [, alias] = parseWikiLink(view.state.sliceDoc(from, to));
    const aliasFrom = to - 2 - alias.length;
    // Obsidian hides a "|" at the end; it must not count as the last part.
    const aliasTo   = aliasFrom + alias.replace(/\|+$/, "").length;

    if (tree.resolveInner(aliasFrom, 1).to < aliasTo) builder.add(aliasFrom, aliasTo, PARTS);
  });

  return builder.finish();
}
