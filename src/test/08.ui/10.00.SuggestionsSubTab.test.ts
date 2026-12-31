/**
 *  src/test/08.ui/10.00.SuggestionsSubTab.test.ts: ts-notes-smart-link-decorator
 *
 *  The settings of the suggestion list.
 *
 *//*
 *  Issues:
 *  - #20 Add a setting for the number of characters before aliases are suggested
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
import type { PluginSettingsRenderContext } from "ts-obsidian-ui-settings";
import      { createDefaultSettings       } from "../../lib/settings/SmartLinkSettings";
import type { SmartLinkSettings           } from "../../lib/settings/SmartLinkSettings";
import      { SuggestionsSubTab           } from "../../lib/ui/SuggestionsSubTab";
import      { LOG                         } from "../../lib/utils/log";
import      { setLanguage                 } from "../__mocks__/obsidian";
import      { defined,
              invalid                     } from "../helpers";

// What the tab gets to show the settings.
type Context = PluginSettingsRenderContext<SmartLinkSettings>;

/**
 *  Shows the tab.
 *
 *  @param settings - The settings of the plugin.
 *  @param saveSettings - Saves the settings; by default, it always succeeds.
 *
 *  @returns The element of the tab.
 *
 *  @issues #20
 */
function render(settings: SmartLinkSettings, saveSettings: () => Promise<void> = async () => undefined): HTMLElement {
  const containerEl = document.createElement("div");
  new SuggestionsSubTab().render({ containerEl, settings, saveSettings, plugin: invalid<Context["plugin"]>({ app: {} }) });
  return containerEl;
}

/**
 *  Returns the select box of the tab.
 *
 *  @param el - The element of the tab.
 *
 *  @returns The select box.
 *
 *  @issues #20
 */
const selectOf = (el: HTMLElement): HTMLSelectElement => defined(el.querySelector("select"), "the select box");

/**
 *  Waits until all promises are done.
 *
 *  @returns A promise that is fulfilled afterwards.
 *
 *  @issues #20
 */
const settled  = (): Promise<void> => new Promise(resolve => { setTimeout(resolve, 0); });

/**
 *  Selects an option like a user.
 *
 *  @param el - The element of the tab.
 *  @param value - The value of the option.
 *
 *  @issues #20
 */
function choose(el: HTMLElement, value: string): void {
  selectOf(el).value = value;
  selectOf(el).dispatchEvent(new Event("change"));
}

describe("Running 08.ui/10.00.SuggestionsSubTab.test.ts", () => {
  afterEach(() => {
    setLanguage();
    vi.restoreAllMocks();
  });

  describe("Testing class SuggestionsSubTab", () => {
    test.each([["en", "Suggestion list"], ["de", "Vorschlagsliste"]])("has a header in '%s'", (language, expected) => {
      setLanguage(language);
      expect(new SuggestionsSubTab().header).toBe(expected);
    });

    test.each([
      ["en", ["1 character", "2 characters", "3 characters", "4 characters", "5 characters"]],
      ["de", ["1 Zeichen", "2 Zeichen", "3 Zeichen", "4 Zeichen", "5 Zeichen"]]
    ])("offers 1 to 5 characters in '%s'", (language, expected) => {
      setLanguage(language);
      expect(Array.from(selectOf(render(createDefaultSettings())).options, option => option.text)).toEqual(expected);
    });

    test("explains the setting", () => {
      const { name, desc } = defined(render(createDefaultSettings()).querySelector<HTMLElement>(".setting-item"), "the setting").dataset;
      expect(name).toBe("Suggest aliases from");
      expect(desc).toContain("prefix");
    });

    test.each([1, 2, 5] as const)("shows the current value %i", aliasMinLength => {
      expect(selectOf(render({ ...createDefaultSettings(), aliasMinLength })).value).toBe(String(aliasMinLength));
    });

    test("shows the setting once if it is shown again", () => {
      const containerEl = document.createElement("div");
      const context     = { containerEl, settings: createDefaultSettings(), saveSettings: async () => undefined, plugin: invalid<Context["plugin"]>({ app: {} }) };
      const tab         = new SuggestionsSubTab();

      tab.render(context);
      tab.render(context);
      expect(containerEl.querySelectorAll("select")).toHaveLength(1);
    });

    test("saves a new value as a number", async () => {
      const settings = createDefaultSettings();
      const save     = vi.fn(async () => undefined);

      choose(render(settings, save), "1");
      await settled();

      expect(settings.aliasMinLength).toBe(1);
      expect(save).toHaveBeenCalledTimes(1);
    });

    test("reports a failed save", async () => {
      const notice = vi.spyOn(LOG, "notice").mockImplementation(() => undefined);
      const reason = new Error("disk full");

      choose(render(createDefaultSettings(), () => Promise.reject(reason)), "3");
      await settled();

      expect(notice).toHaveBeenCalledExactlyOnceWith("Smart Link Decorator: The settings could not be saved.", reason);
    });
  });
});
