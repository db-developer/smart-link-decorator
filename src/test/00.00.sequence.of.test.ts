/**
 *  src/test/00.00.sequence.of.test.ts: ts-notes-smart-link-decorator
 *
 *  Imports all tests in their fixed, staged order. It is the only file Vitest discovers.
 *
 *//*
 *  Issues:
 *  - #7 Use the ts-obsidian packages for settings, translations and logging
 *  - #8 Attach the styles without style elements
 *  - #11 Cover the suggester, the settings page and the alias replacement with tests
 *  - #45 An alias with several parts looks like several links in Live Preview
 *
 *  © 2025 - 2027, db-developer.
 *  Licensed under the MIT license.
 *
 *  Contributors: db-developer
 *
 *  Distributed  WITHOUT  ANY WARRANTY;  without  even the  implied
 *  warranty of MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE.
 */
import "./@config/eslint/00.05.align-imports.test";
import "./00.initial/10.00.dom.test";
import "./00.initial/20.00.manifest.test";
import "./01.i18n/01.00.i18n.test";
import "./02.utils/15.00.parse.test";
import "./02.utils/20.00.match.test";
import "./03.settings/01.00.SmartLinkSettings.test";
import "./03.settings/05.00.color.test";
import "./03.settings/10.00.character.test";
import "./03.settings/15.00.convert.test";
import "./03.settings/20.00.check.test";
import "./04.css/01.00.values.test";
import "./04.css/05.00.linkStyles.test";
import "./04.css/10.00.StyleSheets.test";
import "./04.css/15.00.styles.test";
import "./05.cm/01.00.SettingsFacet.test";
import "./05.cm/05.00.buildDecorations.test";
import "./05.cm/05.10.buildDecorations.test";
import "./05.cm/05.12.buildDecorations.test";
import "./05.cm/05.14.buildDecorations.test";
import "./05.cm/10.00.CMLinkDecoratorPlugin.test";
import "./05.cm/20.00.CMLinkAliasReplacementPlugin.test";
import "./06.dom/01.00.InternalLinkPostProcessorPlugin.test";
import "./07.suggester/01.00.SmartLinkSuggester.test";
import "./08.ui/01.00.LinkTypeModal.test";
import "./08.ui/05.00.LinkTypesSubTab.test";
import "./08.ui/10.00.SuggestionsSubTab.test";
import "./10.plugin/01.00.SmartLinkDecorator.test";
