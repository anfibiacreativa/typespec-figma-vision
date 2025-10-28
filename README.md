<!-- prettier-ignore -->
<div align="center">

# TypeSpec Figma AI Generator

[![TypeSpec](https://img.shields.io/badge/TypeSpec-Powered-0090FF?style=flat-square)](https://typespec.io)
[![OpenAPI](https://img.shields.io/badge/OpenAPI-3.0-85EA2D?style=flat-square)](https://www.openapis.org/)
[![MCP](https://img.shields.io/badge/MCP-Enabled-6366F1?style=flat-square)](https://modelcontextprotocol.io)
[![License](https://img.shields.io/badge/License-MIT-white?style=flat-square)](LICENSE)

</div>

A VS Code extension that uses **AI vision** to analyze Figma designs and automatically generates intelligent TypeSpec APIs with both **OpenAPI** and **MCP** specifications.

## Features

- **AI Vision Analysis**: Uses GPT-4o Vision, Ollama, or custom AI models to understand design intent
- **Smart Figma Import**: Paste full Figma URLs directly - no need to extract file IDs
- **Intelligent API Generation**: Creates context-aware REST APIs based on page type (catalog, cart, profile, dashboard, etc.)
- **Full-Stack Generation**: Complete project scaffolding with:
  - TypeSpec specifications with dual emitters (OpenAPI + MCP)
  - Express.js REST API server with working endpoints
  - MCP stdio server for AI agent integration
  - AEM Franklin website with product catalog blocks
  - TypeScript compilation and type safety
  - Ready-to-run npm scripts for all servers
- **Cloud Storage Integration**: AEM websites support SharePoint, OneDrive, or Google Drive/Sheets for data
- **Interactive Testing**: MCP CLI integration for testing MCP servers in the terminal
- **Auto-Compile**: Automatically builds specs and initializes git repositories
- **Interactive UI**: Guided webview interface with AI model selection and next steps
- **Secure Storage**: Tokens stored in VS Code Secret Storage

## Prerequisites

- **Node.js** >= 18
- **VS Code** >= 1.85.0
- **Figma Personal Access Token** ([Get one here](https://www.figma.com/developers/api#access-tokens))
- **AI Model** (one of):
  - OpenAI API key ([Get here](https://platform.openai.com/api-keys))
  - Ollama running locally ([Install here](https://ollama.ai/))
  - Custom OpenAI-compatible endpoint

## Installation

1. Clone this repository
2. Run `npm install --legacy-peer-deps`
3. Run `npm run compile`
4. Press F5 to open Extension Development Host

## Usage

### Interactive Import (Recommended)

1. Open Command Palette (`Cmd+Shift+P` / `Ctrl+Shift+P`)
2. Run **`TypeSpec: Import from Figma (Interactive)`**
3. In the webview form:
   - **Select AI Model Provider**:
     - **OpenAI**: Enter your API key (uses GPT-4o Vision)
     - **Ollama**: Enter model name (default: `llama3.2-vision`, requires Ollama running locally)
     - **Custom**: Enter base URL, API key, and model name
   - **Paste your Figma URL** (full URL or just file ID):
     - Full URL: `https://www.figma.com/design/n0l5cOMAlgEbbX0M7QuzZm/My-Design`
     - Or just ID: `n0l5cOMAlgEbbX0M7QuzZm`
   - **Enter Figma token**
4. Click **Import Design**

### What Happens Next

1. **Screenshot**: Extension renders your Figma design as a PNG
2. **AI Analysis**: AI vision model analyzes the screenshot and identifies:
   - Page type (catalog, cart, profile, dashboard, form, detail)
   - Data entities (Product, User, Order, etc.)
   - Required API operations (GET, POST, PUT, DELETE with smart parameters)
3. **Confirmation**: You'll see a dialog with three options:
   ```
   This is what I could identify. Is this your intent?

   An ecommerce application with:
     - catalog with filters & search
     - pagination support
     - shopping cart
     - checkout process

   Service: EcommerceAPI
   Entities: Product, CartItem, Order
   Operations: 12 endpoints
   ```
   - **"Yes, Generate TypeSpec"** - Proceed with generation
   - **"Not quite right, Try again"** - Re-run AI analysis
   - **"No, Cancel"** - Cancel the import
4. **Generation**: Generates complete full-stack project:
   - `main.tsp` - TypeSpec models and operations
   - `tspconfig.yaml` - Dual emitter configuration (OpenAPI + MCP)
   - `package.json` - All dependencies including @wong2/mcp-cli
   - `src/server.ts` - Express.js REST API server with working endpoints
   - `src/mcp-server.ts` - MCP stdio server for AI agents
   - `website/` - AEM Franklin website with product catalog blocks
   - `README.md` - Complete usage instructions
5. **Compilation & Setup**: Automatically:
   - Runs `npm install --legacy-peer-deps`
   - Compiles TypeSpec → OpenAPI + MCP specs
   - Compiles TypeScript → JavaScript servers
   - Initializes git repository in project root and website folder
6. **Next Steps Dialog**: Interactive dialog with buttons:
   - **"Start API Server"** - Launches REST API on http://localhost:3000
   - **"Start MCP Server"** - Launches MCP server with CLI testing interface
   - **"Start AEM Website"** - Opens terminal to run `aem up` in website folder
7. **Output**: Complete working project in your chosen directory:
   ```
   my-project/
   ├── main.tsp                    # TypeSpec specification
   ├── tsp-output/
   │   ├── openapi/openapi.yaml   # OpenAPI 3.0 spec
   │   └── typespec-mcp-server-js/# MCP server implementation
   ├── src/
   │   ├── server.ts              # REST API server
   │   └── mcp-server.ts          # MCP server
   ├── dist/                       # Compiled JavaScript
   ├── website/                    # AEM Franklin site
   │   ├── blocks/product-catalog/# Product display blocks
   │   ├── scripts/aem.js         # AEM core functionality
   │   └── fstab.yaml            # Cloud storage config
   └── README.md                   # Usage guide
   ```

### Command-Based Import

Run **`TypeSpec: Import Figma Design`** for a quick command palette workflow.

### During Analysis

AI analysis typically takes **1-10 minutes** depending on model and complexity:
- **Progress updates** every 10 seconds show elapsed time
- **Cancel anytime** by clicking the X button on the progress notification
- **Automatic timeout** after 10 minutes if analysis hasn't completed
- **Retry option** if the first analysis doesn't match your intent

## Project Structure

```
typespec-figma-ai-generator/
├── src/
│   ├── extension.ts                      # Main extension entry point
│   ├── commands/
│   │   ├── importFigma.ts                # AI-powered Figma import
│   │   ├── generateDualSpec.ts           # Compile TypeSpec with dual emitters
│   │   ├── previewOpenAPI.ts             # Swagger UI preview
│   │   └── previewMCP.ts                 # MCP JSON preview
│   ├── utils/
│   │   ├── figmaImageRenderer.ts         # Render Figma designs to PNG
│   │   ├── aiVisionAnalyzer.ts           # AI vision analysis (GPT-4o/Ollama)
│   │   ├── intelligentTypeSpecGenerator.ts # Generate TypeSpec from AI analysis
│   │   ├── projectScaffolder.ts          # Create complete TypeSpec project
│   │   ├── runTypeSpec.ts                # TypeSpec compiler wrapper
│   │   └── fileUtils.ts                  # File system helpers
│   └── webviews/
│       ├── figmaImport.html              # Interactive import UI with AI config
│       ├── openapi.html                  # Swagger UI template
│       └── mcp.html                      # MCP JSON viewer
├── package.json
├── tsconfig.json
└── README.md
```

## How It Works

Unlike traditional parsers that rely on component names, this extension uses **AI vision** to truly understand your design:

1. **Screenshot**: Fetches high-resolution PNG from Figma Rendering API
2. **AI Vision**: Sends image to GPT-4o Vision (or Ollama) with detailed prompt
3. **Intent Recognition**: AI identifies page type and infers logical API operations
   - **Catalog pages** → GET list with filtering, pagination, search
   - **Detail pages** → GET by ID
   - **Forms** → POST create, PUT update
   - **Carts** → GET cart, POST add item, DELETE remove, PUT update quantity
   - **Dashboards** → GET analytics/metrics
4. **TypeSpec Generation**: Creates idiomatic TypeSpec with proper types
5. **Dual Emission**: Compiles to both OpenAPI and MCP specs

## AI Model Options

### OpenAI (Cloud)
- **Model**: GPT-4o Vision
- **Pros**: Best accuracy, fast
- **Cons**: Requires API key, costs ~$0.01-0.05 per analysis
- **Setup**: Get API key from [OpenAI Platform](https://platform.openai.com/api-keys)

### Ollama (Local)
- **Model**: llama3.2-vision (or compatible)
- **Pros**: Free, private, no API costs
- **Cons**: Slower (can take 5-10 min), requires local GPU
- **Setup**:
  ```bash
  # Install Ollama
  brew install ollama  # macOS
  
  # Pull vision model
  ollama pull llama3.2-vision
  
  # Start Ollama server
  ollama serve
  ```
- **Note**: Extension checks if Ollama is running before analysis and shows helpful error if not available

### Custom Endpoint
- Use any OpenAI-compatible vision API
- Configure base URL, API key, and model name

## Example

**Input**: Figma design of an e-commerce product listing page

**AI Analysis**:
- Page type: `catalog`
- Entities: `Product` (id, name, price, imageUrl, category, inStock)
- Operations: 
  - `GET /products` (query params: search, category, minPrice, maxPrice, page, limit)
  - `GET /products/{id}`

**Generated TypeSpec**:
```typespec
import "@typespec/http";
import "@typespec/openapi3";
import "typespec-mcp-server-js";

using TypeSpec.Http;
using MCP;

@service({
  title: "Ecommerce API",
})
namespace EcommerceAPI;

model Product {
  id: string;
  name: string;
  price: float64;
  imageUrl: url;
  category: string;
  inStock: boolean;
}

@route("/products")
namespace ProductOperations {
  @get op list(
    @query search?: string,
    @query category?: string,
    @query minPrice?: float64,
    @query maxPrice?: float64,
    @query page?: int32,
    @query limit?: int32
  ): Product[];
  
  @get op get(@path id: string): Product;
}
```

## Configuration

Tokens are stored securely in VS Code Secret Storage:
- `figma-token`: Your Figma Personal Access Token
- `openai-key`: Your OpenAI API key (if using OpenAI)

Generated specs default to `generated/` folder (configurable in `tspconfig.yaml`).

## Building for Production

```bash
npm run compile
npm run package  # Creates .vsix file
```

## Documentation

- **[SETUP_GUIDE.md](./SETUP_GUIDE.md)** - Complete guide for using generated projects:
  - Local Ollama setup for AI vision
  - Testing REST API endpoints with curl
  - Testing MCP servers with MCP CLI
  - Running AEM Franklin websites locally
  - Complete end-to-end workflow examples

- **[SHAREPOINT_SETUP.md](./SHAREPOINT_SETUP.md)** - Cloud storage integration:
  - OneDrive setup for AEM websites
  - SharePoint integration
  - Google Drive/Sheets alternative
  - Comparison and recommendations

- **[AI_TRAINING_GUIDE.md](./AI_TRAINING_GUIDE.md)** - Improving AI accuracy:
  - Fine-tuning prompts with domain examples
  - Collecting training datasets
  - Few-shot learning techniques
  - Fine-tuning custom models

- **[ARCHITECTURE.md](./ARCHITECTURE.md)** - Technical architecture and data flows

## Contributing

Based on the dual-emitter demo:  
https://github.com/anfibiacreativa/typespec-mcp-openapi-dual-output-demo

## License

MIT

## Known Limitations

- AI analysis typically takes 1-10 minutes (10-minute timeout)
  - OpenAI (GPT-4o): ~10-30 seconds
  - Ollama (local): ~3-10 minutes depending on hardware
- Complex multi-page designs work best when imported one page at a time
- Ollama models may be less accurate than GPT-4o but are improving rapidly

## Future Enhancements

- [x] AI vision analysis
- [x] Full-stack project generation (TypeSpec + REST + MCP + AEM)
- [x] Interactive next steps with server launch buttons
- [x] Cloud storage integration (SharePoint/OneDrive/Google Drive)
- [x] MCP CLI testing integration
- [ ] Multi-page analysis (analyze entire Figma file)
- [ ] User feedback loop for improved accuracy
- [ ] Fine-tuned custom models for specific domains
- [ ] Client SDK generation (TypeScript, Python, etc.)
- [ ] React component generation from TypeSpec + Figma
- [ ] Live preview of AEM website during generation
