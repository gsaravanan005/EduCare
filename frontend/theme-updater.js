const fs = require('fs');
const path = require('path');

const replacements = {
  'text-slate-800': 'text-white',
  'text-slate-700': 'text-slate-200',
  'text-slate-600': 'text-slate-300',
  'text-slate-500': 'text-slate-400',
  'bg-white/50': 'bg-white/5',
  'bg-slate-50': 'bg-white/5',
  'bg-white': 'bg-transparent',
  'border-slate-100': 'border-white/10',
  'border-slate-200': 'border-white/10',
  'text-primary-600': 'text-purple-400',
  'text-primary-700': 'text-purple-300',
  'bg-primary-50': 'bg-purple-900/30',
  'hover:bg-primary-50': 'hover:bg-purple-500/20',
  'hover:text-primary-700': 'hover:text-purple-300',
  'hover:text-primary-600': 'hover:text-purple-400',
  'group-hover:text-primary-500': 'group-hover:text-purple-400',
  'text-indigo-600': 'text-indigo-400',
  'bg-indigo-50': 'bg-indigo-500/20',
  'border-indigo-100': 'border-indigo-500/30',
  // Card specific overrides
  'bg-white flex': 'bg-slate-900/40 flex',
  'bg-slate-50 p-3': 'bg-white/5 p-3',
  'bg-slate-50/50': 'bg-white/5'
};

function walkDir(dir, callback) {
  fs.readdirSync(dir).forEach(f => {
    let dirPath = path.join(dir, f);
    let isDirectory = fs.statSync(dirPath).isDirectory();
    isDirectory ? walkDir(dirPath, callback) : callback(path.join(dir, f));
  });
}

function updateTheme(filePath) {
  if (!filePath.endsWith('.jsx')) return;
  
  let content = fs.readFileSync(filePath, 'utf8');
  let original = content;
  
  for (const [key, value] of Object.entries(replacements)) {
    // Basic regex to match the exact class strings 
    // We use split and join to replace all occurrences efficiently
    const regex = new RegExp(`\\b${key.replace(/\//g, '\\/')}\\b`, 'g');
    content = content.replace(regex, value);
    
    // Also try standard replace for things that might not have word boundaries like hover:bg...
    content = content.split(key).join(value);
  }

  if (content !== original) {
    fs.writeFileSync(filePath, content, 'utf8');
    console.log(`Updated: ${filePath}`);
  }
}

const foldersToUpdate = [
  path.join(__dirname, 'src/pages'),
  path.join(__dirname, 'src/components')
];

foldersToUpdate.forEach(folder => {
  if (fs.existsSync(folder)) {
    walkDir(folder, updateTheme);
  }
});

console.log('Theme update complete.');
