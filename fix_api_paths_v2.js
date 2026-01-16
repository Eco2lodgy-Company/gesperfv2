const fs = require('fs');
const path = require('path');

function walk(dir, callback) {
    fs.readdirSync(dir).forEach(f => {
        let dirPath = path.join(dir, f);
        let isDirectory = fs.statSync(dirPath).isDirectory();
        isDirectory ? walk(dirPath, callback) : callback(path.join(dir, f));
    });
}

const srcDir = path.join(__dirname, 'src');

walk(srcDir, (filePath) => {
    // Process almost all files in src
    if (filePath.endsWith('.js') || filePath.endsWith('.ts') || filePath.endsWith('.tsx') || !path.extname(filePath)) {
        let content = fs.readFileSync(filePath, 'utf8');
        let original = content;

        // Replace fetch("/api/
        content = content.replace(/fetch\(\"\/api\//g, 'fetch("/gesperf/api/');
        // Replace fetch('/api/
        content = content.replace(/fetch\(\'\/api\//g, "fetch('/gesperf/api/");
        // Replace fetch(`/api/
        content = content.replace(/fetch\(\`\/api\//g, "fetch(`/gesperf/api/");

        if (content !== original) {
            fs.writeFileSync(filePath, content, 'utf8');
            console.log(`Updated: ${filePath}`);
        }
    }
});
