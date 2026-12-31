/**
 *  src/lib/dom/MarkdownPostProcessorPlugin.ts: ts-notes-smart-link-decorator
 *
 *  Runs a processor for rendered notes with the settings of the plugin.
 *
 *  @module ts-notes-smart-link-decorator/dom/MarkdownPostProcessorPlugin
 *
 *//*
 *  Issues:
 *  - initial implementation (before issues were tracked)
 *  - #10 Add ESLint and a type check
 *  - #14 Remove unused code and translate the German comments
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
import { MarkdownPostProcessorContext } from "obsidian";
import { MarkdownPostProcessor        } from "./MarkdownPostProcessor";
import { SmartLinkSettings            } from "../settings/SmartLinkSettings";

/**
 *  Connects a {@link MarkdownPostProcessor} with the settings of the plugin.
 *  `fromClass` turns a processor into a class of this kind, like `ViewPlugin.fromClass`
 *  of CodeMirror, and `init` creates an instance.
 *
 *  @issues initial implementation, #14
 */
export abstract class MarkdownPostProcessorPlugin {
  // The settings of the plugin, set by `init`.
  private _settings!: SmartLinkSettings;

  // The processor that does the work.
  protected readonly processor: MarkdownPostProcessor;

  /**
   *  Keeps the processor. Only the classes that `fromClass` creates call this.
   *
   *  @param processor - The processor that does the work.
   *
   *  @issues none (initial implementation)
   */
  protected constructor(processor: MarkdownPostProcessor) {
    this.processor = processor;
    // The settings are not known yet: `init` sets them after the constructor.
  }

  /**
   *  Processes a rendered block with the current settings.
   *
   *  @param el - The rendered block.
   *  @param ctx - What Obsidian knows about the block; missing if the plugin processes
   *    a note that Obsidian has rendered already.
   *
   *  @issues none (initial implementation)
   */
  public postProcess(el: HTMLElement, ctx?: MarkdownPostProcessorContext): void {
    this.processor.settings = this._settings;
    this.processor.onPostProcess(el, ctx);
  }

  /**
   *  Returns a class that runs the given processor.
   *
   *  @param ProcessorClass - The class of the processor. Its constructor takes no
   *    parameters.
   *
   *  @returns A class for `init`.
   *
   *  @issues none (initial implementation)
   */
  public static fromClass<T extends MarkdownPostProcessor>(
    ProcessorClass: new () => T
  ): new () => MarkdownPostProcessorPlugin {
    return class extends MarkdownPostProcessorPlugin {
      /**
       *  Creates the processor.
       *
       *  @issues none (initial implementation)
       */
      constructor() {
        super(new ProcessorClass());
      }
    };
  }

  /**
   *  Creates an instance with the settings of the plugin.
   *
   *  @param ProcessorPluginClass - A class that `fromClass` has created.
   *  @param settings - The settings of the plugin.
   *
   *  @returns The instance, ready for `postProcess`.
   *
   *  @issues none (initial implementation)
   */
  public static init(ProcessorPluginClass: new () => MarkdownPostProcessorPlugin, settings: SmartLinkSettings): MarkdownPostProcessorPlugin {
    const  instance = new ProcessorPluginClass();
           instance._settings = settings;
    return instance;
  }
}
