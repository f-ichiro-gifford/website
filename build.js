const fs = require('fs-extra');
const path = require('path');
const { marked } = require('marked');
const chokidar = require('chokidar');

// Configure marked for clean HTML
marked.setOptions({
  breaks: true,
  gfm: true
});

// Auto-detect images for a given page
async function getImagesForPage(pageName) {
  const imageDir = 'images';
  if (await fs.pathExists(imageDir)) {
    const files = await fs.readdir(imageDir);
    // Find images that start with the page name
    return files.filter(file => 
      file.toLowerCase().startsWith(pageName.toLowerCase()) &&
      /\.(jpg|jpeg|png|gif|webp)$/i.test(file)
    );
  }
  return [];
}

// Site configuration
const SITE_CONFIG = {
  title: 'Ajey Pandey',
  email: 'f.ichiro.gifford@gmail.com',
  substack: 'https://energycrystals.io',
  pages: [
    { 
      file: 'index.md', 
      path: 'index.html', 
      title: 'Ajey Pandey',
      nav: 'me',
      showInNav: true
    },
    { 
      file: 'resume.md', 
      path: 'resume.html', 
      title: '(resu)me',
      nav: '(resu)me',
      showInNav: true
    },
    { 
      file: 'great-to-meet-you.md', 
      path: 'great-to-meet-you.html', 
      title: 'Great to meet you',
      nav: null,
      showInNav: false,
      hasImages: true
    },
    { 
      file: 'dateme.md', 
      path: 'dateme.html', 
      title: 'Date me',
      nav: null,
      showInNav: false,
      hasImages: true
    }
  ]
};

// HTML template function
async function createHTMLTemplate(content, pageConfig, currentPath) {
  const isIndex = currentPath === 'index.html';
  const isResume = currentPath === 'resume.html';
  
  // Navigation logic
  const navText = isIndex ? '(resu)me' : 'me';
  const navLink = isIndex ? 'resume.html' : 'index.html';
  
  // Add contact info for index page
  let finalContent = content;
  if (isIndex) {
    finalContent = `
      ${content}
      <div class="contact">
        <p>Email: <a href="mailto:${SITE_CONFIG.email}">${SITE_CONFIG.email}</a></p>
        <p>Substack: <a href="${SITE_CONFIG.substack}" target="_blank">energycrystals.io</a></p>
      </div>
    `;
  }
  
  // Add image grid for pages with images
  if (pageConfig.hasImages) {
    // Auto-detect images based on page name
    const pageName = pageConfig.file.replace('.md', '');
    const images = await getImagesForPage(pageName);
    
    if (images.length > 0) {
      const imageHTML = images.map(img => 
        `<img src="images/${img}" alt="${img}" />`
      ).join('');
      
      finalContent += `
        <div class="image-grid" id="imageGrid">
          ${imageHTML}
        </div>
      `;
    }
  }
  
  return `<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>${pageConfig.title}</title>
    <style>
        @font-face {
            font-family: 'Atkinson Hyperlegible';
            src: url('fonts/Atkinson-Hyperlegible-Regular-102.ttf') format('truetype');
            font-weight: 400;
            font-style: normal;
        }
        
        @font-face {
            font-family: 'Atkinson Hyperlegible';
            src: url('fonts/Atkinson-Hyperlegible-Bold-102.ttf') format('truetype');
            font-weight: 700;
            font-style: normal;
        }
        
        @font-face {
            font-family: 'Atkinson Hyperlegible';
            src: url('fonts/Atkinson-Hyperlegible-Italic-102.ttf') format('truetype');
            font-weight: 400;
            font-style: italic;
        }
        
        @font-face {
            font-family: 'Atkinson Hyperlegible';
            src: url('fonts/Atkinson-Hyperlegible-BoldItalic-102.ttf') format('truetype');
            font-weight: 700;
            font-style: italic;
        }
        
        * {
            margin: 0;
            padding: 0;
            box-sizing: border-box;
        }
        
        body {
            font-family: 'Atkinson Hyperlegible', -apple-system, BlinkMacSystemFont, 'Segoe UI', Helvetica, Arial, sans-serif;
            font-size: 16px;
            line-height: 1.2;
            color: #000;
            background: #fff;
            padding: 40px;
            max-width: 800px;
            margin: 0 auto;
        }
        
        /* Mobile breakpoint: when viewport is 2x taller than wide */
        @media (max-aspect-ratio: 1/2) {
            body {
                padding: 20px;
            }
        }
        
        /* Navigation */
        nav {
            margin-bottom: 60px;
        }
        
        nav a {
            color: #000;
            text-decoration: none;
            font-weight: 700;
            font-size: 18px;
            border-bottom: 2px solid #000;
            padding-bottom: 2px;
        }
        
        nav a:hover {
            border-bottom-width: 3px;
        }
        
        /* Typography */
        h1, h2, h3, h4, h5, h6 {
            text-align: center;
            margin: 30px 0 20px 0;
            font-weight: 700;
        }

        h1 { font-size: 1.8em; }
        h2 { font-size: 1.5em; }
        h3 { font-size: 1.2em; }

        p {
            margin: 0 0 20px 0;
            padding: 0;
            text-align: left;
            line-height: 1.5;
        }

        /* Lists */
        ul, ol {
            margin: 0 0 20px 0;
            padding: 0 0 0 30px;
            text-align: left;
            list-style-position: outside;
        }

        li {
            margin: 0 0 8px 0;
            padding: 0;
            line-height: 1.5;
        }

        /* Nested lists */
        ul ul, ul ol, ol ul, ol ol {
            padding-left: 30px;
        }

        strong, b {
            font-weight: 700;
        }

        em, i {
            font-style: italic;
        }

        a {
            color: #000;
            text-decoration: underline;
            font-weight: 600;
        }
        
        a:hover {
            text-decoration: underline;
            text-decoration-thickness: 2px;
        }
        
        /* Contact section */
        .contact {
            margin-top: 60px;
            padding-top: 30px;
            border-top: 2px solid #000;
            text-align: center;
        }
        
        .contact p {
            text-align: center;
            margin-bottom: 10px;
        }
        
        /* Image grid */
        .image-grid {
            margin-top: 60px;
            display: grid;
            grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
            gap: 20px;
        }
        
        .image-grid img {
            width: 100%;
            height: auto;
            border: 2px solid #000;
        }
        
        /* Blockquotes */
        blockquote {
            border-left: 4px solid #000;
            padding-left: 20px;
            margin: 20px 0;
            font-style: italic;
        }
        
        /* Code blocks */
        code {
            background: #f0f0f0;
            padding: 2px 6px;
            font-family: 'Courier New', Courier, monospace;
            font-weight: 700;
        }
        
        pre {
            background: #f0f0f0;
            padding: 20px;
            overflow-x: auto;
            margin: 20px 0;
        }
        
        pre code {
            background: none;
            padding: 0;
        }
        
        /* HR */
        hr {
            border: none;
            border-top: 2px solid #000;
            margin: 40px 0;
        }
    </style>
</head>
<body>
    ${pageConfig.showInNav ? `<nav><a href="${navLink}">${navText}</a></nav>` : ''}
    
    ${finalContent}
</body>
</html>`;
}

// Build function
async function build() {
  console.log('Building site...');
  
  // Ensure directories exist
  await fs.ensureDir('dist');
  await fs.ensureDir('dist/fonts');
  await fs.ensureDir('dist/images');
  await fs.ensureDir('content');
  
  // Copy fonts
  if (await fs.pathExists('fonts')) {
    await fs.copy('fonts', 'dist/fonts');
    console.log('Copied fonts');
  }
  
  // Copy images
  if (await fs.pathExists('images')) {
    await fs.copy('images', 'dist/images');
    console.log('Copied images');
  }
  
  // Process each page
  for (const page of SITE_CONFIG.pages) {
    const mdPath = path.join('content', page.file);
    const htmlPath = path.join('dist', page.path);
    
    if (await fs.pathExists(mdPath)) {
      const markdown = await fs.readFile(mdPath, 'utf-8');
      const htmlContent = marked(markdown);
      const fullHTML = await createHTMLTemplate(htmlContent, page, page.path);
      
      await fs.writeFile(htmlPath, fullHTML);
      console.log(`Generated ${page.path}`);
    } else {
      console.log(`Missing ${mdPath}`);
    }
  }
  
  console.log('Build complete!');
}

// Watch mode
async function watch() {
  await build();
  console.log('Watching for changes...');
  
  chokidar.watch(['content/**/*.md', 'fonts/**/*', 'images/**/*'], {
    ignoreInitial: true
  }).on('all', async (event, path) => {
    console.log(`${event}: ${path}`);
    await build();
  });
}

// Run build or watch
if (process.argv.includes('--watch')) {
  watch();
} else {
  build();
}