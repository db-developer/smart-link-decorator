/**
 *  .config/grunt/copy.js: ts-notes-smart-link-decorator
 *
 *  Names every file it copies, so the settings of the plugin in the vault
 *  (data.json) are never touched.
 *
 *  © 2026, db-developer.
 *  Licensed under the MIT license.
 */
"use strict";

module.exports = function( grunt, options ) {
  return {
    deploy: {
      files: [{
        expand: true,
        cwd:    ".",
        src:    [ "main.js", "manifest.json", "styles.css" ],
        dest:   options.DEPLOYDIR,
        filter: "isFile"
      }]
    }
  };
};
