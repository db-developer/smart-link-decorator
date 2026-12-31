/**
 *  src/lib/plugin/SmartLinkDecorator.ts: ts-notes-smart-link-decorator
 *
 *  The class of the plugin: it registers all parts with Obsidian and keeps styles
 *  and editors up to date with the settings.
 *
 *  @module ts-notes-smart-link-decorator/plugin/SmartLinkDecorator
 *
 *//*
 *  Issues:
 *  - initial implementation (before issues were tracked)
 *  - #5 The plugin leaves its styles behind when it is disabled
 *  - #7 Use the ts-obsidian packages for settings, translations and logging
 *  - #8 Attach the styles without style elements
 *  - #10 Add ESLint and a type check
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
import { App,
         MarkdownView,
         PluginManifest                     } from "obsidian";
import { Compartment                        } from "@codemirror/state";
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
import { toAliasMinLength,
         toMappings                         } from "../settings/convert";
import { createDefaultSettings,
         SmartLinkSettings                  } from "../settings/SmartLinkSettings";
import { SmartLinkSuggester                 } from "../suggester/SmartLinkSuggester";
import { PrefixMapping                      } from "../types/PrefixMapping";
import { SmartLinkSettingTab                } from "../ui";
import { LOG,
         PLUGINNAME                         } from "../utils/log";

declare module "obsidian" {
  /**
   *  The editor of Obsidian, with the property that its API does not declare.
   *
   *  @issues none (initial implementation)
   */
  interface Editor {
    // Internal property of Obsidian: the CodeMirror 6 view behind the editor.
    cm?: EditorView;
  }
}

/**
 *  The plugin.
 *
 *  It displays links with an alias in the style of their link type, replaces the prefix
 *  of an alias with an emoji, and suggests the notes of a link type:
 *
 *  - The links in an editor are marked by extensions of CodeMirror. They are registered
 *    with Obsidian only: it adds them to all open and future editors, and removes them
 *    when the plugin is disabled.
 *  - The links in rendered notes are marked by a post processor.
 *  - Both only name the link type. The look comes from a style sheet in every window,
 *    which is generated from the settings.
 *
 *  @issues initial implementation, #5, #7, #8
 */
export class SmartLinkDecorator extends AbstractObsidianPluginWithSettings<SmartLinkSettings> {
  // The suggestion list; it exists as soon as the plugin is loaded.
  private suggester!: SmartLinkSuggester;

  /*
   *  The link types of the settings. The editors keep this array, so its content is
   *  replaced when the settings are loaded, never the array.
   */
  private readonly mappings: PrefixMapping[] = [];

  // The part of the editor configuration that is replaced when the link types change.
  private settingsCompartment = new Compartment();

  // The CSS of the link types, in the documents of all windows.
  private readonly styleSheets = new StyleSheets();

  // Whether the plugin has been disabled, possibly before Obsidian has started.
  private isUnloaded = false;

  /**
   *  Creates the plugin and sets the language of its texts.
   *
   *  @param app - The app of Obsidian.
   *  @param manifest - The manifest of the plugin.
   *
   *  @issues #7
   */
  constructor(app: App, manifest: PluginManifest) {
    super(app, manifest);
    I18NService.init({ app });
  }

  /**
   *  Returns the settings for a vault without saved settings.
   *
   *  @returns New default settings.
   *
   *  @issues #7
   */
  getDefaultSettings(): SmartLinkSettings {
    return createDefaultSettings();
  }

  /**
   *  Loads the settings and registers all parts of the plugin. Obsidian calls this when
   *  the plugin is enabled.
   *
   *  An error is shown as a notice and not passed on.
   *
   *  @returns A promise that is fulfilled when the plugin is loaded, also after an
   *           error.
   *
   *  @issues initial implementation, #5, #7, #8
   */
  override async onload() {
    try {
      await this.loadSettings();

      // The settings page shows its examples with the styles of the link types.
      this.addSettingTab(new SmartLinkSettingTab(this.app, this, doc => { this.styleSheets.attach(doc); }));

      // Obsidian removes the suggestion list when the plugin is disabled.
      this.suggester = new SmartLinkSuggester(this.app, this);
      this.registerEditorSuggest(this.suggester);

      // Obsidian calls this for every block of a note that it renders.
      this.registerMarkdownPostProcessor((el, ctx) => {
        MarkdownPostProcessorPlugin.init(InternalLinkPostProcessorPlugin, this.settings).postProcess(el, ctx);
      });

      /*
       *  The link types are in a compartment, so that they can be replaced in an editor
       *  that is open.
       */
      this.registerEditorExtension([
        CMLinkDecoratorPlugin,
        CMLinkAliasReplacementPlugin,
        this.settingsCompartment.of(
          SLD_SettingsFacet.of(this.settings.mappings)
        )
      ]);

      // Style the links in all windows with the current settings.
      this.initStyles();

      // Notes can be open already when the plugin is enabled.
      this.decorateRenderedLinks();
    }
    catch (error) {
      LOG.notice(`${PLUGINNAME}: ${I18N("error.load")}`, error);
    }
  }

  /**
   *  Removes the styles from all windows. Obsidian calls this when the plugin is
   *  disabled, and removes everything else that was registered.
   *
   *  @issues initial implementation, #5, #8
   */
  override onunload() {
    this.isUnloaded = true;
    this.styleSheets.detachAll();
  }

  /**
   *  Loads the saved settings, or the default settings if there are none. Settings of
   *  version 1.1.1 are converted; the file changes only with the next save.
   *
   *  @returns A promise that is fulfilled when the settings are loaded.
   *
   *  @issues #7, #20
   */
  override async loadSettings(): Promise<void> {
    await super.loadSettings();

    this.mappings.splice(0, Infinity, ...toMappings(this.settings.mappings));
    this.settings.mappings       = this.mappings;
    this.settings.aliasMinLength = toAliasMinLength(this.settings.aliasMinLength);
  }

  /**
   *  Saves the settings and displays the links with them.
   *
   *  @returns A promise that is rejected if the settings cannot be saved.
   *
   *  @issues #7
   */
  override async saveSettings(): Promise<void> {
    await super.saveSettings();
    this.applySettings();
  }

  /**
   *  Displays the links again after the settings were changed outside of this window,
   *  e.g. by a sync.
   *
   *  @returns A promise that is fulfilled when the new settings apply.
   *
   *  @issues #7
   */
  override async onExternalSettingsChange(): Promise<void> {
    await super.onExternalSettingsChange();
    this.applySettings();
  }

  /**
   *  Applies the settings to the styles in all windows, to all open editors and to the
   *  links that Obsidian has rendered already.
   *
   *  @issues #7
   */
  private applySettings(): void {
    this.updateStyles();
    this.updateAllEditors();
    this.decorateRenderedLinks();
  }

  /**
   *  Passes the current link types to all open editors. They decorate their links
   *  again.
   *
   *  Every editor has a state of its own, so each of them gets the change.
   *
   *  @issues none (initial implementation)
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
   *  Styles the links in all windows: those that are open already, and those that are
   *  opened later.
   *
   *  A style sheet belongs to the document of its window, so every pop-out window gets
   *  one of its own and loses it when it closes.
   *
   *  @issues #8
   */
  private initStyles(): void {
    this.updateStyles();

    this.registerEvent(this.app.workspace.on("window-open",  win => { this.styleSheets.attach(win.doc); }));
    this.registerEvent(this.app.workspace.on("window-close", win => { this.styleSheets.detach(win.doc); }));

    // during the start of Obsidian there are no tabs yet, and so no windows to find
    this.app.workspace.onLayoutReady(() => { this.attachToOpenWindows(); });
  }

  /**
   *  Styles the links in all windows that are open, unless the plugin has been disabled
   *  in the meantime.
   *
   *  @issues #8
   */
  private attachToOpenWindows(): void {
    if (this.isUnloaded) return;

    this.app.workspace.iterateAllLeaves(leaf => { this.styleSheets.attach(leaf.view.containerEl.ownerDocument); });
  }

  /**
   *  Generates the CSS of the link types again, for all windows.
   *
   *  @issues #8
   */
  private updateStyles(): void {
    this.styleSheets.update(generateLinkCss(this.settings.mappings));
  }

  /**
   *  Decorates the links that Obsidian has rendered already.
   *
   *  Obsidian renders the tables and callouts of an open note only once, also in Live
   *  Preview, and does not ask the post processor for them again. Their links are
   *  decorated in place; the reading view is rendered again, because it keeps parts of
   *  a long note outside of the document.
   *
   *  @issues none (see pull request #24)
   */
  private decorateRenderedLinks(): void {
    for (const view of this.getAllMarkdownViews()) {
      view.previewMode.rerender(true);
      MarkdownPostProcessorPlugin.init(InternalLinkPostProcessorPlugin, this.settings).postProcess(view.containerEl);
    }
  }

  /**
   *  Returns the views of all open notes. A note can be open in several tabs.
   *
   *  @returns The views, also of tabs in the background that are loaded.
   *
   *  @issues none (initial implementation)
   */
  getAllMarkdownViews(): MarkdownView[] {
    return this.app.workspace.getLeavesOfType("markdown")
      .map(leaf => leaf.view)
      .filter((view): view is MarkdownView => view instanceof MarkdownView);
  }

  /**
   *  Returns the CodeMirror editor of a note.
   *
   *  The API of Obsidian does not offer it. It is read from an internal property that a
   *  later version of Obsidian can remove.
   *
   *  @param mdv - The view of the note, or `null`.
   *
   *  @returns The editor, or `null` if there is none.
   *
   *  @issues none (initial implementation)
   */
  private getMarkdownViewsEditorView(mdv: MarkdownView | null): EditorView | null {
    return mdv?.editor?.cm ?? null;
  }
}