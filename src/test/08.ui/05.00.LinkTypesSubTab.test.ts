/**
 *  src/test/08.ui/05.00.LinkTypesSubTab.test.ts: ts-notes-smart-link-decorator
 *
 *  The settings page with the table of the link types.
 *
 *//*
 *  Issues:
 *  - #7 Use the ts-obsidian packages for settings, translations and logging
 *  - #11 Cover the suggester, the settings page and the alias replacement with tests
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
import      { App,
              Modal                       } from "obsidian";
import type { PluginSettingsRenderContext } from "ts-obsidian-ui-settings";
import      { generateLinkCss             } from "../../lib/css/linkStyles";
import      { createDefaultSettings       } from "../../lib/settings/SmartLinkSettings";
import type { SmartLinkSettings           } from "../../lib/settings/SmartLinkSettings";
import      { LinkTypesSubTab             } from "../../lib/ui/LinkTypesSubTab";
import      { SmartLinkSettingTab         } from "../../lib/ui/SmartLinkSettingTab";
import      { LOG                         } from "../../lib/utils/log";
import      { notices,
              openPage                    } from "../__mocks__/obsidian";
import      { defined,
              invalid                     } from "../helpers";

// The context of the tab; it counts how often the settings were saved.
type Context = PluginSettingsRenderContext<SmartLinkSettings> & { saves: number };

/**
 *  Returns a context with the default settings.
 *
 *  @param saveSettings - Saves the settings; by default, it always succeeds.
 *
 *  @returns The context.
 *
 *  @issues #7
 */
function context(saveSettings?: () => Promise<void>): Context {
  const result = {
    containerEl: document.createElement("div"), settings: createDefaultSettings(), saves: 0,
    plugin: invalid<Context["plugin"]>({ app: {} }),
    saveSettings: saveSettings ?? (async () => { result.saves++; })
  };

  return result;
}

/**
 *  Shows the tab.
 *
 *  @param ctx - The context of the tab.
 *
 *  @returns The same context.
 *
 *  @issues #7
 */
function render(ctx = context()): Context {
  new LinkTypesSubTab().render(ctx);
  return ctx;
}

/**
 *  Waits until all promises are done.
 *
 *  @returns A promise that is fulfilled afterwards.
 *
 *  @issues #7
 */
const settled = (): Promise<void> => new Promise(resolve => { setTimeout(resolve, 0); });

/**
 *  Returns the rows of the table, without its head.
 *
 *  @param ctx - The context of the tab.
 *
 *  @returns The rows.
 *
 *  @issues #7
 */
const rows    = (ctx: Context): HTMLElement[] => Array.from(ctx.containerEl.querySelectorAll<HTMLElement>("tbody tr"));

/**
 *  Returns a button of a row.
 *
 *  @param row - The row.
 *  @param name - The name of its icon.
 *
 *  @returns The button.
 *
 *  @issues #7
 */
const icon    = (row: HTMLElement | undefined, name: string): HTMLElement => defined(row?.querySelector<HTMLElement>(`[data-icon='${name}']`), name);

/**
 *  Returns the dialog that was opened last.
 *
 *  @returns The dialog.
 *
 *  @issues #7
 */
const dialog  = (): Modal => defined(invalid<{ last: Modal | null }>(Modal).last, "dialog");

/**
 *  Returns the names of all link types in the settings.
 *
 *  @param ctx - The context of the tab.
 *
 *  @returns The names in their order.
 *
 *  @issues #7
 */
const names   = (ctx: Context): string[] => ctx.settings.mappings.map(({ linkType }) => linkType);

/**
 *  Fills in the open dialog and saves it.
 *
 *  @param values - The texts, by the name of their field.
 *
 *  @issues #7
 */
function saveDialog(values: Record<string, string>): void {
  Object.entries(values).forEach(([name, value]) => {
    const input = defined(dialog().contentEl.querySelector<HTMLInputElement>(`[data-name='${name}'] input`), name);
    input.value = value;
    input.dispatchEvent(new Event("input"));
  });
  dialog().close();
}

describe("Running 08.ui/05.00.LinkTypesSubTab.test.ts", () => {
  beforeEach(() => { notices.length = 0; });
  afterEach(() => {
    document.body.replaceChildren();
    vi.restoreAllMocks();
  });

  describe("Testing class LinkTypesSubTab", () => {
    test("has a header", () => { expect(new LinkTypesSubTab().header).toBe("Link types"); });

    test("shows prefix, name and an example of every link type", () => {
      const cells = rows(render()).map(row => Array.from(row.querySelectorAll("td"), cell => cell.textContent));
      expect(cells).toEqual([["@", "person", "🧑Example", ""], [">", "location", "📌Example", ""]]);
    });

    test("builds the example like a link in a note, so that the generated CSS applies", () => {
      const ctx      = render();
      const selector = defined(generateLinkCss(ctx.settings.mappings.slice(0, 1)).split(" {")[0], "selector");
      const links    = Array.from(ctx.containerEl.querySelectorAll("a.internal-link"));

      expect(links.map(link => link.matches(selector))).toEqual([true, false]);
    });

    test("shows the table again without the old one", () => {
      const ctx = render();
      render(ctx);
      expect(ctx.containerEl.querySelectorAll("table")).toHaveLength(1);
    });

    test("adds a link type", async () => {
      const ctx = render();

      defined(ctx.containerEl.querySelector("button"), "add button").click();
      saveDialog({ Prefix: "#", Emoji: "🏷️", Name: "topic" });
      await settled();

      expect(names(ctx)).toEqual(["person", "location", "topic"]);
      expect([ctx.saves, rows(ctx).length]).toEqual([1, 3]);
    });

    test("edits a link type; its own prefix is no duplicate", async () => {
      const ctx = render();

      icon(rows(ctx)[0], "pencil").click();
      saveDialog({ Name: "friend" });
      icon(rows(ctx)[1], "pencil").click();
      saveDialog({ Prefix: "!", Name: "place" });
      await settled();

      expect(ctx.settings.mappings.map(({ prefix, linkType }) => [prefix, linkType])).toEqual([["@", "friend"], ["!", "place"]]);
      expect(ctx.saves).toBe(2);
    });

    test("rejects the prefix of another link type", () => {
      const ctx = render();

      icon(rows(ctx)[1], "pencil").click();
      saveDialog({ Prefix: "@" });

      expect(ctx.settings.mappings.map(({ prefix }) => prefix)).toEqual(["@", ">"]);
    });

    test("adds nothing when the dialog is left with Escape", async () => {
      const ctx = render();

      defined(ctx.containerEl.querySelector("button"), "add button").click();
      dialog().contentEl.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true, cancelable: true }));
      await settled();

      expect([names(ctx).length, rows(ctx).length, ctx.saves]).toEqual([2, 2, 0]);
    });

    test("removes a link type", async () => {
      const ctx = render();

      icon(rows(ctx)[0], "trash-2").click();
      await settled();

      expect(names(ctx)).toEqual(["location"]);
      expect([ctx.saves, rows(ctx).length]).toEqual([1, 1]);
    });

    test("keeps the list the editors use", async () => {
      const ctx = render(), { mappings } = ctx.settings;

      icon(rows(ctx)[0], "trash-2").click();
      await settled();

      expect(ctx.settings.mappings).toBe(mappings);
    });

    test.each([new Error("disk full"), "disk full"])("reports a failed save (%s)", async reason => {
      const notice = vi.spyOn(LOG, "notice").mockImplementation(() => undefined);
      const ctx    = render(context(() => Promise.reject(invalid<Error>(reason))));

      icon(rows(ctx)[0], "trash-2").click();
      await settled();

      expect(notice).toHaveBeenCalledExactlyOnceWith("Smart Link Decorator: The settings could not be saved.", reason);
    });
  });

  describe("Testing class SmartLinkSettingTab", () => {
    test("shows the table, and reports the document of its window first", () => {
      const shown: [Document, number][] = [];
      const { settings } = context();
      const page = new SmartLinkSettingTab(invalid<App>({}), invalid({ app: {}, manifest: { name: "Smart Link Decorator" }, settings, saveSettings: async () => undefined }),
        doc => { shown.push([doc, page.containerEl.querySelectorAll("table").length]); });

      openPage(page);

      expect(shown).toEqual([[document, 0]]);
      expect(page.containerEl.querySelectorAll("tbody tr")).toHaveLength(2);
    });

    test("offers the link types and the suggestion list as tabs", () => {
      const { settings } = context();
      const page = new SmartLinkSettingTab(invalid<App>({}), invalid({ app: {}, manifest: { name: "Smart Link Decorator" }, settings, saveSettings: async () => undefined }), () => undefined);

      openPage(page);
      const tabs = Array.from(page.containerEl.querySelectorAll<HTMLElement>(".plugin-settings-subtab-nav-tab"));
      expect(tabs.map(tab => tab.textContent)).toEqual(["Link types", "Suggestion list"]);

      defined(tabs[1], "the second tab").click();
      expect(page.containerEl.querySelectorAll("select")).toHaveLength(1);
      expect(page.containerEl.querySelectorAll("table")).toHaveLength(0);
    });
  });
});
