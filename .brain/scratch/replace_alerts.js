import fs from 'fs';
import path from 'path';

const SRC_DIR = '/Users/ratan/Developer/saibhajan/frontend/src';

const isSuccessMessage = (msg) => {
    msg = msg.toLowerCase();
    return msg.includes('success') || msg.includes('copied') || msg.includes('saved');
};

const processFile = (filePath) => {
    let content = fs.readFileSync(filePath, 'utf8');
    if (!content.includes('alert(')) return;

    // Add import if missing
    if (!content.includes('import toast from \'react-hot-toast\'')) {
        content = "import toast from 'react-hot-toast';\n" + content;
    }

    // Replace alert(...) with toast.success(...) or toast.error(...)
    // Simple regex to catch alert('...') or alert(`...`) or alert(...)
    content = content.replace(/alert\((.*?)\)/g, (match, p1) => {
        if (isSuccessMessage(p1)) {
            return `toast.success(${p1})`;
        } else {
            return `toast.error(${p1})`;
        }
    });

    fs.writeFileSync(filePath, content, 'utf8');
    console.log(`Updated ${filePath}`);
};

const walkSync = (dir) => {
    const files = fs.readdirSync(dir);
    for (const file of files) {
        const filePath = path.join(dir, file);
        const stat = fs.statSync(filePath);
        if (stat.isDirectory()) {
            walkSync(filePath);
        } else if (filePath.endsWith('.jsx')) {
            processFile(filePath);
        }
    }
};

walkSync(SRC_DIR);
console.log('All alerts replaced with toasts.');
