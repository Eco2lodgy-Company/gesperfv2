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
    if (filePath.endsWith('.js') || filePath.endsWith('.ts') || filePath.endsWith('.tsx') || !path.extname(filePath)) {
        let content = fs.readFileSync(filePath, 'utf8');
        let original = content;

        // Replace any string starting with /api/ but NOT preceded by /gesperf
        // This catches `/api/something`, "/api/something", `/api/something`
        // We use a negative lookbehind if possible, but JS regex supports it in newer versions.
        // Since we are running in Node, it should be fine.

        // Regex explanation:
        // Match quotes or backticks
        // Followed by /api/
        // BUT only if NOT preceded by /gesperf

        // We'll do it simpler: find all "/api/" and check if they are already "/gesperf/api/"

        // For single quotes
        content = content.replace(/(?<!\/gesperf)'\/api\//g, "'/gesperf/api/");
        // For double quotes
        content = content.replace(/(?<!\/gesperf)"\/api\//g, "\"/gesperf/api/");
        // For backticks
        content = content.replace(/(?<!\/gesperf)`\/api\//g, "`/gesperf/api/");

        if (content !== original) {
            fs.writeFileSync(filePath, content, 'utf8');
            console.log(`Updated: ${filePath}`);
        }
    }
});
