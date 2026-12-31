/**
 *  src/lib/ui/ColorField.ts: ts-notes-smart-link-decorator
 *
 *  A color of the dialog: select box, color picker and, in a line below, the
 *  opacity.
 *
 *  @module ts-notes-smart-link-decorator/ui/ColorField
 *
 *//*
 *  Issues:
 *  - #7 Use the ts-obsidian packages for settings, translations and logging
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
import      { ColorComponent,
              DropdownComponent,
              Setting,
              SliderComponent } from "obsidian";
import      { cssColor        } from "../css/values";
import      { I18N            } from "../i18n";
import      { COLORNAMES,
              FULLOPACITY,
              isOpacity,
              parseColor,
              toColor,
              toHexColor      } from "../settings/color";
import type { Color,
              ColorName,
              HexColor        } from "../settings/color";

// The color picker needs a color, even if the theme defines none.
const BLACK = "#000000";
// Step of the opacity slider, in percent.
const STEP  = 5;

/**
 *  Texts, values and callback of a color.
 */
export interface ColorFieldOptions {
  // Name of the color.
  name:         string;
  // Description of the color.
  desc:         string;
  // Name of the opacity.
  opacityName:  string;
  // Description of the opacity.
  opacityDesc:  string;
  // CSS color the color picker shows as long as no color is selected.
  defaultColor: string;
  // The color when the dialog opens; an unknown one becomes the default.
  color:        Color;
  // The opacity in percent; an invalid one becomes 100.
  opacity:      number;
  // Gets color and opacity after every change, and once at the start.
  onChange:     (color: Color, opacity: number) => void;
}

/**
 *  Returns the color, or the default for everything that cannot be selected.
 *
 *  @param value - The value of a control or of the settings.
 *
 *  @returns The color, empty for the default.
 *
 *  @issues #7
 */
function colorOrDefault(value: string): Color {
  return toColor(value) ?? "";
}

/**
 *  Keeps the three controls of a color in step. A color of the color picker
 *  becomes an option of the select box, so that the select box always shows
 *  what is stored.
 */
export class ColorField {
  // The select box with the colors of the theme.
  private readonly dropdown: DropdownComponent;
  // The color picker.
  private readonly picker:   ColorComponent;
  // The slider for the opacity.
  private readonly slider:   SliderComponent;
  // The element around select box and color picker.
  private readonly control:  HTMLElement;
  // The option for a color of the color picker, if one is selected.
  private hexOption: HTMLOptionElement | null = null;

  // The selected color, empty for the default.
  private color:   Color;
  // The selected opacity in percent.
  private opacity: number;
  // The color the color picker shows.
  private shown:   HexColor = BLACK;

  /**
   *  Adds the two settings and their controls to the dialog.
   *
   *  @param container - The element that gets the settings.
   *  @param options - Texts, values and callback of the color.
   *
   *  @issues #7
   */
  constructor(private readonly container: HTMLElement, private readonly options: ColorFieldOptions) {
    // the settings can be edited by hand, so these values are not trusted either
    this.color   = colorOrDefault(options.color);
    this.opacity = isOpacity(options.opacity) ? options.opacity : FULLOPACITY;

    const first  = new Setting(container).setName(options.name).setDesc(options.desc);
    const second = new Setting(container).setName(options.opacityName).setDesc(options.opacityDesc);
    first.settingEl.addClass("smartlink-field", "smartlink-color");
    second.settingEl.addClass("smartlink-field", "smartlink-opacity");

    this.control  = first.controlEl;
    this.dropdown = new DropdownComponent(first.controlEl).addOption("", I18N("color.default"));
    this.themeColors().forEach(name => { this.dropdown.addOption(name, I18N(`color.${name}`)); });

    this.picker = new ColorComponent(first.controlEl);
    this.slider = new SliderComponent(second.controlEl)
      .setLimits(0, FULLOPACITY, STEP)
      .setInstant(true)
      .setDisplayFormat(value => `${value} %`)
      .setValue(this.opacity);

    this.show();

    /**
     *  Takes over a color that the user has chosen.
     *
     *  @param value - The value of the select box or of the color picker.
     *
     *  @issues #7
     */
    const select = (value: string): void => {
      this.change(colorOrDefault(value), this.opacity);
      this.show();
    };

    this.dropdown.onChange(select);
    // Obsidian calls this for every `setValue`, too: only a new color was chosen by the user
    this.picker.onChange(value => { if (value !== this.shown) select(value); });
    this.slider.onChange(value => {
      this.change(this.color, value);
      this.showOpacity();
    });

    // also without a change: the values may have been corrected above
    options.onChange(this.color, this.opacity);
  }

  /**
   *  Asks the running Obsidian which colors the theme defines. A saved color
   *  that it does not define is in the list as well, so that it is not lost.
   *
   *  @returns The names of the colors, in the order of the select box.
   *
   *  @issues #7
   */
  private themeColors(): ColorName[] {
    const win   = this.container.win;
    const style = win.getComputedStyle(win.document.body);

    return COLORNAMES.filter(name => (name === this.color) || (style.getPropertyValue(`--${name}`).trim() !== ""));
  }

  /**
   *  Keeps the new values and reports them.
   *
   *  @param color - The selected color, empty for the default.
   *  @param opacity - The opacity in percent.
   *
   *  @issues #7
   */
  private change(color: Color, opacity: number): void {
    this.color   = color;
    this.opacity = opacity;

    this.options.onChange(color, opacity);
  }

  /**
   *  Shows the color in all controls.
   *
   *  @issues #7
   */
  private show(): void {
    const hex = toHexColor(this.color);
    if (hex) this.showHexOption(hex);
    this.dropdown.setValue(this.color);

    this.shown = hex ?? this.themeColor();
    this.picker.setValue(this.shown);

    this.slider.setDisabled(this.color === "");
    this.showOpacity();
  }

  /**
   *  Shows the opacity in the color picker, too. A color picker knows no
   *  opacity, so the style sheet of the plugin applies it to the shown color.
   *
   *  @issues #7
   */
  private showOpacity(): void {
    const opacity = (this.color === "") ? FULLOPACITY : this.opacity;
    this.control.style.setProperty("--smartlink-opacity", String(opacity / FULLOPACITY));
  }

  /**
   *  Adds the hash value to the select box, or replaces the previous one.
   *
   *  @param hex - The color of the color picker.
   *
   *  @issues #7
   */
  private showHexOption(hex: HexColor): void {
    this.hexOption ??= this.dropdown.selectEl.createEl("option");
    this.hexOption.value = hex;
    this.hexOption.text  = hex;
  }

  /**
   *  Computes the hash value of the selected color of Obsidian. Only the
   *  browser knows it, because it depends on the theme.
   *
   *  @returns The hash value, black if the theme defines no color.
   *
   *  @issues #7
   */
  private themeColor(): HexColor {
    const css   = cssColor(this.color, FULLOPACITY) ?? this.options.defaultColor;
    const probe = this.container.createSpan({ attr: { style: `color: ${css}` } });
    const color = this.container.win.getComputedStyle(probe).color;
    probe.remove();

    return (parseColor(color) ?? parseColor(this.drawColor(color)))?.color ?? BLACK;
  }

  /**
   *  Converts a color such as `oklch(0.6 0.1 20)` by drawing a single pixel with it.
   *
   *  @param color - The color as the browser computes it.
   *
   *  @returns The color of the pixel as `rgb(1, 2, 3)`, or an empty text if the
   *           browser cannot draw.
   *
   *  @issues #7
   */
  private drawColor(color: string): string {
    const canvas  = this.container.createEl("canvas");
    const context = canvas.getContext("2d");
    canvas.remove();

    if (!context) return "";

    context.fillStyle = color;
    context.fillRect(0, 0, 1, 1);

    return `rgb(${Array.from(context.getImageData(0, 0, 1, 1).data).slice(0, 3).join(", ")})`;
  }
}
