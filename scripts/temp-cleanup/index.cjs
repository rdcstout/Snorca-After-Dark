'use strict';
// temp 0.9.4 passes only literal file and directory names to its cleanup methods.
const fs = require('node:fs');
const options = ({maxBusyTries = 3} = {}) => ({recursive: true, force: true, maxRetries: maxBusyTries});
module.exports = (file, opts, callback) => fs.rm(file, options(opts), callback);
module.exports.sync = (file, opts) => fs.rmSync(file, options(opts));
