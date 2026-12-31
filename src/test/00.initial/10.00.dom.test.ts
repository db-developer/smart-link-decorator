/**
 *  src/test/00.initial/10.00.dom.test.ts: ts-notes-smart-link-decorator
 *
 *  The test environment has a DOM.
 *
 *//*
 *  Issues:
 *  - initial implementation (before issues were tracked)
 *  - #10 Add ESLint and a type check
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
describe( "Running 00.initial/10.00.dom.test.ts", () => {
  test("Initially testing DOM renderer", () => {
    const el = document.createElement("div");
    el.textContent = "Hallo Welt";
    expect(el.textContent).toBe("Hallo Welt");
  });
});