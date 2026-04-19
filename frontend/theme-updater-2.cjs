const fs = require('fs');
const path = require('path');

const replacements = {
  'bg-green-50 border-green-200 text-green-700': 'bg-green-500/20 border-green-500/30 text-green-300',
  'bg-red-50 border-red-200 text-red-700': 'bg-red-500/20 border-red-500/30 text-red-300',
  'bg-amber-50 border-amber-200 text-amber-700': 'bg-amber-500/20 border-amber-500/30 text-amber-300',
  'bg-green-100 text-green-600': 'bg-green-500/20 text-green-400',
  'bg-amber-100 text-amber-600': 'bg-amber-500/20 text-amber-400',
  'bg-blue-100 text-blue-600': 'bg-blue-500/20 text-blue-400',
  'bg-blue-50 border-blue-200 text-blue-700': 'bg-blue-500/20 border-blue-500/30 text-blue-300',
  'bg-purple-100 text-purple-600': 'bg-purple-500/20 text-purple-400',
  'bg-slate-100 text-slate-600': 'bg-slate-500/20 text-slate-300',
  'bg-indigo-500/200/20': 'bg-indigo-500/20',
  'bg-transparent/5/50': 'bg-white/5',
  'bg-transparent/5': 'bg-white/5',
  'border-slate-200 bg-transparent': 'border-white/10 bg-slate-900/40 backdrop-blur-md',
  'bg-slate-50 rounded-xl': 'bg-white/5 rounded-xl border-white/10',
  'bg-primary-50': 'bg-purple-900/40 text-purple-300',
  'bg-white text-slate-800': 'bg-slate-900 md:bg-transparent text-white',
  'text-primary-500': 'text-purple-400',
  'border-slate-300': 'border-white/10',
  'text-slate-800': 'text-white',
  'text-slate-700': 'text-slate-200'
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

console.log('Theme update script 2 complete.');
