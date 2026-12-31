/**
 *  Gruntfile.js: ts-notes-smart-link-decorator
 *
 *  Tasks: build (bundle with Rollup), deploy (copy the build into the plugin
 *  folder of a vault), clean. The configuration of the single tasks is in
 *  .config/grunt/.
 *
 *  The environment variable SMART_LINK_DECORATOR_DEPLOY_DIR names the plugin
 *  folder for deploy as an absolute path, e.g.
 *  <vault>/.obsidian/plugins/smart-link-decorator.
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

// Builds paths that are valid on every system.
const path      = require( "node:path" );

// The environment variable with the plugin folder for the task `deploy`.
const DEPLOYVAR = "SMART_LINK_DECORATOR_DEPLOY_DIR";

/**
 *  Loads the configuration in `.config/grunt/` and registers the tasks.
 *
 *  @param {object} grunt The running Grunt.
 *
 *  @issues #13
 */
module.exports = function( grunt ) {
  const options = { DEPLOYDIR: process.env[ DEPLOYVAR ] || "" };

  require( "load-grunt-config" )( grunt, { configPath: path.join( __dirname, ".config", "grunt" ), data: options });
  require( "load-grunt-tasks" )( grunt );

  grunt.registerTask( "build",  [ "call_rollup:build" ]);
  grunt.registerTask( "deploy", "Build the plugin and copy it into a vault.", function() {
    if ( !path.isAbsolute( options.DEPLOYDIR )) {
      grunt.fail.fatal( `${ DEPLOYVAR } must name the plugin folder of a vault as an absolute path, got "${ options.DEPLOYDIR }"` );
    }
    grunt.task.run([ "build", "mkdir:deploy", "copy:deploy" ]);
  });
};
