/**
 *  src/test/10.plugin/01.00.SmartLinkDecorator.test.ts: ts-notes-smart-link-decorator
 *
 *  The plugin registers its parts and keeps styles and editors up to date.
 *
 *//*
 *  Issues:
 *  - #11 Cover the suggester, the settings page and the alias replacement with tests
 *
 *  © 2026, db-developer.
 *  Licensed under the MIT license.
 *
 *  Contributors: db-developer
 *
 *  Distributed  WITHOUT  ANY WARRANTY;  without  even the  implied
 *  warranty of MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE.
 */
import type { App,
              PluginManifest      } from "obsidian";
import      { EditorState,
              type Extension      } from "@codemirror/state";
import      { EditorView          } from "@codemirror/view";
import        MainExport            from "../../lib/main";
import      { SmartLinkDecorator  } from "../../lib/plugin";
import      { SmartLinkSettingTab } from "../../lib/settings/SmartLinkSettingTab";
import      { DEFAULT_SETTINGS    } from "../../lib/settings/SmartLinkSettings";
import      { SmartLinkSuggester  } from "../../lib/suggester/SmartLinkSuggester";
import      { MarkdownView,
              type Plugin         } from "../__mocks__/obsidian";
import      { wikilinks           } from "../__mocks__/wikilinks";
import      { defined,
              invalid,
              mapping             } from "../helpers";

// A tab of the workspace.
interface Leaf { view: unknown }

const TEXT = "See [[Anna|🧑Anna]] there.";

/**
 * Returns the plugin in a workspace with the given leaves.
 *
 * - `api`:      what the plugin has registered
 * - `activate`: makes a leaf the active one
 */
function createPlugin(leaves: Leaf[] = [], data: unknown = null) {
  const handlers: ((leaf: Leaf | null) => void)[] = [];
  const workspace = {
    getLeavesOfType:  () => leaves,
    iterateAllLeaves: (callback: (leaf: Leaf) => void) => { leaves.forEach(callback); },
    on(name: string, handler: (leaf: Leaf | null) => void) {
      handlers.push(handler);
      return name;
    }
  };
  const plugin = new SmartLinkDecorator(invalid<App>({ workspace }), invalid<PluginManifest>({}));
  const api    = invalid<Plugin>(plugin);

  api.data = data;
  return { plugin, api, activate: (leaf: Leaf | null) => { handlers.forEach(handler => { handler(leaf); }); } };
}

/**
 * Returns a tab with an editor.
 */
function createLeaf(extensions: Extension = []) {
  const cm = new EditorView({ state: EditorState.create({ doc: TEXT, extensions: [wikilinks, extensions] }) });
  return { cm, view: new MarkdownView({ cm }) };
}

/**
 * Returns the link types an editor shows.
 */
function shownTypes(cm: EditorView): (string | null)[] {
  return Array.from(cm.contentDOM.querySelectorAll("[data-sld-type]")).map(el => el.getAttribute("data-sld-type"));
}

/**
 * Returns the texts of all style elements of the document.
 */
function styles(): string[] {
  return Array.from(document.head.querySelectorAll("style#sld-dynamic-styles")).map(el => el.textContent);
}

describe("Running 10.plugin/01.00.SmartLinkDecorator.test.ts", () => {
  beforeEach(() => {
    document.head.replaceChildren();
    vi.spyOn(console, "log").mockImplementation(() => undefined);
  });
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
      expect(api.events).toEqual(["active-leaf-change"]);
    });

    test("uses the default settings if nothing is saved", async () => {
      const { plugin } = createPlugin();
      await plugin.onload();

      expect(plugin.settings).toEqual(DEFAULT_SETTINGS);
    });

    test("uses the saved settings", async () => {
      const mappings   = [mapping("#", "🏷️", "topic")];
      const { plugin } = createPlugin([], { mappings });
      await plugin.onload();

      expect(plugin.settings).toEqual({ mappings, loaded: true });
    });

    test("adds the styles of all link types", async () => {
      await createPlugin().plugin.onload();

      expect(styles()).toEqual([expect.stringMatching(/"person"[^]*"location"/)]);
    });

    test("decorates links in the reading view with the current settings", async () => {
      const { plugin, api } = createPlugin();
      const block           = document.createElement("div");
      await plugin.onload();
      plugin.settings = { mappings: [mapping("@", "🧑", "friend")], loaded: true };

      block.innerHTML = '<a class="internal-link">🧑Anna</a>';
      api.postProcessors.forEach(postProcess => { postProcess(block, {}); });

      expect(block.querySelector("span")?.getAttribute("data-sld-type")).toBe("friend");
    });

    test("reports an error instead of throwing it", async () => {
      const error      = new Error("not readable");
      const report     = vi.spyOn(console, "error").mockImplementation(() => undefined);
      const { plugin } = createPlugin();
      vi.spyOn(plugin, "loadData").mockRejectedValue(error);
      await plugin.onload();

      expect(report).toHaveBeenCalledWith(expect.stringContaining("failed to load"), error);
    });
  });

  describe("Testing the editors", () => {
    test("decorates links in tabs that are open already", async () => {
      const leaf = createLeaf();
      await createPlugin([leaf]).plugin.onload();

      expect(shownTypes(leaf.cm)).toEqual(["person"]);
    });

    test("decorates links in a tab that becomes active later", async () => {
      const { plugin, activate } = createPlugin();
      const leaf                 = createLeaf();
      await plugin.onload();
      expect(shownTypes(leaf.cm)).toEqual([]);

      activate(leaf);
      expect(shownTypes(leaf.cm)).toEqual(["person"]);
    });

    test("prepares every tab once", async () => {
      const leaf                 = createLeaf();
      const { plugin, activate } = createPlugin([leaf]);
      await plugin.onload();

      const state = leaf.cm.state;
      activate(leaf);
      expect(leaf.cm.state).toBe(state);
    });

    test("prepares an editor again without adding its extensions twice", async () => {
      const leaf       = createLeaf();
      const { plugin } = createPlugin([leaf]);
      await plugin.onload();
      plugin.addCMLinkPluginToEditor(leaf.cm);

      expect(shownTypes(leaf.cm)).toEqual(["person"]);
    });

    test.each<[string, Leaf | null]>([
      ["no tab", null],
      ["a tab without a note", { view: {} }],
      ["a note without an editor", { view: new MarkdownView() }],
      ["a note with an unknown editor", { view: new MarkdownView({}) }]
    ])("accepts %s", async (_name, leaf) => {
      const { plugin, activate } = createPlugin(leaf ? [leaf] : []);
      await plugin.onload();

      expect(() => { activate(leaf); }).not.toThrow();
      expect(() => { plugin.updateAllEditors(); }).not.toThrow();
    });
  });

  describe("Testing saveSettings and loadSettings", () => {
    test("saves the settings and updates styles and open editors", async () => {
      const leaves: ReturnType<typeof createLeaf>[] = [];
      const { plugin, api, activate }               = createPlugin(leaves);
      plugin.settings = { mappings: [mapping("@", "🧑", "person")], loaded: true };
      await plugin.onload();

      // Obsidian adds the registered extensions to every editor; the second tab stays in the background
      const active = createLeaf(invalid<Extension>(api.extensions));
      leaves.push(active, createLeaf(invalid<Extension>(api.extensions)));
      activate(active);
      expect(leaves.map(({ cm }) => shownTypes(cm))).toEqual([["person"], ["person"]]);

      defined(plugin.settings.mappings[0], "the link type").linkType = "friend";
      await plugin.saveSettings();

      expect(api.data).toEqual(plugin.settings);
      expect(styles()).toEqual([expect.stringContaining('"friend"')]);
      expect(leaves.map(({ cm }) => shownTypes(cm))).toEqual([["friend"], ["friend"]]);
    });

    test("loads the settings and saves them", async () => {
      const mappings        = [mapping("#", "🏷️", "topic")];
      const { plugin, api } = createPlugin([], { mappings });
      await plugin.loadSettings();

      expect(plugin.settings).toEqual({ mappings, loaded: false });
      expect(api.data).toEqual(plugin.settings);
      expect(styles()).toEqual([expect.stringContaining('"topic"')]);
    });

    test("loads the default settings if nothing is saved", async () => {
      const { plugin, api } = createPlugin();
      await plugin.loadSettings();

      expect(api.data).toEqual(DEFAULT_SETTINGS);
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
