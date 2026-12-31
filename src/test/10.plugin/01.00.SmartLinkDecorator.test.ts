/**
 *  src/test/10.plugin/01.00.SmartLinkDecorator.test.ts: ts-notes-smart-link-decorator
 *
 *  The plugin registers its parts and keeps styles and editors up to date.
 *
 *//*
 *  Issues:
 *  - #5 The plugin leaves its styles behind when it is disabled
 *  - #7 Use the ts-obsidian packages for settings, translations and logging
 *  - #8 Attach the styles without style elements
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
import type { App,
              PluginManifest        } from "obsidian";
import      { EditorState,
              type Extension        } from "@codemirror/state";
import      { EditorView            } from "@codemirror/view";
import        MainExport              from "../../lib/main";
import      { SmartLinkDecorator    } from "../../lib/plugin";
import      { createDefaultSettings } from "../../lib/settings/SmartLinkSettings";
import      { SmartLinkSuggester    } from "../../lib/suggester/SmartLinkSuggester";
import type { PrefixMapping         } from "../../lib/types/PrefixMapping";
import      { SmartLinkSettingTab   } from "../../lib/ui/SmartLinkSettingTab";
import      { LOG                   } from "../../lib/utils/log";
import      { MarkdownView,
              openPage,
              type Plugin           } from "../__mocks__/obsidian";
import      { wikilinks             } from "../__mocks__/wikilinks";
import      { createDocument,
              defined,
              invalid,
              mapping,
              OTHERSHEET,
              resetWindows,
              sheetTexts            } from "../helpers";

// A tab of the workspace.
interface Leaf { view: unknown }

// A note with a link of the type "person".
const TEXT = "See [[Anna|🧑Anna]] there.";

/**
 *  Returns the plugin in a workspace with the given tabs.
 *
 *  - `api`: what the plugin has registered
 *  - `emit`: reports an event of the workspace
 *  - `ready`: reports that Obsidian has started; the tabs exist from then on
 *
 *  @param leaves - The tabs.
 *  @param data - The saved settings; `null` if there are none.
 *
 *  @returns The plugin and the parts named above.
 *
 *  @issues #11
 */
function createPlugin(leaves: Leaf[] = [], data: unknown = null) {
  const handlers = new Map<string, (value: unknown) => void>();
  let ready = (): void => undefined;
  const workspace = {
    getLeavesOfType:  () => leaves,
    iterateAllLeaves: (callback: (leaf: Leaf) => void) => { leaves.forEach(callback); },
    onLayoutReady(callback: () => void) { ready = callback; },
    on(name: string, handler: (value: unknown) => void) {
      handlers.set(name, handler);
      return name;
    }
  };
  const plugin = new SmartLinkDecorator(invalid<App>({ workspace, vault: { getConfig: () => null } }), invalid<PluginManifest>({ name: "Smart Link Decorator" }));
  const api    = invalid<Plugin>(plugin);

  api.data = data;
  return {
    plugin,
    api,
    emit:  (name: "window-open" | "window-close", doc: Document) => { handlers.get(name)?.({ doc }); },
    ready: () => { ready(); }
  };
}

/**
 *  Returns a tab with an editor.
 *
 *  @param extensions - The extensions of the editor.
 *
 *  @returns The tab, its view and the editor.
 *
 *  @issues #11
 */
function createLeaf(extensions: Extension = []) {
  const cm = new EditorView({ state: EditorState.create({ doc: TEXT, extensions: [wikilinks, extensions] }) });
  return { cm, view: new MarkdownView({ cm }) };
}

/**
 *  Returns the link types that an editor shows.
 *
 *  @param cm - The editor.
 *
 *  @returns The link types in the order of the links.
 *
 *  @issues #11
 */
function shownTypes(cm: EditorView): (string | null)[] {
  return Array.from(cm.contentDOM.querySelectorAll("[data-sld-type]")).map(el => el.getAttribute("data-sld-type"));
}

/**
 *  Replaces the link types in the settings, as the settings page does.
 *
 *  @param plugin - The plugin.
 *  @param mappings - The new link types.
 *
 *  @issues #7
 */
function setMappings(plugin: SmartLinkDecorator, ...mappings: PrefixMapping[]): void {
  plugin.settings.mappings.splice(0, Infinity, ...mappings);
}

describe("Running 10.plugin/01.00.SmartLinkDecorator.test.ts", () => {
  beforeEach(() => { resetWindows(); });
  afterEach(() => { vi.restoreAllMocks(); });

  test("is the default export of the bundle", () => {
    expect(MainExport).toBe(SmartLinkDecorator);
  });

  describe("Testing onload", () => {
    test("registers the settings page, the suggester, the post processor and the editor extensions", async () => {
      const { plugin, api } = createPlugin();
      await plugin.onload();

      expect(api.tabs).toEqual([expect.any(SmartLinkSettingTab)]);
      expect(api.suggesters).toEqual([expect.any(SmartLinkSuggester)]);
      expect(api.postProcessors).toHaveLength(1);
      expect(api.extensions).toHaveLength(1);
      expect(api.events).toEqual(["window-open", "window-close"]);
    });

    test("uses the default settings if nothing is saved", async () => {
      const { plugin } = createPlugin();
      await plugin.onload();

      expect(plugin.settings).toEqual(createDefaultSettings());
    });

    test("uses the saved settings", async () => {
      const mappings   = [mapping("#", "🏷️", "topic")];
      const { plugin } = createPlugin([], { mappings, aliasMinLength: 3 });
      await plugin.onload();

      expect(plugin.settings).toEqual({ mappings, aliasMinLength: 3 });
    });

    test("decorates links in the reading view with the current settings", async () => {
      const { plugin, api } = createPlugin();
      const block           = document.createElement("div");
      await plugin.onload();
      setMappings(plugin, mapping("@", "🧑", "friend"));

      block.innerHTML = '<a class="internal-link">🧑Anna</a>';
      api.postProcessors.forEach(postProcess => { postProcess(block, {}); });

      expect(block.querySelector("span")?.getAttribute("data-sld-type")).toBe("friend");
    });

    test("reports an error instead of throwing it", async () => {
      const error      = new Error("not readable");
      const report     = vi.spyOn(LOG, "notice").mockImplementation(() => undefined);
      const { plugin } = createPlugin();
      vi.spyOn(plugin, "loadData").mockRejectedValue(error);
      await plugin.onload();

      expect(report).toHaveBeenCalledExactlyOnceWith("Smart Link Decorator: The plugin could not be started.", error);
    });
  });

  describe("Testing the editors", () => {
    test("leaves it to Obsidian to add the extensions to the editors", async () => {
      const leaf  = createLeaf();
      const state = leaf.cm.state;
      await createPlugin([leaf]).plugin.onload();

      expect(leaf.cm.state).toBe(state);
    });

    test("marks a link once, also after the settings have been saved", async () => {
      const leaves: ReturnType<typeof createLeaf>[] = [];
      const { plugin, api }                         = createPlugin(leaves);
      await plugin.onload();
      const leaf = createLeaf(invalid<Extension>(api.extensions));
      leaves.push(leaf);
      expect(shownTypes(leaf.cm)).toEqual(["person"]);

      await plugin.saveSettings();
      expect(shownTypes(leaf.cm)).toEqual(["person"]);
    });

    test("shows the current settings in a tab that is opened later", async () => {
      const { plugin, api } = createPlugin();
      await plugin.onload();
      setMappings(plugin, mapping("@", "🧑", "friend"));
      await plugin.saveSettings();

      expect(shownTypes(createLeaf(invalid<Extension>(api.extensions)).cm)).toEqual(["friend"]);
    });

    test.each<[string, Leaf]>([
      ["a tab without a note", { view: { containerEl: document.createElement("div") } }],
      ["a note without an editor", { view: new MarkdownView() }],
      ["a note with an unknown editor", { view: new MarkdownView({}) }]
    ])("accepts %s", async (_name, leaf) => {
      const { plugin } = createPlugin([leaf]);
      await plugin.onload();

      expect(() => { plugin.updateAllEditors(); }).not.toThrow();
    });
  });

  describe("Testing links that Obsidian has rendered already", () => {
    // Obsidian renders tables and callouts of an open note only once, also in Live Preview.
    const TABLE = '<table><tr><td><a class="internal-link">🧑Anna</a></td><td><a class="internal-link">Anna</a></td></tr></table>';
    const types = (view: MarkdownView): (string | null)[] =>
      Array.from(view.containerEl.querySelectorAll("a")).map(link => link.closest("[data-sld-type]")?.getAttribute("data-sld-type") ?? null);

    test("decorates them when the plugin is enabled", async () => {
      const leaf = createLeaf();
      leaf.view.containerEl.innerHTML = TABLE;
      await createPlugin([leaf]).plugin.onload();

      expect(types(leaf.view)).toEqual(["person", null]);
      expect(leaf.view.rerenders).toBe(1);
    });

    test("decorates them again when the settings change", async () => {
      const leaf       = createLeaf();
      const { plugin } = createPlugin([leaf]);
      leaf.view.containerEl.innerHTML = TABLE;
      await plugin.onload();

      setMappings(plugin, mapping("@", "🧑", "friend"));
      await plugin.saveSettings();

      expect(types(leaf.view)).toEqual(["friend", null]);
      expect(leaf.view.rerenders).toBe(2);
    });
  });

  describe("Testing saveSettings and loadSettings", () => {
    test("saves the settings and updates open editors", async () => {
      const leaves: ReturnType<typeof createLeaf>[] = [];
      const { plugin, api }                         = createPlugin(leaves, { mappings: [mapping("@", "🧑", "person")] });
      await plugin.onload();

      // Obsidian adds the registered extensions to every editor
      leaves.push(createLeaf(invalid<Extension>(api.extensions)), createLeaf(invalid<Extension>(api.extensions)));
      expect(leaves.map(({ cm }) => shownTypes(cm))).toEqual([["person"], ["person"]]);

      defined(plugin.settings.mappings[0], "the link type").linkType = "friend";
      await plugin.saveSettings();

      expect(api.data).toEqual(plugin.settings);
      expect(leaves.map(({ cm }) => shownTypes(cm))).toEqual([["friend"], ["friend"]]);
    });

    test("reads the settings of version 1.1.1", async () => {
      const { plugin } = createPlugin([], { mappings: [{ prefix: "#", emoji: "🏷️", linkType: "topic", color: "#ff0000", background: "rgba(0,0,255,0.15)", backgroundAlpha: 0.15, underline: true }], loaded: true });
      await plugin.loadSettings();

      expect(plugin.settings.mappings).toEqual([{ prefix: "#", emoji: "🏷️", linkType: "topic", color: "#ff0000", colorOpacity: 100, background: "#0000ff", backgroundOpacity: 15, underline: true }]);
    });

    test.each([[{ mappings: [] }], [{ mappings: [], aliasMinLength: 0 }], [{ mappings: [], aliasMinLength: null }]])("suggests aliases from the second character on with the saved settings %j", async data => {
      const { plugin } = createPlugin([], data);
      await plugin.loadSettings();

      expect(plugin.settings.aliasMinLength).toBe(2);
    });

    test("saves nothing when it loads the settings", async () => {
      const { plugin, api } = createPlugin();
      await plugin.loadSettings();

      expect(api.data).toBeNull();
    });

    test("does not share the default settings with another plugin", async () => {
      const first = createPlugin().plugin, second = createPlugin().plugin;
      await first.loadSettings();
      await second.loadSettings();

      setMappings(first);
      expect(second.settings).toEqual(createDefaultSettings());
    });
  });

  describe("Testing onExternalSettingsChange", () => {
    test("applies settings that were changed outside, e.g. by a sync", async () => {
      const leaves: ReturnType<typeof createLeaf>[] = [];
      const { plugin, api, ready }                  = createPlugin(leaves);
      await plugin.onload();
      const leaf         = createLeaf(invalid<Extension>(api.extensions));
      const { mappings } = plugin.settings;
      leaves.push(leaf);
      ready();

      api.data = { mappings: [mapping("@", "🧑", "friend")] };
      await plugin.onExternalSettingsChange();

      expect(shownTypes(leaf.cm)).toEqual(["friend"]);
      expect(sheetTexts(document)).toEqual([expect.stringContaining('"friend"')]);
      // the editors keep the list they were given
      expect(plugin.settings.mappings).toBe(mappings);
    });
  });

  describe("Testing the settings page", () => {
    test("gets the styles, also if it has a window of its own", async () => {
      const popout          = createDocument();
      const { plugin, api } = createPlugin();
      await plugin.onload();

      const page = invalid<SmartLinkSettingTab>(api.tabs[0]);
      popout.body.append(page.containerEl);
      openPage(page);

      expect(sheetTexts(popout)).toEqual([OTHERSHEET, expect.stringContaining('"person"')]);
    });
  });

  describe("Testing the styles", () => {
    const styles: unknown[] = [expect.stringMatching(/"person"[^]*"location"/)];

    test("styles the links in all windows that are open when Obsidian has started", async () => {
      const popout            = createDocument();
      const { plugin, ready } = createPlugin([createLeaf(), { view: { containerEl: { ownerDocument: popout } } }]);
      await plugin.onload();
      ready();

      expect(sheetTexts(document)).toEqual(styles);
      expect(sheetTexts(popout)).toEqual([OTHERSHEET, ...styles]);
    });

    test("styles the links in a window that is opened later, until it closes", async () => {
      const popout           = createDocument();
      const { plugin, emit } = createPlugin();
      await plugin.onload();

      emit("window-open", popout);
      expect(sheetTexts(popout)).toEqual([OTHERSHEET, ...styles]);

      emit("window-close", popout);
      expect(sheetTexts(popout)).toEqual([OTHERSHEET]);
    });

    test("applies changed settings in all windows at once", async () => {
      const popout                  = createDocument();
      const { plugin, emit, ready } = createPlugin([createLeaf()]);
      await plugin.onload();
      ready();
      emit("window-open", popout);

      setMappings(plugin, mapping("#", "🏷️", "topic"));
      await plugin.saveSettings();

      expect(sheetTexts(document)).toEqual([expect.stringContaining('"topic"')]);
      expect(sheetTexts(popout)).toEqual([OTHERSHEET, expect.stringContaining('"topic"')]);
    });

    test("creates no style elements", async () => {
      const { plugin, ready } = createPlugin([createLeaf()]);
      const before            = document.querySelectorAll("style").length;
      await plugin.onload();
      ready();
      await plugin.saveSettings();

      expect(document.querySelectorAll("style")).toHaveLength(before);
    });

    test("removes the styles from all windows when the plugin is disabled", async () => {
      const popout                  = createDocument();
      const { plugin, emit, ready } = createPlugin([createLeaf()]);
      await plugin.onload();
      ready();
      emit("window-open", popout);
      plugin.onunload();

      expect(sheetTexts(document)).toEqual([]);
      expect(sheetTexts(popout)).toEqual([OTHERSHEET]);
    });

    test("adds no styles if the plugin is disabled before Obsidian has started", async () => {
      const { plugin, ready } = createPlugin([createLeaf()]);
      await plugin.onload();
      plugin.onunload();
      ready();

      expect(sheetTexts(document)).toEqual([]);
    });
  });

  describe("Testing onunload", () => {
    test("does not throw", async () => {
      const { plugin } = createPlugin();
      await plugin.onload();

      expect(() => { plugin.onunload(); }).not.toThrow();
    });
  });
});
