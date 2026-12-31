/**
 *  src/test/08.ui/01.00.LinkTypeModal.test.ts: ts-notes-smart-link-decorator
 *
 *  Dialog for one link type.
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
              Platform      } from "obsidian";
import      { COLORNAMES    } from "../../lib/settings/color";
import      { createMapping } from "../../lib/settings/SmartLinkSettings";
import      { LinkTypeModal } from "../../lib/ui/LinkTypeModal";
import type { PrefixMapping } from "../../lib/types/PrefixMapping";
import      { defined,
              invalid       } from "../helpers";

// The dialog only passes the app on.
const APP = invalid<App>({});

// The parts of the replacement for the dialog of Obsidian that a user can reach.
interface Reachable { isOpen: boolean; bgEl: HTMLElement; closeEl: HTMLElement }

// A link type without a problem.
const topic = (fields: Partial<PrefixMapping> = {}): PrefixMapping => createMapping({ prefix: "#", emoji: "🏷️", linkType: "topic", ...fields });

/**
 *  Opens the dialog.
 *
 *  @param mapping - The link type to edit.
 *  @param others - The prefixes of all other link types.
 *
 *  @returns The dialog and the list of everything it has saved.
 *
 *  @issues #7
 */
function openModal(mapping: PrefixMapping, others: string[] = []): { modal: LinkTypeModal & Reachable; saved: PrefixMapping[] } {
  const saved: PrefixMapping[] = [];
  const modal = new LinkTypeModal(APP, mapping, others, result => { saved.push(result); });
  modal.open();

  return { modal: invalid<LinkTypeModal & Reachable>(modal), saved };
}

/**
 *  Returns a control of the dialog.
 *
 *  @param modal - The dialog.
 *  @param name - The name of the field.
 *  @param selector - The kind of the control.
 *
 *  @returns The control.
 *
 *  @issues #7
 */
function control<T extends HTMLElement = HTMLInputElement>(modal: LinkTypeModal, name: string, selector = "input"): T {
  return defined(modal.contentEl.querySelector<T>(`[data-name='${name}'] ${selector}`), `${selector} of ${name}`);
}

/**
 *  Returns a select box of the dialog.
 *
 *  @param modal - The dialog.
 *  @param name - The name of the field.
 *
 *  @returns The select box.
 *
 *  @issues #7
 */
const select = (modal: LinkTypeModal, name: string): HTMLSelectElement => control<HTMLSelectElement>(modal, name, "select");

/**
 *  Returns the options of a select box as the user sees them.
 *
 *  @param element - The select box.
 *
 *  @returns The texts of the options.
 *
 *  @issues #7
 */
const texts  = (element: HTMLSelectElement): string[] => Array.from(element.options, option => option.text);

/**
 *  Returns the options of a select box as the plugin reads them.
 *
 *  @param element - The select box.
 *
 *  @returns The values of the options.
 *
 *  @issues #7
 */
const values = (element: HTMLSelectElement): string[] => Array.from(element.options, option => option.value);

/**
 *  Enters a text like a user.
 *
 *  @param input - The field.
 *  @param value - The text.
 *
 *  @issues #7
 */
function enter(input: HTMLInputElement, value: string): void {
  input.value = value;
  input.dispatchEvent(new Event("input"));
}

/**
 *  Selects an option like a user.
 *
 *  @param element - The select box.
 *  @param value - The value of the option.
 *
 *  @issues #7
 */
function choose(element: HTMLSelectElement, value: string): void {
  element.value = value;
  element.dispatchEvent(new Event("change"));
}

/**
 *  Presses the key Escape in the dialog.
 *
 *  @param modal - The dialog.
 *
 *  @returns The event, to check whether it was handled.
 *
 *  @issues #7
 */
const press = (modal: LinkTypeModal): KeyboardEvent => {
  const event = new KeyboardEvent("keydown", { key: "Escape", bubbles: true, cancelable: true });
  modal.contentEl.dispatchEvent(event);
  return event;
};

/**
 *  Returns the problems that the dialog shows.
 *
 *  @param modal - The dialog.
 *
 *  @returns The texts of the problems, by field.
 *
 *  @issues #7
 */
const problems = (modal: LinkTypeModal): Record<string, string> => Object.fromEntries(
  Array.from(modal.contentEl.querySelectorAll<HTMLElement>(".setting-item"))
    .map(item => [item.dataset["name"] ?? "", item.querySelector(".smartlink-problem")?.textContent ?? ""] as const)
    .filter(([, message]) => message !== ""));

// The text for a prefix that is not possible.
const PREFIXPROBLEM = "Enter exactly one character. Emojis, spaces and the characters [ ] | are not possible here.";

// The fields for a single character.
const CHARACTERFIELDS = [
  { name: "Prefix", field: "prefix" },
  { name: "Emoji",  field: "emoji"  }
] as const;

// The fields of the two colors.
const COLORFIELDS = [
  { name: "Text color", opacity: "Opacity of the text color", field: "color",      opacityfield: "colorOpacity"      },
  { name: "Background", opacity: "Opacity of the background", field: "background", opacityfield: "backgroundOpacity" }
] as const;

describe("Running 08.ui/01.00.LinkTypeModal.test.ts", () => {
  beforeEach(() => { COLORNAMES.forEach(name => { document.body.style.setProperty(`--${name}`, "#123456"); }); });

  afterEach(() => {
    document.body.replaceChildren();
    document.body.removeAttribute("style");
    vi.restoreAllMocks();
  });

  describe("Testing class LinkTypeModal", () => {
    test("shows the values of the link type, and how to save", () => {
      const { modal } = openModal(topic({ color: "#ff0000", colorOpacity: 40, background: "color-red", underline: true }));

      expect(["Prefix", "Emoji", "Name"].map(name => control(modal, name).value)).toEqual(["#", "🏷️", "topic"]);
      expect(["Text color", "Background"].map(name => select(modal, name).value)).toEqual(["#ff0000", "color-red"]);
      expect(["Opacity of the text color", "Opacity of the background"].map(name => control(modal, name).value)).toEqual(["40", "100"]);
      expect(control(modal, "Underline").checked).toBe(true);
      expect(modal.contentEl.querySelector("p")?.textContent).toBe("Closing saves the link type, Esc discards the changes.");
      expect(modal.contentEl.querySelector("button")).toBeNull();
    });

    test("saves the changed values when it is closed", () => {
      const { modal, saved } = openModal(createMapping());

      enter(control(modal, "Prefix"), "#");
      enter(control(modal, "Emoji"), "🏷️");
      enter(control(modal, "Name"), "topic");
      choose(select(modal, "Text color"), "color-orange");
      enter(control(modal, "Opacity of the text color"), "50");
      choose(select(modal, "Background"), "color-red");
      enter(control(modal, "Opacity of the background"), "15");
      control(modal, "Underline").click();
      modal.closeEl.click();

      expect(saved).toEqual([{ prefix: "#", emoji: "🏷️", linkType: "topic", color: "color-orange", colorOpacity: 50, background: "color-red", backgroundOpacity: 15, underline: true }]);
      expect(modal.isOpen).toBe(false);
    });

    test("saves only once", () => {
      const { modal, saved } = openModal(topic());

      modal.close();
      modal.close();

      expect(saved).toHaveLength(1);
    });

    test("shows every problem at its field, saves nothing and stays open", () => {
      const { modal, saved } = openModal(createMapping());

      modal.closeEl.click();

      expect(problems(modal)).toEqual({ "Prefix": PREFIXPROBLEM, "Emoji": "Enter an emoji.", "Name": "Enter a name." });
      expect([saved.length, modal.isOpen]).toEqual([0, true]);
    });

    test("reports a prefix that another link type has", () => {
      const { modal, saved } = openModal(topic(), ["@", "#"]);

      modal.closeEl.click();

      expect(problems(modal)).toEqual({ "Prefix": "Another link type already has this prefix." });
      expect(saved).toEqual([]);
    });

    test("moves the focus to the first wrong field", () => {
      const { modal } = openModal(createMapping({ prefix: "#" }));
      modal.closeEl.click();
      expect(document.activeElement).toBe(control(modal, "Emoji"));
    });

    test("removes a problem when its field is changed", () => {
      const { modal } = openModal(topic({ emoji: "" }), ["#"]);
      modal.closeEl.click();

      enter(control(modal, "Prefix"), "!");
      expect(problems(modal)).toEqual({ "Emoji": "Enter an emoji." });

      enter(control(modal, "Emoji"), "🔥");
      expect(problems(modal)).toEqual({});
    });

    test("saves on the next attempt, after the problems are solved", () => {
      const { modal, saved } = openModal(topic(), ["#"]);

      modal.closeEl.click();
      enter(control(modal, "Prefix"), "!");
      modal.closeEl.click();

      expect(saved.map(({ prefix }) => prefix)).toEqual(["!"]);
      expect(modal.isOpen).toBe(false);
    });

    test("does not change the link type before it is saved", () => {
      const mapping = topic();
      enter(control(openModal(mapping).modal, "Prefix"), "!");
      expect(mapping.prefix).toBe("#");
    });
  });

  describe.each(CHARACTERFIELDS)("Testing the field $name", ({ name, field }) => {
    test("replaces the old character by the new one", () => {
      const { modal, saved } = openModal(topic({ [field]: "x" }));
      const input = control(modal, name);

      enter(input, "xy");
      expect(input.value).toBe("y");

      modal.closeEl.click();
      expect(saved[0]).toMatchObject({ [field]: "y" });
    });

    test("replaces it as well if the caret stands in front of it", () => {
      const input = control(openModal(topic({ [field]: "x" })).modal, name);

      input.value = "yx";
      input.setSelectionRange(1, 1);
      input.dispatchEvent(new Event("input"));

      expect(input.value).toBe("y");
    });

    test.each(["\u{1f9d1}", "\u26a0\ufe0f", "\u{1f468}\u200d\u{1f469}\u200d\u{1f467}"])("keeps the emoji %s complete", emoji => {
      const input = control(openModal(topic({ [field]: "x" })).modal, name);
      enter(input, `x${emoji}`);
      expect(input.value).toBe(emoji);
    });

    test("can be emptied", () => {
      const input = control(openModal(topic({ [field]: "x" })).modal, name);
      enter(input, "");
      expect(input.value).toBe("");
    });

    test("waits until an input method has finished the character", () => {
      const { modal, saved } = openModal(topic({ [field]: "x" }));
      const input = control(modal, name);

      input.value = "x\u00b4";
      input.dispatchEvent(new InputEvent("input", { isComposing: true }));
      expect(input.value).toBe("x\u00b4");

      input.value = "x\u00e9";
      input.dispatchEvent(new CompositionEvent("compositionend"));
      expect(input.value).toBe("\u00e9");

      modal.closeEl.click();
      expect(saved[0]).toMatchObject({ [field]: "\u00e9" });
    });
  });

  describe.each(COLORFIELDS)("Testing the field $name", ({ name, opacity, field, opacityfield }) => {
    const picker = (modal: LinkTypeModal): HTMLInputElement => control(modal, name, "input[type='color']");
    // Replaces what only a browser with a theme can compute.
    const computed = (color: string): void => { vi.spyOn(window, "getComputedStyle").mockReturnValue(invalid<CSSStyleDeclaration>({ color })); };

    test("offers the default and the colors of Obsidian, with names that are easy to read", () => {
      const { modal } = openModal(topic());

      expect(values(select(modal, name))).toEqual(["", ...COLORNAMES]);
      expect(texts(select(modal, name))).toEqual([
        "Default",
        "color: red", "color: orange", "color: yellow", "color: green", "color: cyan", "color: blue", "color: purple", "color: pink",
        "color: accent",
        "text: normal", "text: muted", "text: faint", "text: accent", "text: success", "text: warning", "text: error",
        "background: highlight", "background: secondary"
      ]);
      expect(select(modal, name).value).toBe("");
    });

    test("offers only colors that the theme defines", () => {
      document.body.style.removeProperty("--color-orange");
      document.body.style.setProperty("--text-muted", " ");
      expect(values(select(openModal(topic()).modal, name))).toEqual(["", ...COLORNAMES.filter(color => (color !== "color-orange") && (color !== "text-muted"))]);
    });

    test("keeps a saved color that the theme does not define", () => {
      document.body.removeAttribute("style");

      const { modal, saved } = openModal(topic({ [field]: "text-success" }));
      expect([values(select(modal, name)), select(modal, name).value]).toEqual([["", "text-success"], "text-success"]);

      modal.closeEl.click();
      expect(saved[0]).toMatchObject({ [field]: "text-success" });
    });

    test("shows the selected color in the color picker", () => {
      const { modal, saved } = openModal(topic());
      computed("rgb(2, 122, 255)");

      choose(select(modal, name), "color-blue");
      expect(picker(modal).value).toBe("#027aff");

      modal.closeEl.click();
      expect(saved[0]).toMatchObject({ [field]: "color-blue" });
    });

    test("shows black in the color picker if the theme defines no usable color", () => {
      const { modal } = openModal(topic());
      computed("");

      choose(select(modal, name), "color-blue");

      expect(picker(modal).value).toBe("#000000");
    });

    test("shows a color of the theme that only the browser can convert", () => {
      const { modal } = openModal(topic());
      const drawn: unknown[] = [];
      const context = {
        fillStyle: "",
        fillRect(...area: number[]): void { drawn.push(this.fillStyle, area); },
        getImageData: () => ({ data: Uint8ClampedArray.from([1, 2, 255, 128]) })
      };
      vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockReturnValue(invalid<null>(context));
      computed("oklch(0.6 0.1 20)");

      choose(select(modal, name), "color-blue");

      expect(picker(modal).value).toBe("#0102ff");
      expect(drawn).toEqual(["oklch(0.6 0.1 20)", [0, 0, 1, 1]]);
      expect(modal.contentEl.querySelector("canvas")).toBeNull();
    });

    test("leaves no element behind when it reads the color of the theme", () => {
      const { modal } = openModal(topic());
      const count = modal.contentEl.querySelectorAll("*").length;

      choose(select(modal, name), "color-blue");

      expect(modal.contentEl.querySelectorAll("*")).toHaveLength(count);
    });

    test("adds the color of the color picker as an option and selects it", () => {
      const { modal, saved } = openModal(topic());

      enter(picker(modal), "#aa5500");
      expect([select(modal, name).value, texts(select(modal, name)).at(-1)]).toEqual(["#aa5500", "#aa5500"]);

      modal.closeEl.click();
      expect(saved[0]).toMatchObject({ [field]: "#aa5500" });
    });

    test("replaces this option with the next color, and keeps it when another color is selected", () => {
      const { modal, saved } = openModal(topic());

      enter(picker(modal), "#aa5500");
      enter(picker(modal), "#00ff00");
      choose(select(modal, name), "color-red");
      expect(texts(select(modal, name)).slice(-2)).toEqual(["background: secondary", "#00ff00"]);

      choose(select(modal, name), "#00ff00");
      expect(picker(modal).value).toBe("#00ff00");

      modal.closeEl.click();
      expect(saved[0]).toMatchObject({ [field]: "#00ff00" });
    });

    test("shows a saved hash value again", () => {
      const { modal } = openModal(topic({ [field]: "#aa5500" }));
      expect([select(modal, name).value, picker(modal).value]).toEqual(["#aa5500", "#aa5500"]);
    });

    test("shows an unknown color as the default", () => {
      const { modal, saved } = openModal(topic({ [field]: "yellow", [opacityfield]: "a" }));
      expect([select(modal, name).value, control(modal, opacity).value]).toEqual(["", "100"]);

      modal.closeEl.click();
      expect(saved[0]).toMatchObject({ [field]: "", [opacityfield]: 100 });
    });

    test("changes the opacity only if there is a color", () => {
      const { modal, saved } = openModal(topic());
      const slider = control(modal, opacity);
      expect([slider.type, slider.min, slider.max, slider.step, slider.disabled]).toEqual(["range", "0", "100", "5", true]);

      enter(picker(modal), "#aa5500");
      expect(slider.disabled).toBe(false);

      enter(slider, "40");
      expect(slider.dataset["display"]).toBe("40 %");

      choose(select(modal, name), "");
      expect(slider.disabled).toBe(true);

      choose(select(modal, name), "color-red");
      modal.closeEl.click();
      expect(saved[0]).toMatchObject({ [field]: "color-red", [opacityfield]: 40 });
    });

    test("shows the opacity in the color picker as well, but not for the default", () => {
      const { modal } = openModal(topic({ [field]: "color-red", [opacityfield]: 40 }));
      const shown = (): string => defined(picker(modal).parentElement, "control").style.getPropertyValue("--smartlink-opacity");
      expect(shown()).toBe("0.4");

      enter(control(modal, opacity), "75");
      expect(shown()).toBe("0.75");

      choose(select(modal, name), "");
      expect(shown()).toBe("1");
    });
  });

  describe("Testing the ways to close class LinkTypeModal", () => {
    test.each([createMapping(), topic()])("discards everything with Escape", mapping => {
      const { modal, saved } = openModal(mapping);

      enter(control(modal, "Name"), "changed");

      expect(press(modal).defaultPrevented).toBe(true);
      expect([saved.length, modal.isOpen]).toEqual([0, false]);
    });

    test("leaves Escape to a control that has used it", () => {
      const { modal } = openModal(topic());
      const input = control(modal, "Prefix");
      input.addEventListener("keydown", event => { event.preventDefault(); });

      input.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true, cancelable: true }));

      expect(modal.isOpen).toBe(true);
    });

    test("saves with a click next to the dialog, but not with the second click of a double click", () => {
      const { modal, saved } = openModal(topic());

      modal.bgEl.dispatchEvent(new MouseEvent("click", { bubbles: true, detail: 2 }));
      expect([saved.length, modal.isOpen]).toEqual([0, true]);

      modal.bgEl.dispatchEvent(new MouseEvent("click", { bubbles: true, detail: 1 }));
      expect([saved.length, modal.isOpen]).toEqual([1, false]);
    });

    test("passes on a double click within the dialog", () => {
      const { modal } = openModal(topic());
      modal.closeEl.dispatchEvent(new MouseEvent("click", { bubbles: true, detail: 2 }));
      expect(modal.isOpen).toBe(false);
    });

    test.each([createMapping(), topic()])("discards everything with a button on mobile devices", mapping => {
      vi.spyOn(Platform, "isMobile", "get").mockReturnValue(true);
      const { modal, saved } = openModal(mapping);
      expect(modal.contentEl.querySelector("p")?.textContent).toBe("Closing saves the link type, the button \"Discard\" at the end discards the changes.");

      const button = defined(modal.contentEl.querySelector("button"), "button");
      expect(button.textContent).toBe("Discard");
      button.click();

      expect([saved.length, modal.isOpen]).toEqual([0, false]);
    });

    test("cannot be swiped away on a phone with a problem, and shows it instead", () => {
      const wrong = openModal(topic({ prefix: "" })).modal, right = openModal(topic()).modal;

      expect([wrong.canDismiss(), right.canDismiss()]).toEqual([false, true]);
      expect([problems(wrong), problems(right)]).toEqual([{ "Prefix": PREFIXPROBLEM }, {}]);
      expect([wrong.isOpen, right.isOpen]).toEqual([true, true]);
    });

    test.each([
      ["the close button", (modal: LinkTypeModal & Reachable): void => { modal.closeEl.click(); }],
      ["Escape",           (modal: LinkTypeModal & Reachable): void => { press(modal); }]
    ])("leaves no listener at its window after it was closed with %s", (_, leave) => {
      const { modal } = openModal(topic());

      leave(modal);
      window.dispatchEvent(new Event("pagehide"));

      expect(invalid<{ isWindowClosing: boolean }>(modal).isWindowClosing).toBe(false);
    });

    test("closes together with its window, and saves only a valid link type", () => {
      const wrong = openModal(createMapping()), right = openModal(topic());

      window.dispatchEvent(new Event("pagehide"));
      wrong.modal.close();
      right.modal.close();

      expect([wrong.saved.length, wrong.modal.isOpen]).toEqual([0, false]);
      expect([right.saved.length, right.modal.isOpen]).toEqual([1, false]);
    });
  });
});
