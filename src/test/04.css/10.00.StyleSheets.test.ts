/**
 *  src/test/04.css/10.00.StyleSheets.test.ts: ts-notes-smart-link-decorator
 *
 *  Style sheets in the documents of the main window and the pop-out windows.
 *
 *//*
 *  Issues:
 *  - #8 Attach the styles without style elements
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
import { StyleSheets } from "../../lib/css/StyleSheets";
import { createDocument,
         invalid,
         OTHERSHEET,
         resetWindows,
         sheetTexts  } from "../helpers";

// The CSS before a change.
const FIRST  = ".first { color: blue; }";
// The CSS after a change.
const SECOND = ".second { color: green; }";

describe("Running 04.css/10.00.StyleSheets.test.ts", () => {
  afterEach(resetWindows);

  describe("Testing parameters of class StyleSheets", () => {
    test.each([null, undefined])("throws a TypeError for the document %s", value => {
      expect(() => { new StyleSheets().attach(invalid<Document>(value)); }).toThrow(TypeError);
    });

    test("throws an error for a document without a window", () => {
      const doc = document.implementation.createHTMLDocument();

      expect(() => { new StyleSheets().attach(doc); }).toThrow("document has no window");
    });

    test.each([null, undefined])("ignores %s in detach", value => {
      expect(() => { new StyleSheets().detach(invalid<Document>(value)); }).not.toThrow();
    });
  });

  describe("Testing class StyleSheets", () => {
    test("adds its sheet once per document, behind the existing ones", () => {
      const doc = createDocument(), sheets = new StyleSheets();

      sheets.update(FIRST);
      sheets.attach(doc);
      sheets.attach(doc);

      expect(sheetTexts(doc)).toEqual([OTHERSHEET, FIRST]);
    });

    test("updates all documents at once", () => {
      const docs = [document, createDocument()], sheets = new StyleSheets();

      docs.forEach(doc => { sheets.attach(doc); });
      sheets.update(SECOND);

      expect(docs.map(sheetTexts)).toEqual([[SECOND], [OTHERSHEET, SECOND]]);
    });

    test("removes only its own sheet, from one document or from all", () => {
      const docs = [createDocument(), createDocument()], [first] = docs, sheets = new StyleSheets();
      sheets.update(FIRST);
      docs.forEach(doc => { sheets.attach(doc); });

      sheets.detach(invalid<Document>(first));
      expect(docs.map(sheetTexts)).toEqual([[OTHERSHEET], [OTHERSHEET, FIRST]]);

      sheets.detachAll();
      expect(docs.map(sheetTexts)).toEqual([[OTHERSHEET], [OTHERSHEET]]);
    });

    test("forgets a window that has closed without saying so", () => {
      const closed = createDocument(), sheets = new StyleSheets();
      sheets.update(FIRST);
      sheets.attach(closed);

      // as in the browser; jsdom keeps the window
      Object.defineProperty(closed, "defaultView", { value: null });
      sheets.attach(document);
      sheets.update(SECOND);

      expect([closed, document].map(sheetTexts)).toEqual([[OTHERSHEET, FIRST], [SECOND]]);
    });
  });
});
