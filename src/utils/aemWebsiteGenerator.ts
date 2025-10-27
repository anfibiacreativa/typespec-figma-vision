import * as path from 'path';
import { writeFile, ensureDirectory } from './fileUtils';

export interface AemWebsiteConfig {
  projectPath: string;
  serviceName: string;
  entities: Array<{
    name: string;
    properties: Array<{ name: string; type: string }>;
  }>;
}

/**
 * Generates an AEM/Franklin website structure
 */
export async function generateAemWebsite(config: AemWebsiteConfig): Promise<void> {
  const { projectPath, serviceName, entities } = config;
  const websitePath = path.join(projectPath, 'website');

  // Create website directory structure
  await ensureDirectory(path.join(websitePath, 'blocks'));
  await ensureDirectory(path.join(websitePath, 'scripts'));
  await ensureDirectory(path.join(websitePath, 'styles'));

  // Generate fstab.yaml for SharePoint integration
  await generateFstab(websitePath);

  // Generate main index page
  await generateIndexPage(websitePath, serviceName);

  // Generate product block (for catalog)
  const productEntity = entities.find(e => 
    e.name.toLowerCase().includes('product') || 
    e.name.toLowerCase().includes('item')
  );
  
  if (productEntity) {
    await generateProductBlock(websitePath, productEntity);
  }

  // Generate scripts (AEM boilerplate)
  await generateScripts(websitePath, serviceName);

  // Generate styles (AEM boilerplate)
  await generateStyles(websitePath);
  
  // Generate head.html
  await generateHead(websitePath);

  // Generate README
  await generateWebsiteReadme(websitePath, serviceName);
}

async function generateFstab(websitePath: string): Promise<void> {
  const fstabContent = `mountpoints:
  /: https://YOUR_SHAREPOINT_SITE/Shared%20Documents/YOUR_FOLDER`;

  await writeFile(path.join(websitePath, 'fstab.yaml'), fstabContent);
}

async function generateIndexPage(websitePath: string, serviceName: string): Promise<void> {
  const indexContent = `# ${serviceName}

Welcome to ${serviceName}

---

## Products

<div class="product-catalog"></div>`;

  await writeFile(path.join(websitePath, 'index.md'), indexContent);
}

async function generateProductBlock(
  websitePath: string,
  _productEntity: { name: string; properties: Array<{ name: string; type: string }> }
): Promise<void> {
  const blocksPath = path.join(websitePath, 'blocks');
  await ensureDirectory(path.join(blocksPath, 'product-catalog'));

  // Generate product-catalog.js
  const blockJs = `/**
 * Product Catalog Block
 * Displays products from SharePoint with TypeScript client integration
 */

import { createOptimizedPicture } from '../../scripts/aem.js';
import { getProducts } from '../../scripts/api-client.js';

export default async function decorate(block) {
  try {
    // Fetch products using generated TypeScript client
    const products = await getProducts();
    
    // Create product grid
    const productGrid = document.createElement('div');
    productGrid.className = 'product-grid';
    
    products.forEach(product => {
      const productCard = createProductCard(product);
      productGrid.appendChild(productCard);
    });
    
    block.innerHTML = '';
    block.appendChild(productGrid);
  } catch (error) {
    console.error('Error loading products:', error);
    block.innerHTML = '<p class="error">Failed to load products</p>';
  }
}

function createProductCard(product) {
  const card = document.createElement('div');
  card.className = 'product-card';
  
  const imageUrl = product.imageUrl || product.image || '/default-product.jpg';
  const picture = createOptimizedPicture(imageUrl, product.name);
  
  card.innerHTML = \`
    <div class="product-image"></div>
    <div class="product-info">
      <h3>\${product.name}</h3>
      <p class="product-description">\${product.description || ''}</p>
      <p class="product-price">\${formatPrice(product.price)}</p>
      \${product.inStock !== undefined ? \`<span class="stock-status \${product.inStock ? 'in-stock' : 'out-of-stock'}">\${product.inStock ? 'In Stock' : 'Out of Stock'}</span>\` : ''}
    </div>
  \`;
  
  card.querySelector('.product-image').appendChild(picture);
  
  return card;
}

function formatPrice(price) {
  if (typeof price === 'number') {
    return \`$\${price.toFixed(2)}\`;
  }
  return price;
}
`;

  await writeFile(path.join(blocksPath, 'product-catalog', 'product-catalog.js'), blockJs);

  // Generate product-catalog.css
  const blockCss = `.product-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
  gap: 2rem;
  padding: 2rem 0;
}

.product-card {
  background: #fff;
  border-radius: 8px;
  overflow: hidden;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
  transition: transform 0.2s, box-shadow 0.2s;
}

.product-card:hover {
  transform: translateY(-4px);
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.15);
}

.product-image {
  width: 100%;
  height: 200px;
  overflow: hidden;
  background: #f5f5f5;
}

.product-image img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.product-info {
  padding: 1.5rem;
}

.product-info h3 {
  margin: 0 0 0.5rem 0;
  font-size: 1.25rem;
  color: #333;
}

.product-description {
  color: #666;
  font-size: 0.9rem;
  margin: 0 0 1rem 0;
  line-height: 1.4;
}

.product-price {
  font-size: 1.5rem;
  font-weight: bold;
  color: #2c5282;
  margin: 0 0 0.5rem 0;
}

.stock-status {
  display: inline-block;
  padding: 0.25rem 0.75rem;
  border-radius: 4px;
  font-size: 0.85rem;
  font-weight: 500;
}

.stock-status.in-stock {
  background: #c6f6d5;
  color: #22543d;
}

.stock-status.out-of-stock {
  background: #fed7d7;
  color: #742a2a;
}

.error {
  padding: 2rem;
  text-align: center;
  color: #e53e3e;
}
`;

  await writeFile(path.join(blocksPath, 'product-catalog', 'product-catalog.css'), blockCss);
}

async function generateScripts(websitePath: string, serviceName: string): Promise<void> {
  const scriptsPath = path.join(websitePath, 'scripts');

  // Generate aem.js (Franklin boilerplate)
  const aemJs = `/*
 * Copyright 2024 Adobe. All rights reserved.
 * This file is licensed to you under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License. You may obtain a copy
 * of the License at http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software distributed under
 * the License is distributed on an "AS IS" BASIS, WITHOUT WARRANTIES OR REPRESENTATIONS
 * OF ANY KIND, either express or implied. See the License for the specific language
 * governing permissions and limitations under the License.
 */

/**
 * Loads a CSS file.
 * @param {string} href URL to the CSS file
 */
export async function loadCSS(href) {
  return new Promise((resolve, reject) => {
    if (!document.querySelector(\`head > link[href="\${href}"]\`)) {
      const link = document.createElement('link');
      link.rel = 'stylesheet';
      link.href = href;
      link.onload = resolve;
      link.onerror = reject;
      document.head.append(link);
    } else {
      resolve();
    }
  });
}

/**
 * Loads a JS module.
 * @param {string} src URL to the JS file
 * @param {Object} attrs additional optional attributes
 */
export async function loadScript(src, attrs) {
  return new Promise((resolve, reject) => {
    if (!document.querySelector(\`head > script[src="\${src}"]\`)) {
      const script = document.createElement('script');
      script.src = src;
      if (attrs) {
        // eslint-disable-next-line no-restricted-syntax, guard-for-in
        for (const attr in attrs) {
          script.setAttribute(attr, attrs[attr]);
        }
      }
      script.onload = resolve;
      script.onerror = reject;
      document.head.append(script);
    } else {
      resolve();
    }
  });
}

/**
 * Creates an optimized picture element for an image.
 * @param {string} src The image source URL
 * @param {string} alt The alt text
 * @param {boolean} eager Whether to load the image eagerly
 * @param {Array} breakpoints The breakpoints for responsive images
 */
export function createOptimizedPicture(src, alt = '', eager = false, breakpoints = [{ media: '(min-width: 600px)', width: '2000' }, { width: '750' }]) {
  const url = new URL(src, window.location.href);
  const picture = document.createElement('picture');
  const { pathname } = url;
  const ext = pathname.substring(pathname.lastIndexOf('.') + 1);

  // webp
  breakpoints.forEach((br) => {
    const source = document.createElement('source');
    if (br.media) source.setAttribute('media', br.media);
    source.setAttribute('type', 'image/webp');
    source.setAttribute('srcset', \`\${pathname}?width=\${br.width}&format=webply&optimize=medium\`);
    picture.appendChild(source);
  });

  // fallback
  breakpoints.forEach((br, i) => {
    if (i < breakpoints.length - 1) {
      const source = document.createElement('source');
      if (br.media) source.setAttribute('media', br.media);
      source.setAttribute('srcset', \`\${pathname}?width=\${br.width}&format=\${ext}&optimize=medium\`);
      picture.appendChild(source);
    } else {
      const img = document.createElement('img');
      img.setAttribute('loading', eager ? 'eager' : 'lazy');
      img.setAttribute('alt', alt);
      picture.appendChild(img);
      img.setAttribute('src', \`\${pathname}?width=\${br.width}&format=\${ext}&optimize=medium\`);
    }
  });

  return picture;
}

/**
 * Decorates blocks in a container element.
 * @param {Element} main The container element
 */
async function decorateBlocks(main) {
  main.querySelectorAll('div.product-catalog').forEach((block) => {
    const blockName = 'product-catalog';
    block.classList.add('block');
    block.dataset.blockName = blockName;
  });
}

/**
 * Loads a block.
 * @param {Element} block The block element
 */
async function loadBlock(block) {
  const blockName = block.dataset.blockName;
  try {
    const cssLoaded = loadCSS(\`/blocks/\${blockName}/\${blockName}.css\`);
    const decorationComplete = new Promise((resolve) => {
      (async () => {
        try {
          const mod = await import(\`/blocks/\${blockName}/\${blockName}.js\`);
          if (mod.default) {
            await mod.default(block);
          }
        } catch (error) {
          console.error(\`failed to load module for \${blockName}\`, error);
        }
        resolve();
      })();
    });
    await Promise.all([cssLoaded, decorationComplete]);
  } catch (error) {
    console.error(\`failed to load block \${blockName}\`, error);
  }
}

/**
 * Loads all blocks in a container element.
 * @param {Element} main The container element
 */
async function loadBlocks(main) {
  main.querySelectorAll('.block').forEach(async (block) => loadBlock(block));
}

/**
 * Decorates the main element.
 * @param {Element} main The main element
 */
export function decorateMain(main) {
  decorateBlocks(main);
  loadBlocks(main);
}

// Auto-init
if (document.readyState === 'loading') {
  window.addEventListener('DOMContentLoaded', () => decorateMain(document.querySelector('main')));
} else {
  decorateMain(document.querySelector('main'));
}
`;

  await writeFile(path.join(scriptsPath, 'aem.js'), aemJs);

  // Generate api-client.js wrapper
  const apiClientJs = `/**
 * API Client Wrapper
 * Uses the generated TypeScript client to fetch data
 */

// Import generated TypeScript client
// TODO: Update path after client is generated
import { ${serviceName}Client } from '../generated/client/src/index.js';

let client;

function getClient() {
  if (!client) {
    // Initialize client with API base URL
    const baseUrl = window.location.origin + '/api'; // Adjust as needed
    client = new ${serviceName}Client({ endpoint: baseUrl });
  }
  return client;
}

/**
 * Fetch all products
 */
export async function getProducts(options = {}) {
  try {
    const apiClient = getClient();
    const response = await apiClient.products.list(options);
    return response.body || [];
  } catch (error) {
    console.error('Error fetching products:', error);
    throw error;
  }
}

/**
 * Fetch single product by ID
 */
export async function getProduct(id) {
  try {
    const apiClient = getClient();
    const response = await apiClient.products.get({ id });
    return response.body;
  } catch (error) {
    console.error('Error fetching product:', error);
    throw error;
  }
}
`;

  await writeFile(path.join(scriptsPath, 'api-client.js'), apiClientJs);
}

async function generateStyles(websitePath: string): Promise<void> {
  const stylesPath = path.join(websitePath, 'styles');

  const stylesContent = `/*
 * Copyright 2024 Adobe. All rights reserved.
 */

:root {
  /* colors */
  --color-primary: #2c5282;
  --color-secondary: #4299e1;
  --color-background: #fff;
  --color-text: #2d3748;
  --color-text-light: #718096;
  
  /* fonts */
  --body-font-family: -apple-system, blinkmacsystemfont, 'Segoe UI', roboto, oxygen, ubuntu, cantarell, sans-serif;
  --heading-font-family: var(--body-font-family);
  --fixed-font-family: 'Courier New', courier, monospace;
  
  /* body sizes */
  --body-font-size-m: 1rem;
  --body-font-size-s: 0.875rem;
  
  /* heading sizes */
  --heading-font-size-xxl: 3rem;
  --heading-font-size-xl: 2.5rem;
  --heading-font-size-l: 2rem;
  --heading-font-size-m: 1.5rem;
  --heading-font-size-s: 1.25rem;
  --heading-font-size-xs: 1.125rem;
}

* {
  box-sizing: border-box;
}

body {
  margin: 0;
  font-family: var(--body-font-family);
  font-size: var(--body-font-size-m);
  color: var(--color-text);
  background-color: var(--color-background);
  line-height: 1.6;
}

main {
  max-width: 1200px;
  margin: 0 auto;
  padding: 2rem 1rem;
}

h1, h2, h3, h4, h5, h6 {
  font-family: var(--heading-font-family);
  font-weight: 600;
  line-height: 1.25;
  margin-top: 0;
  margin-bottom: 1rem;
  color: var(--color-text);
}

h1 { font-size: var(--heading-font-size-xxl); }
h2 { font-size: var(--heading-font-size-xl); }
h3 { font-size: var(--heading-font-size-l); }
h4 { font-size: var(--heading-font-size-m); }
h5 { font-size: var(--heading-font-size-s); }
h6 { font-size: var(--heading-font-size-xs); }

p {
  margin-top: 0;
  margin-bottom: 1rem;
}

a {
  color: var(--color-primary);
  text-decoration: none;
}

a:hover {
  text-decoration: underline;
}

img {
  max-width: 100%;
  height: auto;
}

.block {
  margin: 2rem 0;
}
`;

  await writeFile(path.join(stylesPath, 'styles.css'), stylesContent);
}

async function generateHead(websitePath: string): Promise<void> {
  const headContent = `<meta
  http-equiv="Content-Security-Policy"
  content="script-src 'nonce-aem' 'strict-dynamic' 'unsafe-inline' http: https:; base-uri 'self'; object-src 'none';"
  move-to-http-header="true"
>
<meta name="viewport" content="width=device-width, initial-scale=1"/>
<script nonce="aem" src="/scripts/aem.js" type="module"></script>
<script nonce="aem" src="/scripts/scripts.js" type="module"></script>
<link rel="stylesheet" href="/styles/styles.css"/>
<link rel="icon" href="data:,">`;

  await writeFile(path.join(websitePath, 'head.html'), headContent);
}

async function generateWebsiteReadme(websitePath: string, serviceName: string): Promise<void> {
  const readmeContent = `# ${serviceName} Website

This is an AEM/Franklin website that displays your product catalog from SharePoint.

> **Note**: This website is based on the [official AEM Boilerplate](https://github.com/adobe/aem-boilerplate).
> The core AEM scripts (\`scripts/aem.js\`, \`scripts/scripts.js\`) are included from the boilerplate.
> See [AEM Documentation](https://www.aem.live/docs/) for more details.

## Setup

### 1. Configure SharePoint

Edit \`fstab.yaml\` and update with your SharePoint details:

\`\`\`yaml
mountpoints:
  /: https://YOUR_SHAREPOINT_SITE/Shared%20Documents/YOUR_FOLDER
\`\`\`

### 2. Create SharePoint Content

In your SharePoint site, create an Excel file or SharePoint List with these columns:

#### Product Columns (minimum):
- **name** (Text) - Product name
- **description** (Text) - Product description
- **price** (Number) - Product price
- **imageUrl** (Text) - URL to product image
- **inStock** (Yes/No) - Stock status
- **category** (Text) - Product category

#### Example Excel Structure:
| name | description | price | imageUrl | inStock | category |
|------|-------------|-------|----------|---------|----------|
| Product A | Great product | 29.99 | /media/product-a.jpg | Yes | Electronics |
| Product B | Amazing item | 49.99 | /media/product-b.jpg | Yes | Home |

### 3. Add Product Images

Upload product images to SharePoint:
1. Create a \`media\` folder in your SharePoint site
2. Upload images
3. Reference them in the \`imageUrl\` column as \`/media/image-name.jpg\`

### 4. Preview Locally

Install the [AEM CLI](https://www.aem.live/developer/local-development):

\`\`\`bash
npm install -g @adobe/aem-cli
\`\`\`

Then start the local server:

\`\`\`bash
aem up
\`\`\`

Visit http://localhost:3000

### 5. Deploy

Follow [AEM deployment guide](https://www.aem.live/docs/setup-customer-sharepoint) to deploy your site.

## Features

- **Product Catalog Block**: Displays products in a responsive grid
- **TypeScript Client Integration**: Uses generated API client for data fetching
- **SharePoint Integration**: Content managed in SharePoint
- **Optimized Images**: Automatic image optimization via AEM
- **Responsive Design**: Mobile-first responsive layouts

## Generated TypeScript Client

The TypeScript client is generated in \`../generated/client/\` and provides type-safe API access.

Example usage:
\`\`\`javascript
import { getProducts, getProduct } from './scripts/api-client.js';

// Fetch all products
const products = await getProducts();

// Fetch single product
const product = await getProduct('123');
\`\`\`

## Customization

### Styling
Edit \`styles/styles.css\` to customize the look and feel.

### Product Block
Customize \`blocks/product-catalog/product-catalog.js\` and \`product-catalog.css\` to change how products are displayed.

## Resources

- [AEM/Franklin Documentation](https://www.aem.live/docs/)
- [Franklin Tutorial](https://www.aem.live/developer/tutorial)
- [SharePoint Integration](https://www.aem.live/docs/setup-customer-sharepoint)
`;

  await writeFile(path.join(websitePath, 'README.md'), readmeContent);
}
