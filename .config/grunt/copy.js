/**
 *  .config/grunt/copy.js: ts-notes-smart-link-decorator
 *
 *  Names every file it copies, so the settings of the plugin in the vault
 *  (data.json) are never touched.
 *
 *//*
 *  Issues:
 *  - #13 Add a script that deploys the plugin to a vault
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
"use strict";

/**
 *  Returns the configuration of the task `copy`.
 *
 *  @param {object} grunt The running Grunt.
 *  @param {object} options The values that Gruntfile.js passes to all tasks.
 *
 *  @returns {object} The targets of the task.
 *
 *  @issues #13
 */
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
