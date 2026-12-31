import type { TreeCursor          } from "@lezer/common";
import      { matchesInternalLink } from "../../lib/cm/buildDecorations";
import      { defined,
              invalid             } from "../helpers";

const START  = "formatting-link_formatting-link-start";   // [[
const PREFIX = "hmd-internal-link_link-has-alias";        // prefix
const PIPE   = "hmd-internal-link_link-alias-pipe";       // |
const ALIAS  = "hmd-internal-link_link-alias";            // alias
const END    = "formatting-link_formatting-link-end";     // ]]

describe( "Running 05.cm/05.10.buildDecorations.test.ts", () => {
  /**
   * Testing function matchesInternalLink
   */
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
            return cursor; // simplified clone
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

    test.each([1, 2, 3, 4])("returns null if the text ends after %i of the five nodes", count => {
      const nodes  = [START, PREFIX, PIPE, ALIAS, END].slice(0, count);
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
