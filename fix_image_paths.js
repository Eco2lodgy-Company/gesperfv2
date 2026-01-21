const fs = require('fs');
const path = require('path');

function walk(dir, callback) {
    if (!fs.existsSync(dir)) return;
    fs.readdirSync(dir).forEach(f => {
        let dirPath = path.join(dir, f);
        let isDirectory = fs.statSync(dirPath).isDirectory();
        isDirectory ? walk(dirPath, callback) : callback(path.join(dir, f));
    });
}

const srcDir = path.join(__dirname, 'src');

walk(srcDir, (filePath) => {
    if (filePath.endsWith('.js') || filePath.endsWith('.ts') || filePath.endsWith('.tsx')) {
        let content = fs.readFileSync(filePath, 'utf8');
        let original = content;

        // Fix image paths that don't include /gesperf
        // But be careful not to double-prefix
        content = content.replace(/src=["']\/uploads\//g, 'src="/gesperf/uploads/');
        content = content.replace(/backgroundImage:\s*['"]\/uploads\//g, 'backgroundImage: "/gesperf/uploads/');
        content = content.replace(/loginBackgroundImage:\s*['"]\/uploads\//g, 'loginBackgroundImage: "/gesperf/uploads/');

        if (content !== original) {
            fs.writeFileSync(filePath, content, 'utf8');
            console.log(`Updated: ${filePath}`);
        }
    }
});

console.log('✅ Image paths fixed!');
