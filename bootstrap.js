/* global Zotero, Services */
/* eslint-disable no-unused-vars */

var MarginaliaExtractor;

function log(msg) {
  Zotero.debug('[MarginaliaExtractor] ' + msg);
}

async function startup({ id, version, rootURI }) {
  log('Starting up v' + version);

  const scriptURL = rootURI + 'content/marginaliaExtractor.js';
  // Firefox 153 / Zotero 11 refuses jar:file: sub-scripts without
  // allowUnsafeURL. Older Gecko versions ignore the option.
  if (Services.scriptloader.loadSubScriptWithOptions) {
    Services.scriptloader.loadSubScriptWithOptions(scriptURL, {
      allowUnsafeURL: true,
    });
  } else {
    Services.scriptloader.loadSubScript(scriptURL);
  }

  await Zotero.initializationPromise;

  MarginaliaExtractor.init({ id, version, rootURI });

  for (const win of Zotero.getMainWindows()) {
    MarginaliaExtractor.addToWindow(win);
  }
}

function onMainWindowLoad({ window }) {
  MarginaliaExtractor?.addToWindow(window);
}

function onMainWindowUnload({ window }) {
  MarginaliaExtractor?.removeFromWindow(window);
}

// Zotero 11: library views load after onMainWindowLoad and can be recreated
// when a library tab is reopened. Re-check menu injection for each one.
function onLibraryViewLoad({ window, libraryView }) {
  MarginaliaExtractor?.onLibraryViewLoad({ window, libraryView });
}

function shutdown() {
  log('Shutting down');
  MarginaliaExtractor?.shutdown();
  MarginaliaExtractor = undefined;
}

function install() {
  log('Installed');
}

function uninstall() {
  log('Uninstalled');
}
