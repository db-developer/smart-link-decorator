/**
 *  src/lib/css/StyleSheets.ts: ts-notes-smart-link-decorator
 *
 *  Attaches generated CSS to documents, without `<style>` elements.
 *
 *  @module ts-notes-smart-link-decorator/css/StyleSheets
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

/**
 *  One constructed style sheet per document. A constructed sheet belongs to the
 *  document of its window, so every pop-out window needs a sheet of its own.
 */
export class StyleSheets {
  // The style sheet of every document that is open.
  private readonly sheets = new Map<Document, CSSStyleSheet>();
  // The CSS that all style sheets contain at the moment.
  private css = "";

  /**
   *  Adds the current CSS to the document, unless it is there already.
   *
   *  @param doc - The document of a window.
   *
   *  @throws TypeError if there is no document.
   *  @throws Error if the document has no window.
   *
   *  @issues #8
   */
  attach(doc: Document): void {
    if (!doc) throw new TypeError(`StyleSheets.attach: expected a document, got ${String(doc)}`);
    if (this.sheets.has(doc)) return;

    const view = doc.defaultView;
    if (!view) throw new Error("StyleSheets.attach: the document has no window");

    this.forgetClosed();

    const sheet = new view.CSSStyleSheet();
    sheet.replaceSync(this.css);
    doc.adoptedStyleSheets = [...doc.adoptedStyleSheets, sheet];
    this.sheets.set(doc, sheet);
  }

  /**
   *  Replaces the CSS in all documents, and for documents attached later.
   *
   *  @param css - The new CSS.
   *
   *  @issues #8
   */
  update(css: string): void {
    this.css = css;
    this.sheets.forEach(sheet => sheet.replaceSync(css));
  }

  /**
   *  Removes the CSS from the document; other style sheets stay.
   *
   *  @param doc - The document of a window; an unknown one is ignored.
   *
   *  @issues #8
   */
  detach(doc: Document): void {
    const sheet = this.sheets.get(doc);
    if (!sheet) return;

    doc.adoptedStyleSheets = doc.adoptedStyleSheets.filter(other => other !== sheet);
    this.sheets.delete(doc);
  }

  /**
   *  Removes the CSS from all documents.
   *
   *  @issues #8
   */
  detachAll(): void {
    Array.from(this.sheets.keys()).forEach(doc => this.detach(doc));
  }

  /**
   *  Drops the documents of closed windows. Not every window reports that it
   *  closes: the settings window of Obsidian does not.
   *
   *  @issues #8
   */
  private forgetClosed(): void {
    Array.from(this.sheets.keys()).filter(doc => !doc.defaultView).forEach(doc => this.sheets.delete(doc));
  }
}
