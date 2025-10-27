# Feature: TypeScript Client Generation & AEM Website

## Overview

This feature adds two powerful capabilities to the TypeSpec Figma Vision extension:

1. **TypeScript Client SDK Generation** - Automatically generate type-safe TypeScript clients
2. **AEM/Franklin Website** - Create modern websites that consume SharePoint data

## Feature Flag UI

In the Figma import configuration screen, users now see two checkboxes:

- ✅ **Generate TypeScript Client** (checked by default)
  - Uses `@azure-tools/typespec-ts` emitter
  - Generates SDK in `generated/client/`
  - Creates package: `{projectName}-client`

- ☐ **Create AEM Website (Franklin)** (unchecked by default)
  - Generates complete website in `website/` directory
  - Integrates with Microsoft SharePoint for content
  - Uses Adobe Experience Manager (Franklin) framework

## Use Case: Product Catalog from Figma

### The Problem
You design a product catalog in Figma. You need:
- A TypeSpec API specification
- A TypeScript client to fetch data
- A modern website to display products
- Product data stored in SharePoint

### The Solution

1. **Design in Figma** - Create product cards with AI vision detection
2. **Import & Configure**:
   - Check ✅ Generate TypeScript Client
   - Check ✅ Create AEM Website
3. **Extension generates**:
   - TypeSpec specification from Figma design
   - TypeScript SDK for type-safe data access
   - Complete AEM website with product catalog
   - SharePoint integration setup

4. **You provide**:
   - Product data in SharePoint Excel/List
   - Product images in SharePoint media folder
   - SharePoint URL in `fstab.yaml`

5. **Result**: Production-ready product catalog website

## Generated TypeScript Client

### What Gets Generated

```
generated/
└── client/
    ├── src/
    │   ├── api/
    │   ├── models/
    │   └── index.ts
    ├── package.json
    └── tsconfig.json
```

### Package Configuration

```json
{
  "name": "my-project-client",
  "version": "1.0.0",
  "main": "dist/index.js",
  "types": "dist/index.d.ts"
}
```

### Usage Example

```typescript
import { MyProjectClient } from 'my-project-client';

const client = new MyProjectClient({
  endpoint: 'https://api.example.com'
});

const products = await client.products.list();
```

## Generated AEM Website

### Directory Structure

```
website/
├── fstab.yaml                    # SharePoint mounting
├── blocks/
│   └── product-catalog/
│       ├── product-catalog.js    # Product display logic
│       └── product-catalog.css   # Styling
├── scripts/
│   ├── aem.js                    # Franklin boilerplate
│   └── api-client.js             # TypeScript client wrapper
├── styles/
│   └── styles.css                # Base styles
├── index.md                      # Landing page
└── README.md                     # Setup instructions
```

### Key Components

#### 1. Product Catalog Block

**JavaScript** (`blocks/product-catalog/product-catalog.js`):
- Fetches products from TypeScript client
- Renders responsive grid of product cards
- Handles loading/error states
- Formats prices and stock status

**CSS** (`blocks/product-catalog/product-catalog.css`):
- Responsive grid layout (1-4 columns)
- Card design with hover effects
- Mobile-optimized
- Accessibility features

#### 2. API Client Wrapper

**`scripts/api-client.js`**:
```javascript
import { ProductsClient } from '../../generated/client/src/index.js';

export async function getProducts() {
  const client = new ProductsClient();
  return await client.list();
}
```

Wraps the generated TypeScript client for easy use in AEM blocks.

#### 3. SharePoint Integration

**`fstab.yaml`**:
```yaml
mountpoints:
  /: https://YOUR_SITE.sharepoint.com/.../YOUR_FOLDER
```

Maps SharePoint content to the website, enabling:
- Excel/Lists as data sources
- Media folder for images
- Real-time content updates

### SharePoint Data Structure

**Excel/List Columns**:
| Column | Type | Description |
|--------|------|-------------|
| name | Text | Product name |
| description | Text | Product description |
| price | Number | Product price |
| imageUrl | Text | Path to image |
| inStock | Yes/No | Availability |
| category | Text | Product category |

**Sample Data**:
```
name: "Wireless Mouse"
description: "Ergonomic wireless mouse"
price: 29.99
imageUrl: "/media/mouse.jpg"
inStock: Yes
category: "Electronics"
```

## Development Workflow

### 1. Initial Setup

```bash
# Import Figma design
# Check both checkboxes in config

# Extension generates everything
```

### 2. Configure SharePoint

```bash
# Edit website/fstab.yaml
# Add your SharePoint URL

# Create products.xlsx in SharePoint
# Upload images to /media folder
```

See `SHAREPOINT_SETUP.md` for detailed instructions.

### 3. Local Development

```bash
# Install AEM CLI
npm install -g @adobe/aem-cli

# Start local server
cd website
aem up

# Open http://localhost:3000
```

### 4. Build & Deploy

```bash
# Build TypeSpec & Generate Client
npm run build

# Test client
cd generated/client
npm install
npm run build

# Deploy to AEM
# Follow AEM deployment guide
```

## Technical Details

### TypeScript Client Emitter

**tspconfig.yaml**:
```yaml
emit:
  - "@azure-tools/typespec-ts"

options:
  "@azure-tools/typespec-ts":
    package-dir: "{output-dir}/client"
    packageDetails:
      name: "{projectName}-client"
      version: "1.0.0"
    generateMetadata: true
    generateTest: false
```

### AEM Website Features

**Franklin Boilerplate**:
- Auto-optimized images
- Lazy loading
- SEO-friendly markup
- Mobile-first design

**Product Catalog**:
- Responsive grid (1-4 columns)
- Stock status indicators
- Price formatting
- Category filtering (future enhancement)

**SharePoint Integration**:
- Excel/List data source
- Media library for images
- Real-time updates
- No database required

## Files Modified

### Core Extension Files

1. **`src/webviews/figmaImport.html`**:
   - Added `.checkbox-group` styling
   - Added two checkboxes with labels
   - Updated form submission logic

2. **`src/utils/projectScaffolder.ts`**:
   - Added `generateClient` and `createAemWebsite` options
   - Implemented `generateTypeScriptClient()` function
   - Implemented `generateTspConfigWithClient()` function
   - Conditional generation logic

3. **`src/extension.ts`**:
   - Extract `generateClient` and `createAemWebsite` from webview
   - Pass options to `scaffoldTypeSpecProject()`
   - Pass entities for dynamic block generation

### New Utility Files

4. **`src/utils/aemWebsiteGenerator.ts`** (NEW):
   - `generateAemWebsite()` - Main orchestrator
   - `generateFstab()` - SharePoint config
   - `generateIndexPage()` - Landing page
   - `generateProductBlock()` - Catalog block
   - `generateScripts()` - AEM + API client
   - `generateStyles()` - CSS styling
   - `generateWebsiteReadme()` - Setup docs

### Documentation

5. **`SHAREPOINT_SETUP.md`** (NEW):
   - Complete SharePoint integration guide
   - Excel/List setup instructions
   - Image upload guidelines
   - Troubleshooting section
   - Production deployment guide

## Testing Checklist

- [ ] Import Figma design with generateClient=true
  - [ ] Verify `generated/client/` directory created
  - [ ] Check package.json has correct name
  - [ ] Verify TypeScript client compiles
  - [ ] Test client usage

- [ ] Import Figma design with createAemWebsite=true
  - [ ] Verify `website/` directory created
  - [ ] Check all blocks, scripts, styles present
  - [ ] Verify fstab.yaml generated
  - [ ] Test local AEM server

- [ ] Import with both options enabled
  - [ ] Verify both outputs generated
  - [ ] Check api-client.js references correct client
  - [ ] Test end-to-end product display

- [ ] SharePoint integration
  - [ ] Create test Excel file
  - [ ] Upload test images
  - [ ] Configure fstab.yaml
  - [ ] Verify products load

## Future Enhancements

### Client Generation
- [ ] Add support for more emitters (Python, Java, etc.)
- [ ] Generate API documentation from TypeSpec
- [ ] Add authentication/authorization helpers
- [ ] Generate example usage code

### AEM Website
- [ ] Add more block templates (hero, testimonials, etc.)
- [ ] Category filtering in product catalog
- [ ] Search functionality
- [ ] Shopping cart integration
- [ ] Product detail pages
- [ ] Pagination for large catalogs

### SharePoint Integration
- [ ] Support multiple data sources
- [ ] Real-time sync indicators
- [ ] Admin interface for product management
- [ ] Bulk import/export tools

## Resources

- [TypeSpec Documentation](https://typespec.io/)
- [@azure-tools/typespec-ts](https://github.com/Azure/typespec-azure/tree/main/packages/typespec-ts)
- [AEM/Franklin Documentation](https://www.aem.live/docs/)
- [SharePoint Lists](https://support.microsoft.com/en-us/office/introduction-to-lists-0a1c3ace-def0-44af-b225-cfa8d92c52d7)

## Summary

This feature transforms the extension from a TypeSpec generator into a complete **design-to-deployment** solution:

1. **Design** in Figma
2. **Generate** TypeSpec, Client, and Website
3. **Configure** SharePoint data
4. **Deploy** to production

All from a single extension with two checkboxes.
