# Complete Setup Guide

This guide explains how to set up and use all features of the TypeSpec Figma Vision extension, including local AI with Ollama, AEM Franklin websites, TypeScript client testing, and SharePoint integration.

## Table of Contents

1. [AI Model Setup](#ai-model-setup)
2. [Using Ollama (Local AI)](#using-ollama-local-ai)
3. [Testing TypeSpec API Endpoints](#testing-typespec-api-endpoints)
4. [Running AEM Franklin Website](#running-aem-franklin-website)
5. [SharePoint Setup](#sharepoint-setup)
6. [Complete Workflow Example](#complete-workflow-example)

---

## AI Model Setup

The extension supports three AI providers for analyzing Figma designs:

### Option 1: OpenAI (Cloud - Recommended for Best Accuracy)

**Pros**: 
- Best accuracy (GPT-4o Vision)
- Fast (10-30 seconds)
- Most reliable

**Cons**:
- Requires API key
- Costs ~$0.01-0.05 per analysis

**Setup**:
1. Get API key from [OpenAI Platform](https://platform.openai.com/api-keys)
2. In extension webview, select "OpenAI"
3. Paste your API key
4. Click "Import Design"

### Option 2: Ollama (Local - Free & Private)

**Pros**:
- Completely free
- Private (runs locally)
- No API costs
- No internet required after model download

**Cons**:
- Slower (3-10 minutes depending on hardware)
- Requires local GPU for best performance
- Less accurate than GPT-4o (but improving)

**Setup**: See [Using Ollama](#using-ollama-local-ai) section below

### Option 3: Custom Endpoint

**For**: Azure OpenAI, self-hosted models, or other OpenAI-compatible APIs

**Setup**:
1. In extension webview, select "Custom"
2. Enter base URL (e.g., `https://your-azure-openai.openai.azure.com`)
3. Enter API key
4. Enter model name (e.g., `gpt-4o`)

---

## Using Ollama (Local AI)

### What is Ollama?

Ollama is a free, open-source tool that runs AI models locally on your computer. It's perfect for:
- Privacy-sensitive projects
- Offline development
- Cost savings (no API fees)
- Experimentation

### Installation

#### macOS
```bash
# Install via Homebrew
brew install ollama

# Or download from https://ollama.ai/
```

#### Linux
```bash
curl -fsSL https://ollama.ai/install.sh | sh
```

#### Windows
Download installer from [https://ollama.ai/download/windows](https://ollama.ai/download/windows)

### Download Vision Model

After installing Ollama, download a vision-capable model:

```bash
# Download Llama 3.2 Vision (recommended)
ollama pull llama3.2-vision

# Alternative: Other vision models
ollama pull llava
ollama pull bakllava
```

**Note**: Model download is ~5-7GB and may take 10-30 minutes depending on internet speed.

### Start Ollama Server

```bash
# Start the server (runs in background)
ollama serve
```

**Check if running**:
```bash
# Should return model list
curl http://localhost:11434/api/tags
```

### Using Ollama in Extension

1. **Start Ollama**: Run `ollama serve` in terminal
2. **Import Figma Design**:
   - Open extension webview
   - Select "Ollama" as AI provider
   - Enter model name: `llama3.2-vision` (or your chosen model)
   - Paste Figma URL
   - Click "Import Design"

3. **Wait for Analysis**:
   - Ollama takes longer than OpenAI (typically 3-10 minutes)
   - Progress updates every 10 seconds
   - Don't close VS Code during analysis

### What to Expect with Ollama

**Analysis Time**:
- Simple designs (1-2 entities): 2-5 minutes
- Medium complexity (3-5 entities): 5-8 minutes
- Complex designs (6+ entities): 8-12 minutes

**Accuracy**:
- **Good at**: Identifying UI patterns (catalogs, forms, carts)
- **Fair at**: Complex entity relationships
- **May need retry**: Unusual or highly custom interfaces

**Hardware Requirements**:
- **Minimum**: 8GB RAM, CPU-only (slow)
- **Recommended**: 16GB RAM, GPU with 4GB+ VRAM
- **Optimal**: 32GB RAM, GPU with 8GB+ VRAM

### Troubleshooting Ollama

#### "Failed to connect to Ollama"
```bash
# Check if Ollama is running
curl http://localhost:11434/api/tags

# If not running, start it
ollama serve
```

#### "Model not found"
```bash
# List installed models
ollama list

# Pull the model if missing
ollama pull llama3.2-vision
```

#### Analysis takes too long
- **Expected**: 3-10 minutes is normal
- **If > 15 minutes**: Cancel and retry with simpler prompt
- **Alternative**: Switch to OpenAI for faster results

#### Poor accuracy
- Try a different model: `ollama pull llava`
- Use OpenAI for complex designs
- Simplify your Figma design (fewer components)

---

## Testing TypeSpec API Endpoints

After generating a TypeSpec project, you have **two server implementations**:

### 1. REST API Server (OpenAPI)

**Location**: `test-output/your-project/dist/src/server.js`

**What it is**:
- Traditional REST API
- HTTP endpoints (GET, POST, PUT, DELETE)
- JSON responses
- OpenAPI 3.0 compliant

**Start the server**:
```bash
cd test-output/your-project

# Install dependencies (if not done)
npm install --legacy-peer-deps

# Build TypeScript (if not done)
npm run build:ts

# Start server
npm start
```

**Server runs on**: http://localhost:3000

**Test endpoints**:

```bash
# Example: Get all products (catalog endpoint)
curl http://localhost:3000/products

# Example: Get single product by ID
curl http://localhost:3000/products/123

# Example: Create new product (POST)
curl -X POST http://localhost:3000/products \
  -H "Content-Type: application/json" \
  -d '{"name":"Test Product","price":29.99}'

# Example: Update product (PUT)
curl -X PUT http://localhost:3000/products/123 \
  -H "Content-Type: application/json" \
  -d '{"name":"Updated Product","price":39.99}'

# Example: Delete product
curl -X DELETE http://localhost:3000/products/123
```

**Response format** (example):
```json
{
  "id": "123",
  "name": "Wireless Mouse",
  "description": "Ergonomic wireless mouse",
  "price": 29.99,
  "imageUrl": "/media/mouse.jpg",
  "inStock": true,
  "category": "Electronics"
}
```

### 2. MCP Server (Model Context Protocol)

**Location**: `test-output/your-project/dist/src/mcp-server.js`

**What it is**:
- AI agent/tool access protocol
- Designed for GitHub Copilot, Claude, etc.
- JSON-RPC format
- Structured tool responses

**Start the MCP server**:
```bash
cd test-output/your-project

# Start MCP server
npm run mcp
```

**Server runs on**: stdio (not HTTP)

**Test with MCP client**:

The MCP server expects JSON-RPC messages over stdin/stdout. Example:

```bash
# Send MCP request
echo '{"jsonrpc":"2.0","id":1,"method":"tools/list"}' | npm run mcp
```

**Or preview in VS Code**:
1. Run command: **TypeSpec: Preview MCP**
2. View tools and schemas in JSON format

### Which Server to Use?

| Use Case | Server Type | Command |
|----------|-------------|---------|
| Web apps, mobile apps, integrations | REST API | `npm start` |
| Testing with curl/Postman | REST API | `npm start` |
| AI agents (Copilot, Claude) | MCP Server | `npm run mcp` |
| Tool definitions for LLMs | MCP Server | `npm run mcp` |

### Testing Both Endpoints

**Workflow**:
1. **Start REST API** (Terminal 1):
   ```bash
   cd test-output/your-project
   npm start
   ```

2. **Start MCP Server** (Terminal 2):
   ```bash
   cd test-output/your-project
   npm run mcp
   ```

3. **Test REST API**:
   ```bash
   # Terminal 3
   curl http://localhost:3000/products
   ```

4. **Test MCP Server**:
   - Use VS Code command: **TypeSpec: Preview MCP**
   - Or integrate with AI tool

### Understanding the Stub Implementations

**Important**: Both servers currently return **stub data**. They don't connect to a real database.

**Example stub** (`dist/src/server.js`):
```typescript
// GET /products - Returns example data
app.get('/products', (req, res) => {
  res.json([
    {
      id: "1",
      name: "Example Product",
      price: 29.99,
      // ... other fields
    }
  ]);
});
```

**To connect real data**:
1. Replace stub implementations with database calls
2. Add database connection (MongoDB, PostgreSQL, etc.)
3. Implement proper CRUD operations
4. Add authentication/authorization

---

## Running AEM Franklin Website

If you checked "Create AEM Website" during import, you have a complete website in the `website/` directory.

### Prerequisites

Install the AEM CLI:
```bash
npm install -g @adobe/aem-cli
```

### Start Local Development Server

```bash
# Navigate to website directory
cd test-output/your-project/website

# Start AEM local server
aem up
```

**Server runs on**: http://localhost:3000

**Open in browser**:
```bash
open http://localhost:3000
```

### What You'll See

1. **Landing page** (`index.md`)
2. **Product catalog block** (displays products)
3. **Responsive grid layout** (1-4 columns based on screen size)

### How It Works

**Data Flow**:
```
SharePoint (products.xlsx)
    ↓
fstab.yaml (mounts SharePoint)
    ↓
AEM Franklin (fetches /products.json)
    ↓
Product Catalog Block (displays products)
    ↓
Your Browser
```

**Key Files**:
- `fstab.yaml` - Maps SharePoint folder to website
- `blocks/product-catalog/product-catalog.js` - Fetches and displays products
- `blocks/product-catalog/product-catalog.css` - Product grid styling

### Testing Without SharePoint

**Problem**: You haven't set up SharePoint yet, but want to see the website.

**Solution**: Create local mock data.

**Steps**:
1. Create `website/products.json`:
   ```json
   {
     "data": [
       {
         "name": "Wireless Mouse",
         "description": "Ergonomic wireless mouse",
         "price": "29.99",
         "imageUrl": "/media/mouse.jpg",
         "inStock": "Yes",
         "category": "Electronics"
       },
       {
         "name": "USB-C Cable",
         "description": "6ft braided cable",
         "price": "14.99",
         "imageUrl": "/media/cable.jpg",
         "inStock": "Yes",
         "category": "Electronics"
       }
     ]
   }
   ```

2. **Temporarily modify** `blocks/product-catalog/product-catalog.js`:
   ```javascript
   async function fetchProducts() {
     try {
       // Use local JSON instead of SharePoint
       const response = await fetch('/products.json');
       if (!response.ok) {
         throw new Error(`HTTP error! status: ${response.status}`);
       }
       const data = await response.json();
       return data.data || [];
     } catch (error) {
       console.error('Error fetching products:', error);
       return [];
     }
   }
   ```

3. **Restart AEM**:
   ```bash
   # Stop server (Ctrl+C)
   # Start again
   aem up
   ```

4. **View products** at http://localhost:3000

### Customizing the Website

**Change product grid columns**:

Edit `website/blocks/product-catalog/product-catalog.css`:
```css
.product-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(280px, 1fr)); /* Change 280px */
  gap: 2rem; /* Change spacing */
}
```

**Add filtering**:

Edit `website/blocks/product-catalog/product-catalog.js`:
```javascript
// Add filter controls
const filters = document.createElement('div');
filters.innerHTML = `
  <select id="category-filter">
    <option value="">All Categories</option>
    <option value="Electronics">Electronics</option>
    <option value="Home">Home</option>
  </select>
`;

// Filter products
const filterSelect = filters.querySelector('#category-filter');
filterSelect.addEventListener('change', (e) => {
  const category = e.target.value;
  const filteredProducts = category 
    ? products.filter(p => p.category === category)
    : products;
  renderProducts(filteredProducts);
});
```

**Change colors**:

Edit `website/styles/styles.css`:
```css
:root {
  --color-primary: #2c5282;     /* Change primary color */
  --color-secondary: #4299e1;   /* Change secondary color */
  --color-background: #fff;     /* Change background */
}
```

### Production Deployment

Once you're happy with local development:

1. **Configure SharePoint** (see next section)
2. **Test with real data**
3. **Deploy to AEM**:
   - Follow [AEM deployment guide](https://www.aem.live/docs/setup-byo-cdn-push-invalidation)
   - Configure your domain
   - Enable CDN

---

## SharePoint Setup

For detailed SharePoint setup, see [SHAREPOINT_SETUP.md](./SHAREPOINT_SETUP.md).

### Quick Start (OneDrive - Easiest for Testing)

**Why OneDrive**: Free, simple, no organization required.

**Steps**:

1. **Go to OneDrive**:
   - Visit [OneDrive.com](https://onedrive.live.com)
   - Sign in with any Microsoft account (Hotmail, Outlook.com, etc.)

2. **Create Project Folder**:
   - Click "New" → "Folder"
   - Name: `ProductCatalog`

3. **Create Excel File**:
   - Inside `ProductCatalog`, click "New" → "Excel workbook"
   - Name: `products.xlsx`
   - Add columns: `name`, `description`, `price`, `imageUrl`, `inStock`, `category`
   - Add sample products:
     ```
     name: Wireless Mouse
     description: Ergonomic wireless mouse
     price: 29.99
     imageUrl: /media/mouse.jpg
     inStock: Yes
     category: Electronics
     ```

4. **Create Media Folder**:
   - Back in `ProductCatalog`, create folder: `media`
   - Upload product images (mouse.jpg, cable.jpg, etc.)

5. **Share Folder**:
   - Right-click `ProductCatalog` → "Share"
   - Set to "Anyone with the link can view"
   - **Copy the share link**

6. **Update fstab.yaml**:
   ```yaml
   mountpoints:
     /: YOUR_ONEDRIVE_SHARE_LINK
   ```

7. **Test**:
   ```bash
   cd website
   aem up
   open http://localhost:3000
   ```

   Products should now display!

### SharePoint (Business/Production)

**When to use**: Team projects, production sites, enterprise.

**Steps**:

1. **Access SharePoint**:
   - Navigate to your organization's SharePoint site
   - Create document library or folder

2. **Create Excel/List**:
   - Same columns as OneDrive setup
   - Or use SharePoint List instead of Excel

3. **Upload Images**:
   - Create `media` folder
   - Upload product images

4. **Get SharePoint URL**:
   - Copy URL from browser address bar
   - Format: `https://yourcompany.sharepoint.com/sites/your-site/Shared%20Documents/your-folder`

5. **Update fstab.yaml**:
   ```yaml
   mountpoints:
     /: https://yourcompany.sharepoint.com/sites/ProductSite/Shared%20Documents/ProductData
   ```

6. **Configure Permissions**:
   - Ensure AEM can access SharePoint site
   - Set appropriate read permissions

7. **Test & Deploy**:
   - Test locally with `aem up`
   - Deploy to production (see AEM docs)

### Troubleshooting

**Products don't load**:
- Check browser console for errors
- Verify Excel file has correct column names (case-sensitive)
- Ensure SharePoint folder is accessible
- Check `fstab.yaml` URL is correct

**Images don't display**:
- Verify images are in `/media` folder
- Check `imageUrl` paths start with `/media/`
- Ensure images are accessible (permissions)

---

## Complete Workflow Example

Let's walk through a complete example from Figma design to live website.

### Scenario: E-commerce Product Catalog

**Goal**: Create a product catalog website with AI-generated API and TypeScript client.

### Step 1: Design in Figma

1. Create Figma design with product cards
2. Include: product image, name, price, description
3. Get Figma URL: `https://www.figma.com/design/n0l5cOMAlgEbbX0M7QuzZm/Product-Catalog`

### Step 2: Import with Extension

1. **Open VS Code**
2. **Run command**: `TypeSpec: Import from Figma (Interactive)`
3. **Configure**:
   - AI Provider: Ollama (free) or OpenAI (faster)
   - Model: `llama3.2-vision` (Ollama) or GPT-4o (OpenAI)
   - Figma URL: `https://www.figma.com/design/n0l5cOMAlgEbbX0M7QuzZm/Product-Catalog`
   - ✅ Generate TypeScript Client
   - ✅ Create AEM Website
4. **Import**: Wait 30 seconds (OpenAI) or 5 minutes (Ollama)
5. **Confirm**: Review AI analysis, click "Yes, Generate TypeSpec"
6. **Compile**: Click "Yes, Run Compilation"

### Step 3: Set Up Ollama (if using local AI)

```bash
# Install Ollama
brew install ollama

# Download vision model (5-7GB, takes 10-30 min)
ollama pull llama3.2-vision

# Start server
ollama serve
```

### Step 4: Review Generated Code

**Check generated files**:
```bash
cd test-output/your-project

# TypeSpec specification
cat main.tsp

# Generated OpenAPI spec
cat tsp-output/openapi/openapi.yaml

# TypeScript client
ls generated/client/src

# AEM website
ls website
```

### Step 5: Test REST API

```bash
# Build and start server
npm install --legacy-peer-deps
npm run build:ts
npm start
```

**In another terminal**:
```bash
# Test endpoints
curl http://localhost:3000/products
curl http://localhost:3000/products/1
```

### Step 6: Set Up SharePoint (OneDrive)

1. **Go to OneDrive.com**
2. **Create folder**: `ProductCatalog`
3. **Create Excel**:
   - Name: `products.xlsx`
   - Columns: name, description, price, imageUrl, inStock, category
   - Add 3-5 sample products
4. **Create media folder**, upload images
5. **Share folder**, copy link
6. **Update `website/fstab.yaml`** with share link

### Step 7: Run AEM Website

```bash
# Install AEM CLI
npm install -g @adobe/aem-cli

# Start website
cd website
aem up

# Open browser
open http://localhost:3000
```

**Expected result**: Product catalog displays with images from OneDrive!

### Step 8: Customize & Deploy

1. **Customize styling** (`website/styles/styles.css`)
2. **Add features** (filtering, search, pagination)
3. **Test thoroughly**
4. **Deploy to production**:
   - Follow [AEM deployment guide](https://www.aem.live/docs/setup-byo-cdn-push-invalidation)
   - Configure domain
   - Enable CDN

### Result

You now have:
- ✅ TypeSpec API specification
- ✅ OpenAPI 3.0 spec
- ✅ MCP server for AI agents
- ✅ TypeScript client SDK
- ✅ Live product catalog website
- ✅ SharePoint content management

All generated from a single Figma design with AI vision!

---

## Next Steps

### Improve AI Accuracy
- See [AI_TRAINING_GUIDE.md](./AI_TRAINING_GUIDE.md) for fine-tuning tips
- Provide domain-specific examples
- Use few-shot learning

### Extend TypeScript Client
- Add authentication
- Implement caching
- Add retry logic
- Generate documentation

### Enhance AEM Website
- Add more blocks (hero, testimonials, etc.)
- Implement search
- Add category filtering
- Create product detail pages
- Integrate shopping cart

### Production Considerations
- Set up CI/CD pipeline
- Configure monitoring
- Implement authentication
- Add rate limiting
- Set up CDN
- Configure backup strategy

---

## Resources

### Documentation
- [TypeSpec Documentation](https://typespec.io/)
- [AEM/Franklin Docs](https://www.aem.live/docs/)
- [Ollama Documentation](https://ollama.ai/docs/)
- [SharePoint Lists](https://support.microsoft.com/en-us/office/introduction-to-lists-0a1c3ace-def0-44af-b225-cfa8d92c52d7)

### Extension Guides
- [AI Training Guide](./AI_TRAINING_GUIDE.md)
- [SharePoint Setup](./SHAREPOINT_SETUP.md)
- [Feature Documentation](./FEATURE_CLIENT_AEM.md)
- [Usage Guide](./USAGE.md)

### External Resources
- [OpenAI Platform](https://platform.openai.com/)
- [Ollama Models](https://ollama.ai/library)
- [AEM Community](https://discord.gg/aem)
- [TypeSpec GitHub](https://github.com/microsoft/typespec)

---

## Getting Help

### Common Issues

**"Ollama not running"**:
- Run `ollama serve` before importing

**"Products don't load"**:
- Check SharePoint URL in fstab.yaml
- Verify Excel column names match exactly

**"TypeScript errors"**:
- Run `npm run build:ts`
- Check TypeScript version compatibility

**"Import takes too long"**:
- Ollama: 3-10 min is normal
- Try OpenAI for faster results

### Support

- **Extension Issues**: Check extension logs in VS Code
- **AEM Issues**: See [AEM documentation](https://www.aem.live/docs/)
- **SharePoint Issues**: Contact IT admin or Microsoft support
- **Ollama Issues**: Check [Ollama GitHub](https://github.com/ollama/ollama/issues)

---

**Congratulations!** You now know how to use all features of the TypeSpec Figma Vision extension. Happy building! 🚀
