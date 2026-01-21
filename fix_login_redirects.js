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

        // Replace all variations of login redirects
        content = content.replace(/router\.push\(['"]\/login['"]\)/g, "router.push('/gesperf/login')");
        content = content.replace(/router\.replace\(['"]\/login['"]\)/g, "router.replace('/gesperf/login')");
        content = content.replace(/window\.location\.href\s*=\s*['"]\/login['"]/g, "window.location.href = '/gesperf/login'");
        content = content.replace(/window\.location\s*=\s*['"]\/login['"]/g, "window.location = '/gesperf/login'");

        if (content !== original) {
            fs.writeFileSync(filePath, content, 'utf8');
            console.log(`Updated: ${filePath}`);
        }
    }
});

console.log('✅ Login redirects fixed!');
