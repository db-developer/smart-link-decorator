/**
 *  .config/grunt/clean.js: ts-notes-smart-link-decorator
 *
 *  Deletes everything that a build creates.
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
 *  Returns the configuration of the task `clean`.
 *
 *  @returns {object} The targets of the task.
 *
 *  @issues #13
 */
module.exports = function() {
  return {
    build: { src: [ "main.js", "build/" ] }
  };
};
