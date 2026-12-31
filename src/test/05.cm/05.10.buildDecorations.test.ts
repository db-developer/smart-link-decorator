/**
 *  src/test/05.cm/05.10.buildDecorations.test.ts: ts-notes-smart-link-decorator
 *
 *  A link with an alias is found by the nodes it consists of.
 *
 *//*
 *  Issues:
 *  - initial implementation (before issues were tracked)
 *  - #10 Add ESLint and a type check
 *  - #11 Cover the suggester, the settings page and the alias replacement with tests
 *  - #28 Add file headers and doc comments to all source files
 *  - #41 Links with brackets or a second "|" in the alias are not styled in Live Preview
 *  - #43 Links whose target contains a tag or "*" are not styled in Live Preview
 *
 *  © 2025 - 2027, db-developer.
 *  Licensed under the MIT license.
 *
 *  Contributors: db-developer
 *
 *  Distributed  WITHOUT  ANY WARRANTY;  without  even the  implied
 *  warranty of MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE.
 */
import type { TreeCursor          } from "@lezer/common";
import      { matchesInternalLink } from "../../lib/cm/buildDecorations";
import      { defined,
              invalid             } from "../helpers";

// The name of the node of "[[".
const START  = "formatting-link_formatting-link-start";
// The name of the node of the target.
const PREFIX = "hmd-internal-link_link-has-alias";
// The name of the node of "|".
const PIPE   = "hmd-internal-link_link-alias-pipe";
// The name of the node of the alias.
const ALIAS  = "hmd-internal-link_link-alias";
// The name of the node of "]]".
const END    = "formatting-link_formatting-link-end";

describe( "Running 05.cm/05.10.buildDecorations.test.ts", () => {
  describe("Testing function matchesInternalLink", () => {
    test("matchesInternalLink is defined and is a function", () => {
      expect(matchesInternalLink).toBeDefined();
      expect(typeof matchesInternalLink).toBe("function");
    });

    test("returns a cloned cursor if nodes match expected sequence", () => {
      const nodes = [
        { type: { name: START  }},
        { type: { name: PREFIX }},
        { type: { name: PIPE   }},
        { type: { name: ALIAS  }},
        { type: { name: END    }}
      ];

      let index = 0;

      const cursor = {
        node: {
          cursor() {
            // Simplified: a real cursor returns a copy.
            return cursor;
          },
          type: defined(nodes[index], "a node").type,
        },
        nextSibling() {
          index++;
          if (index >= nodes.length) return false;
          this.node.type = defined(nodes[index], "a node").type;
          return true;
        },
      };

      const result = matchesInternalLink(invalid<TreeCursor>(cursor));
      expect(result).not.toBeNull();
      expect(result).toHaveProperty("node");
    });

    test("returns null if node sequence does not match", () => {
      const nodes = [
        { type: { name: START   }},
        { type: { name: "WRONG" }}
      ];

      let index = 0;
      const cursor = {
        node: { cursor() { return cursor; }, type: defined(nodes[index], "a node").type },
        nextSibling() {
          index++;
          if (index >= nodes.length) return false;
          this.node.type = defined(nodes[index], "a node").type;
          return true;
        },
      };

      const result = matchesInternalLink(invalid<TreeCursor>(cursor));
      expect(result).toBeNull();
    });

    test.each([1, 2, 3, 4, 5, 6, 7])("returns null if the text ends after %i of the nodes", count => {
      const nodes  = [START, PREFIX, PREFIX, PIPE, ALIAS, PIPE, ALIAS, END].slice(0, count);
      const cursor = {
        node: { cursor() { return cursor; }, type: { name: defined(nodes.shift(), "a node") } },
        nextSibling() {
          const name = nodes.shift();
          if (name === undefined) return false;
          this.node.type = { name };
          return true;
        },
      };

      expect(matchesInternalLink(invalid<TreeCursor>(cursor))).toBeNull();
    });
  });
});
