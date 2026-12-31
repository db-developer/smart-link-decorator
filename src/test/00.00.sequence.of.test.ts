/**
 *  src/test/00.00.sequence.of.test.ts: ts-notes-smart-link-decorator
 *
 *  Imports all tests in their fixed, staged order. It is the only file Vitest discovers.
 *
 *//*
 *  Issues:
 *  - #8 Attach the styles without style elements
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
import "./@config/eslint/00.05.align-imports.test";
import "./00.initial/10.00.dom.test";
import "./00.initial/20.00.manifest.test";
import "./01.i18n/01.00.res/01.00.I18NResource.test";
import "./01.i18n/01.00.res/05.00.lang.generic.test";
import "./01.i18n/01.00.res/10.01.res.test";
import "./01.i18n/10.00.keys.test";
import "./01.i18n/11.00.types.test";
import "./01.i18n/12.00.index.test";
import "./02.utils/05.00.color.test";
import "./02.utils/15.00.parse.test";
import "./03.settings/01.00.SmartLinkSettings.test";
import "./04.css/01.00.values.test";
import "./04.css/05.00.linkStyles.test";
import "./04.css/10.00.StyleSheets.test";
import "./05.cm/01.00.SettingsFacet.test";
import "./05.cm/05.00.buildDecorations.test";
import "./05.cm/05.10.buildDecorations.test";
import "./05.cm/05.12.buildDecorations.test";
import "./05.cm/05.14.buildDecorations.test";
import "./05.cm/10.00.CMLinkDecoratorPlugin.test";
import "./05.cm/20.00.CMLinkAliasReplacementPlugin.test";
import "./06.dom/01.00.InternalLinkPostProcessorPlugin.test";
import "./07.suggester/01.00.SmartLinkSuggester.test";
import "./10.plugin/01.00.SmartLinkDecorator.test";
