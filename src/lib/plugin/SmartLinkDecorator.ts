import { App,
         MarkdownView,
         PluginManifest,
         WorkspaceLeaf                      } from "obsidian";
import { Compartment,
         StateEffect                        } from "@codemirror/state";
import { EditorView                         } from "@codemirror/view";
import { AbstractObsidianPluginWithSettings } from "ts-obsidian-plugin";
import { CMLinkAliasReplacementPlugin       } from "../cm/CMLinkAliasReplacementPlugin";
import { CMLinkDecoratorPlugin              } from "../cm/CMLinkDecoratorPlugin";
import { SLD_SettingsFacet                  } from "../cm/SettingsFacet";
import { generateLinkCss                    } from "../css/linkStyles";
import { StyleSheets                        } from "../css/StyleSheets";
import { MarkdownPostProcessorPlugin        } from "../dom/MarkdownPostProcessorPlugin";
import { InternalLinkPostProcessorPlugin    } from "../dom/InternalLinkPostProcessorPlugin";
import { I18N,
         I18NService                        } from "../i18n";
import { toMappings                         } from "../settings/convert";
import { createDefaultSettings,
         SmartLinkSettings                  } from "../settings/SmartLinkSettings";
import { SmartLinkSuggester                 } from "../suggester/SmartLinkSuggester";
import { PrefixMapping                      } from "../types/PrefixMapping";
import { SmartLinkSettingTab                } from "../ui";
import { LOG,
         PLUGINNAME                         } from "../utils/log";

declare module "obsidian" {
  interface Editor {
    // Internal property of Obsidian: the CodeMirror 6 view behind the editor.
    cm?: EditorView;
  }
}

/**
 * Smart Link Decorator Plugin for Obsidian.
 *
 * This plugin enhances Markdown editors with dynamic link decorations
 * based on user-configurable prefix mappings. It integrates deeply
 * with CodeMirror 6, using:
 *
 * - A dedicated `SLD_SettingsFacet` to store prefix mapping configurations.
 * - A `Compartment` per editor to allow dynamic reconfiguration without
 *   rebuilding the entire editor state.
 * - A `CMLinkDecoratorPlugin` ViewPlugin to apply decorations and react
 *   to facet changes.
 *
 * Key responsibilities:
 * 1. Persist and manage plugin settings (settings).
 * 2. Style the links in all windows with CSS derived from the mappings.
 * 3. Ensure all open and future Markdown editors observe the latest settings.
 * 4. Clean up resources on plugin unload (e.g., removing the styles).
 *
 * Notes:
 * - Uses WeakMaps/WeakSets to track per-editor and per-leaf state without
 *   preventing garbage collection.
 * - Lifecycle methods (onload/onunload) manage initialization and cleanup.
 * - Settings changes propagate via the settings compartment, triggering
 *   editor plugin updates deterministically.
 */
export class SmartLinkDecorator extends AbstractObsidianPluginWithSettings<SmartLinkSettings> {
  // Initialized during onload(); guaranteed to be available for the plugin lifetime.
  private suggester!: SmartLinkSuggester;

  /*
   *  The link types of the settings. The editors keep this array, so its content is
   *  replaced when the settings are loaded, never the array.
   */
  private readonly mappings: PrefixMapping[] = [];

  // Maps individual CodeMirror EditorView instances to their corresponding
  // configuration compartments.
  // A WeakMap is used so entries are automatically garbage-collected when
  // an EditorView is destroyed.
  private cmCompartmentMap = new WeakMap<EditorView, Compartment>();

  // Tracks Markdown views that have already been processed by the plugin
  // to avoid duplicate initialization or observer attachment.
  // WeakSet ensures no strong references are kept to closed views.
  private processedLeaves = new WeakSet<MarkdownView>();

  // Compartment used to dynamically reconfigure CodeMirror extensions that
  // depend on plugin settings (e.g. SLD_SettingsFacet) without rebuilding
  // the entire editor configuration.
  private settingsCompartment = new Compartment();

  // The CSS of the link types, in the documents of all windows.
  private readonly styleSheets = new StyleSheets();

  // Whether the plugin has been disabled, possibly before Obsidian has started.
  private isUnloaded = false;

  /**
   * Creates the plugin and sets the language of its texts.
   *
   * @param app - The app of Obsidian.
   * @param manifest - The manifest of the plugin.
   *
   * @issues #7
   */
  constructor(app: App, manifest: PluginManifest) {
    super(app, manifest);
    I18NService.init({ app });
  }

  /**
   * Returns the settings for a vault without saved settings.
   *
   * @returns New default settings.
   *
   * @issues #7
   */
  getDefaultSettings(): SmartLinkSettings {
    return createDefaultSettings();
  }

  /**
   * Plugin entry point.
   *
   * This method is called by Obsidian when the plugin is loaded.
   * It initializes persistent settings, registers editor extensions,
   * styles the links in all windows, and sets up observers for newly created views.
   */
  override async onload() {
    try {
      await this.loadSettings();

      // The settings page shows its examples with the styles of the link types.
      this.addSettingTab(new SmartLinkSettingTab(this.app, this, doc => { this.styleSheets.attach(doc); }));

      // Initialize and register the editor suggester.
      // registerEditorSuggest() binds the suggester to the editor lifecycle and
      // ensures automatic cleanup when the plugin is unloaded.
      this.suggester = new SmartLinkSuggester(this.app, this);
      this.registerEditorSuggest(this.suggester);

      // Register a Markdown post-processor with Obsidian
      // This will be called for each rendered Markdown block
      this.registerMarkdownPostProcessor((el, ctx) => {
        // Initialize the InternalLinkPostProcessorPlugin with the current plugin settings
        // `init` creates an instance and injects the settings
        // Next: Execute the post-processing on the current Markdown element
        // `el` is the root HTMLElement of the Markdown block
        // `ctx` is the Obsidian post-processing context for this block
        MarkdownPostProcessorPlugin.init(InternalLinkPostProcessorPlugin, this.settings).postProcess(el, ctx);
      });

      // Register CodeMirror 6 extensions.
      //
      // - CMLinkDecoratorPlugin implements the editor behavior.
      // - settingsCompartment wraps the settings facet to allow
      //   dynamic reconfiguration when plugin settings change.
      this.registerEditorExtension([
        CMLinkDecoratorPlugin,
        CMLinkAliasReplacementPlugin,
        this.settingsCompartment.of(
          SLD_SettingsFacet.of(this.settings.mappings)
        )
      ]);

      // Style the links in all windows with the current settings.
      this.initStyles();

      // Initialize observers that attach the CMLinkDecoratorPlugin to
      // newly created Markdown views (e.g. pane switches or new tabs).
      //
      // Preconditions:
      // - Settings are loaded.
      // - The CSS of the link types is generated.
      this.initViewObservers();

      // Notes can be open already when the plugin is enabled.
      this.decorateRenderedLinks();
    }
    catch (error) {
      LOG.notice(`${PLUGINNAME}: ${I18N("error.load")}`, error);
    }
  }

  /**
   * Cleans up all resources allocated by the plugin.
   *
   * This method is called when the plugin is unloaded (e.g. app shutdown
   * or plugin reload). Only resources with external lifecycles need to be
   * explicitly released.
   */
  override onunload() {
    this.isUnloaded = true;
    this.styleSheets.detachAll();

    /**
     * No further cleanup is required:
     *
     * - WeakMap (cmCompartmentMap) and WeakSet (processedLeaves)
     *   are garbage-collected automatically once their keys disappear.
     *
     * - settingsCompartment is a CodeMirror configuration primitive
     *   without external resources.
     *
     * - settings is plain data.
     *
     * - suggester cannot be null and will be re-assigned in next onload
     *   (if required)
     */
  }

  /**
   * Loads the saved settings, or the default settings if there are none. Settings
   * of version 1.1.1 are converted; the file changes only with the next save.
   *
   * @returns A promise that is fulfilled when the settings are loaded.
   *
   * @issues #7
   */
  override async loadSettings(): Promise<void> {
    await super.loadSettings();

    this.mappings.splice(0, Infinity, ...toMappings(this.settings.mappings));
    this.settings.mappings = this.mappings;
  }

  /**
   * Saves the settings and displays the links with them.
   *
   * @returns A promise that is rejected if the settings cannot be saved.
   *
   * @issues #7
   */
  override async saveSettings(): Promise<void> {
    await super.saveSettings();
    this.applySettings();
  }

  /**
   * Displays the links again after the settings were changed outside of this window,
   * e.g. by a sync.
   *
   * @returns A promise that is fulfilled when the new settings apply.
   *
   * @issues #7
   */
  override async onExternalSettingsChange(): Promise<void> {
    await super.onExternalSettingsChange();
    this.applySettings();
  }

  /**
   * Applies the settings to the styles in all windows, to all open editors and to
   * the links that Obsidian has rendered already.
   *
   * @issues #7
   */
  private applySettings(): void {
    this.updateStyles();
    this.updateAllEditors();
    this.decorateRenderedLinks();
  }
  /**
   * Propagates updated plugin settings to all open Markdown editors.
   *
   * This method iterates over every active Markdown view and dispatches a
   * CodeMirror transaction that reconfigures the settings compartment.
   * Only the compartment containing `SLD_SettingsFacet` is reconfigured,
   * leaving all other editor extensions and plugins untouched.
   *
   * The reconfiguration causes CodeMirror to:
   * - rebuild the facet value using the new `mappings`
   * - trigger `update()` calls in interested ViewPlugins
   *
   * Notes:
   * - Each Markdown view owns its own EditorState and must be updated individually.
   * - Optional chaining (`?.`) guards against views that do not currently expose
   *   a CodeMirror EditorView.
   */
  updateAllEditors() {
    for (const view of this.getAllMarkdownViews()) {
      this.getMarkdownViewsEditorView(view)?.dispatch({
        effects: this.settingsCompartment.reconfigure(
          SLD_SettingsFacet.of(this.settings.mappings)
        )
      });
    }
  }

  /**
   * Styles the links in all windows: those that are open already, and those that
   * are opened later.
   *
   * A style sheet belongs to the document of its window, so every pop-out window
   * gets one of its own and loses it when it closes.
   *
   * @issues #8
   */
  private initStyles(): void {
    this.updateStyles();

    this.registerEvent(this.app.workspace.on("window-open",  win => { this.styleSheets.attach(win.doc); }));
    this.registerEvent(this.app.workspace.on("window-close", win => { this.styleSheets.detach(win.doc); }));

    // during the start of Obsidian there are no tabs yet, and so no windows to find
    this.app.workspace.onLayoutReady(() => { this.attachToOpenWindows(); });
  }

  /**
   * Styles the links in all windows that are open, unless the plugin has been
   * disabled in the meantime.
   *
   * @issues #8
   */
  private attachToOpenWindows(): void {
    if (this.isUnloaded) return;

    this.app.workspace.iterateAllLeaves(leaf => { this.styleSheets.attach(leaf.view.containerEl.ownerDocument); });
  }

  /**
   * Generates the CSS of the link types again, for all windows.
   *
   * @issues #8
   */
  private updateStyles(): void {
    this.styleSheets.update(generateLinkCss(this.settings.mappings));
  }

  /**
   * Decorates the links that Obsidian has rendered already.
   *
   * Obsidian renders the tables and callouts of an open note only once, also in
   * Live Preview, and does not ask the post processor for them again. Their links
   * are decorated in place; the reading view is rendered again, because it keeps
   * parts of a long note outside of the document.
   */
  private decorateRenderedLinks(): void {
    for (const view of this.getAllMarkdownViews()) {
      view.previewMode.rerender(true);
      MarkdownPostProcessorPlugin.init(InternalLinkPostProcessorPlugin, this.settings).postProcess(view.containerEl);
    }
  }

  /**
   * Returns all currently open Markdown views.
   *
   * Obsidian may have multiple Markdown editors open at the same time
   * (splits, panes, background tabs). Each view represents one editor
   * instance with its own lifecycle.
   */
  getAllMarkdownViews(): MarkdownView[] {
    return this.app.workspace.getLeavesOfType("markdown")
      .map(leaf => leaf.view)
      .filter((view): view is MarkdownView => view instanceof MarkdownView);
  }

  /**
   * Initializes observers for MarkdownView leaves to automatically attach
   * the CM link plugin to their EditorView instances.
   *
   * This method performs two main tasks:
   *
   * 1. **Initial processing of already open MarkdownViews**
   *    - Iterates through all leaves in the workspace.
   *    - For each leaf that is a MarkdownView and has not yet been processed,
   *      retrieves the underlying CodeMirror EditorView and installs the plugin.
   *    - Marks the leaf as processed to prevent duplicate installations.
   *
   * 2. **Observation of newly activated leaves**
   *    - Registers a listener on the "active-leaf-change" event.
   *    - When a leaf becomes active, it checks if it is a MarkdownView and not
   *      already processed.
   *    - Installs the plugin on the underlying EditorView if applicable.
   *
   * Notes:
   * - The helper function `processLeaf` encapsulates the logic for a single leaf.
   *   It uses an arrow function to correctly capture the plugin instance `this`.
   * - The WeakSet `processedLeaves` tracks leaves that already received the
   *   plugin to avoid re-installation.
   * - The old "layout-change" listener is removed, because it triggers for many
   *   unrelated layout modifications and is too broad for this use case.
   */
  private initViewObservers() {
    // Helper function to process a single leaf
    const processLeaf = (leaf: WorkspaceLeaf | null) => {
      const mdView = leaf?.view;

      // Skip if leaf is null, not a MarkdownView, or already processed
      if (!mdView || !(mdView instanceof MarkdownView) ||
          this.processedLeaves.has(mdView)) return;

      // Retrieve the underlying EditorView and install the plugin
      const editor = this.getMarkdownViewsEditorView(mdView);
      if (editor) {
        this.addCMLinkPluginToEditor(editor);
        this.processedLeaves.add(mdView);
      }
    };

    // Initial processing: handle all already open leaves (MarkdownViews)
    this.app.workspace.iterateAllLeaves(leaf => processLeaf(leaf));

    // Observe newly activated leaves (MarkdownView) for dynamic plugin installation
    this.registerEvent(
      this.app.workspace.on("active-leaf-change", leaf => processLeaf(leaf))
    );
  }

  /**
   * Attaches or updates the CodeMirror link decorator plugin for a given editor.
   *
   * This method ensures that each EditorView has its own dedicated Compartment.
   * The compartment allows dynamic reconfiguration of editor extensions
   * (e.g. settings-dependent facets) without rebuilding the entire editor state.
   */
  addCMLinkPluginToEditor(editor: EditorView) {
    // Retrieve or create the compartment associated with this EditorView.
    // The WeakMap guarantees automatic cleanup when the editor is destroyed.
    let compartment = this.cmCompartmentMap.get(editor);

    if (!compartment) {
      compartment = new Compartment();
      this.cmCompartmentMap.set(editor, compartment);

      // Perform the initial attachment of the compartment to the editor.
      // `appendConfig` is used to add the compartment without affecting
      // existing editor extensions.
      editor.dispatch({
        effects: StateEffect.appendConfig.of([
          compartment.of([
            CMLinkDecoratorPlugin,
            CMLinkAliasReplacementPlugin
          ])
        ])
      });
    }

    // Reconfigure the compartment with the current settings.
    //
    // This updates the settings facet and ensures that the link decorator
    // plugin observes the latest prefix mappings.
    //
    // Note:
    // - Reconfiguration only affects this compartment.
    // - Other plugins and editor extensions remain untouched.
    editor.dispatch({
      effects: compartment.reconfigure([
        SLD_SettingsFacet.of(this.settings.mappings),
        CMLinkDecoratorPlugin,
        CMLinkAliasReplacementPlugin
      ])
    });
  }

  /**
   * Returns the underlying CodeMirror EditorView instance for the provided
   * Obsidian MarkdownView.
   *
   * Obsidian does not officially expose a typed CM6 EditorView. Access therefore
   * relies on an internal property (`cm`), which is declared at the top of
   * this file.
   *
   * @param mdv The MarkdownView instance or null.
   * @returns The EditorView instance if available; otherwise null.
   *
   * Notes:
   * - The method returns null if `md` or `md.editor` is not defined.
   * - This implementation depends on internal Obsidian structures. Any changes
   *   in the Obsidian core may break this access pattern.
   */
  private getMarkdownViewsEditorView(mdv: MarkdownView | null): EditorView | null {
    return mdv?.editor?.cm ?? null;
  }
}