const fs = require('fs');
const path = require('path');

const cssDir = path.join(__dirname, 'css');
const jsDir = path.join(__dirname, 'js');

// 1. Read files
const indexHtml = fs.readFileSync(path.join(__dirname, 'index.html'), 'utf-8');
const styleCss = fs.readFileSync(path.join(cssDir, 'style.css'), 'utf-8');
const darkCss = fs.readFileSync(path.join(cssDir, 'dark-mode.css'), 'utf-8');

const textsJs = fs.readFileSync(path.join(jsDir, 'texts.js'), 'utf-8');
const premiumJs = fs.readFileSync(path.join(jsDir, 'premium.js'), 'utf-8');
const resultsJs = fs.readFileSync(path.join(jsDir, 'results.js'), 'utf-8');
const engineJs = fs.readFileSync(path.join(jsDir, 'typing-engine.js'), 'utf-8');
const mainJs = fs.readFileSync(path.join(jsDir, 'main.js'), 'utf-8');

// 2. Process JS (Remove exports and imports)
const cleanJs = (code) => {
    return code
        .replace(/export const/g, 'const')
        .replace(/export function/g, 'function')
        .replace(/import .*/g, '');
};

const bundledJs = `
// --- Bundled JS ---
${cleanJs(textsJs)}
${cleanJs(premiumJs)}
${cleanJs(resultsJs)}
${cleanJs(engineJs)}
${cleanJs(mainJs)}
`;

// 3. Ad Space HTML
const topAdHtml = `
<!-- TOP AD SPACE (Replace with Google AdSense Code) -->
<div style="text-align: center; margin: 10px auto; min-height: 90px; background: #e2e8f0; display: flex; align-items: center; justify-content: center; border-radius: 8px; color: #64748b; font-weight: bold;">
    Google AdSense - Top Banner Ad
</div>
`;

const bottomAdHtml = `
<!-- BOTTOM AD SPACE (Replace with Google AdSense Code) -->
<div style="text-align: center; margin: 20px auto 10px; min-height: 90px; background: #e2e8f0; display: flex; align-items: center; justify-content: center; border-radius: 8px; color: #64748b; font-weight: bold;">
    Google AdSense - Bottom Banner Ad
</div>
`;

const sidebarAdHtml = `
<!-- SIDE/EXTRA AD SPACE (Replace with Google AdSense Code) -->
<div style="text-align: center; margin-top: 20px; min-height: 250px; background: #e2e8f0; display: flex; align-items: center; justify-content: center; border-radius: 8px; color: #64748b; font-weight: bold;">
    Google AdSense - Square Display Ad
</div>
`;

const outputHtml = `<?xml version="1.0" encoding="UTF-8" ?>
<!DOCTYPE html>
<html b:css='false' b:defaultwidgetversion='2' b:layoutsVersion='3' b:responsive='true' b:templateVersion='1.0.0' expr:dir='data:blog.languageDirection' xmlns='http://www.w3.org/1999/xhtml' xmlns:b='http://www.google.com/2005/gml/b' xmlns:data='http://www.google.com/2005/gml/data' xmlns:expr='http://www.google.com/2005/gml/expr'>
<head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no" />
    <title>SpeedTyper - Free Typing Speed Test</title>
    <meta name="description" content="Check your typing speed for free! Get your WPM and CPM score with SpeedTyper." />
    <!-- Google Fonts escaped for XML -->
    <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&amp;family=JetBrains+Mono:wght@400;500;700&amp;display=swap" rel="stylesheet" />
    <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css" />
    
    <b:skin><![CDATA[
/* --- style.css --- */
${styleCss}
/* --- dark-mode.css --- */
${darkCss}
    ]]></b:skin>
    
    <script src="https://cdn.jsdelivr.net/npm/chart.js"></script>
</head>
<body class="light-mode">

    <!-- REQUIRED BY BLOGGER THEME (Hidden) -->
    <b:section id='hidden-section' showaddelement='no' style='display:none'>
        <b:widget id='Blog1' locked='true' title='Blog Posts' type='Blog' version='2'>
            <b:includable id='main'></b:includable>
        </b:widget>
    </b:section>

${
// Extract everything inside body tags from index.html
indexHtml.match(/<body[^>]*>([\s\S]*?)<\/body>/)[1]
  .replace(/<script type="module" src="js\/main\.js"><\/script>/, '')
  .replace(/Technical & complex words/g, 'Technical &amp; complex words')
  .replace(/<div class="lc-hero">/, `${topAdHtml}\n<div class="lc-hero">`)
  .replace(/<div class="history-section mt-4 hidden" id="history-section">/, `${bottomAdHtml}\n<div class="history-section mt-4 hidden" id="history-section">`)
  .replace(/<\/main>/, `${sidebarAdHtml}\n</main>`)
  .replace(/<input([^>]+[^\/])>/g, '<input$1 />')
}

<script>
// <![CDATA[
${bundledJs}
// ]]>
</script>

</body>
</html>`;

// 5. Save output
fs.writeFileSync(path.join(__dirname, 'speedtyper-blogger.html'), outputHtml);
console.log('Successfully generated speedtyper-blogger.html as a valid Blogger Theme XML');
