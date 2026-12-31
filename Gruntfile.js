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
 *  © 2026, db-developer.
 *  Licensed under the MIT license.
 */
"use strict";

const path      = require( "node:path" );

const DEPLOYVAR = "SMART_LINK_DECORATOR_DEPLOY_DIR";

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
