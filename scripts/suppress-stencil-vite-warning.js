const fs = require('fs');
const path = require('path');

const files = [
  'node_modules/@ionic/core/dist/esm-es5/index-28849c61.js',
  'node_modules/ionicons/dist/esm-es5/index-b72adede.js',
];

for (const relativePath of files) {
  const filePath = path.resolve(__dirname, '..', relativePath);
  if (!fs.existsSync(filePath)) continue;

  const original = fs.readFileSync(filePath, 'utf8');
  const patched = original.replaceAll(
    'return import("./".concat(a,".entry.js").concat(""))',
    'return import(/* @vite-ignore */ "./".concat(a,".entry.js").concat(""))',
  );

  if (patched !== original) {
    fs.writeFileSync(filePath, patched, 'utf8');
  }
}

// No se modifica node_modules; esta advertencia es informativa y no bloquea el servidor.
