const fs = require('fs');
const path = require('path');

function walkDir(dir, callback) {
  fs.readdirSync(dir).forEach(f => {
    const dirPath = path.join(dir, f);
    const isDirectory = fs.statSync(dirPath).isDirectory();
    isDirectory ? walkDir(dirPath, callback) : callback(path.join(dir, f));
  });
}

walkDir('D:\\ezumra\\OkulumCepte\\node_modules\\@expo\\metro-runtime\\src', function(filePath) {
  if (filePath.endsWith('.tsx') || filePath.endsWith('.ts')) {
    let content = fs.readFileSync(filePath, 'utf8');
    let changed = false;
    if (content.includes("import React from 'react';")) {
      content = content.replace(/import React from 'react';/g, "import * as React from 'react';");
      changed = true;
    }
    if (content.includes("import React, {")) {
      content = content.replace(/import React, \{/g, "import * as React from 'react';\nimport {");
      changed = true;
    }
    if (changed) {
      fs.writeFileSync(filePath, content, 'utf8');
      console.log('Patched: ' + filePath);
    }
  }
});
