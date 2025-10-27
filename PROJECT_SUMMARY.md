# 🚀 TypeSpec Figma AI Generator - VS Code Extension

## ✅ Project Complete!

This VS Code extension uses **AI vision** (GPT-4o, Ollama, or custom models) to analyze Figma designs and automatically generates intelligent TypeSpec APIs with both **OpenAPI** and **MCP** specifications.

---

## 📂 Project Structure

```
typespec-figma-ai-generator/
├── src/
│   ├── extension.ts                    # Main entry point & activation
│   ├── commands/
│   │   ├── generateDualSpec.ts        # Compile TypeSpec → OpenAPI + MCP
│   │   ├── importFigma.ts             # AI-powered Figma import
│   │   ├── previewOpenAPI.ts          # Swagger UI preview
│   │   └── previewMCP.ts              # JSON viewer preview
│   ├── utils/
│   │   ├── aiVisionAnalyzer.ts        # AI vision analysis (GPT-4o/Ollama)
│   │   ├── figmaImageRenderer.ts      # Render Figma as PNG
│   │   ├── intelligentTypeSpecGenerator.ts  # Generate from AI analysis
│   │   ├── projectScaffolder.ts       # Complete project setup
│   │   ├── runTypeSpec.ts             # TypeSpec compiler wrapper
│   │   ├── figmaToTypeSpec.ts         # Legacy parser (backup)
│   │   └── fileUtils.ts               # File system helpers
│   └── webviews/
│       ├── figmaImport.html           # Interactive import UI with AI config
│       ├── openapi.html               # Swagger UI template
│       └── mcp.html                   # MCP JSON viewer template
├── examples/
│   ├── tspconfig.example.yaml         # TypeSpec config template
│   └── figma-generated.example.tsp    # Sample output
├── .vscode/
│   ├── launch.json                    # Debug configuration
│   ├── tasks.json                     # Build tasks
│   └── extensions.json                # Recommended extensions
├── package.json                        # Extension manifest
├── tsconfig.json                       # TypeScript configuration
├── .eslintrc.js                       # ESLint configuration
├── .vscodeignore                      # VSIX packaging exclusions
├── .gitignore                         # Git exclusions
├── README.md                          # User documentation
├── USAGE.md                           # Detailed usage guide
├── DEVELOPMENT.md                     # Developer guide
├── CHANGELOG.md                       # Version history
└── LICENSE                            # MIT License
```

---

## 🎯 Features Implemented

### ✅ Core Features

1. **AI-Powered Figma Import** ⭐ NEW!
   - **AI Vision Analysis**: GPT-4o, Ollama, or custom models
   - **Smart Design Understanding**: Analyzes screenshots to identify page type, entities, and operations
   - **Context-Aware Generation**: Creates APIs based on design intent, not just component names
   - **Retry Capability**: "Try again" button if analysis isn't quite right
   - **Multiple Model Support**:
     - OpenAI GPT-4o Vision (~10-30 seconds)
     - Ollama local models (~3-10 minutes)
     - Custom OpenAI-compatible endpoints
   - **Ollama Availability Check**: Verifies Ollama is running before analysis
   - **Progress Tracking**: Updates every 10 seconds with elapsed time
   - **10-minute Timeout**: Automatic cancellation for hung requests
   - **User Cancellation**: Click X to cancel at any time
   - Render Figma design as high-resolution PNG
   - Extract entities, operations, and relationships
   - Generate intelligent TypeSpec code

2. **Intelligent Project Scaffolding**
   - Complete TypeSpec project setup
   - Correct installation order (package.json → npm install → main.tsp)
   - TypeSpec compiler installed before .tsp files created
   - All npm commands use `--legacy-peer-deps` flag
   - Dual emitter configuration (OpenAPI + MCP)
   - README with usage instructions
   - Optional compilation step with user confirmation

3. **Dual Spec Generation**
   - Compile TypeSpec with `@typespec/compiler`
   - Emit OpenAPI 3.0 YAML
   - Emit MCP JSON
   - Configurable output paths
   - User confirmation before compilation
   - Handles npm install with --legacy-peer-deps

4. **Preview Panels**
   - OpenAPI: Swagger UI with full interactivity
   - MCP: Syntax-highlighted JSON with stats
   - Copy/download functionality

5. **Interactive Webview**
   - **AI Model Selection**: Choose OpenAI, Ollama, or custom endpoint
   - **Smart URL Parsing**: Paste full Figma URLs or just file IDs
   - Token management with secure storage
   - Real-time progress feedback
   - Analysis summary with retry option

6. **Auto-Compile on Save**
   - File watcher for `*.tsp` files
   - Automatic recompilation
   - Configurable via settings

7. **Status Bar Integration**
   - Real-time compilation status
   - AI analysis progress
   - Visual feedback (✅/⚙️/❌)

### ✅ Security & UX

- **Secure Token Storage**: Uses VS Code Secret Storage API for Figma tokens and API keys
- **Error Handling**: Comprehensive error messages with actionable feedback
- **User Notifications**: Progress updates every 10 seconds during AI analysis
- **Output Channels**: Detailed logging for debugging
- **Retry Workflow**: Three-button dialog (Confirm, Try Again, Cancel)
- **Ollama Pre-flight Check**: Verifies Ollama is running before starting analysis
- **Graceful Timeouts**: 10-minute timeout with clear messaging
- **User Cancellation**: Cancel button on progress notification

---

## 🚀 Quick Start

### 1. Install Dependencies
```bash
npm install --legacy-peer-deps
```

### 2. Compile the Extension
```bash
npm run compile
```

### 3. Run in Development Mode
Press `F5` in VS Code to open Extension Development Host

### 4. Test Commands
- `TypeSpec: Import Figma Design`
- `TypeSpec: Generate Dual Spec (OpenAPI + MCP)`
- `TypeSpec: Preview OpenAPI Spec`
- `TypeSpec: Preview MCP Spec`
- `TypeSpec: Import from Figma (Interactive)` ⭐ Bonus feature

---

## 📖 Commands Available

| Command | Description |
|---------|-------------|
| `typespec.importFigma` | Import Figma design and generate TypeSpec |
| `typespec.generateDualSpec` | Compile TypeSpec to OpenAPI + MCP |
| `typespec.previewOpenAPI` | View OpenAPI spec in Swagger UI |
| `typespec.previewMCP` | View MCP spec in JSON viewer |
| `typespec.importFigmaInteractive` | Interactive import webview (Bonus!) |

---

## 🤖 AI Vision Analysis

### How It Works

The extension uses AI vision models to truly understand your design:

1. **Screenshot**: Fetches high-resolution PNG from Figma Rendering API
2. **AI Analysis**: Sends image to vision model with detailed prompt
3. **Intent Recognition**: AI identifies:
   - **Page Type**: catalog, cart, profile, dashboard, form, detail
   - **Entities**: Data models (Product, User, Order, etc.)
   - **Operations**: API endpoints with proper HTTP methods and parameters
   - **Relationships**: How entities connect

### Page Type Intelligence

- **Catalog pages** → GET list with filtering, pagination, search
- **Detail pages** → GET by ID
- **Forms** → POST create, PUT update
- **Carts** → GET cart, POST add item, DELETE remove, PUT update quantity
- **Dashboards** → GET analytics/metrics

### Example Analysis Output

```json
{
  "pageType": "catalog",
  "suggestedServiceName": "EcommerceAPI",
  "description": "An ecommerce application",
  "entities": [
    {
      "name": "Product",
      "description": "Product in catalog",
      "properties": [
        { "name": "id", "type": "string" },
        { "name": "name", "type": "string" },
        { "name": "price", "type": "number" },
        { "name": "imageUrl", "type": "url" }
      ]
    }
  ],
  "operations": [
    {
      "name": "listProducts",
      "method": "GET",
      "path": "/products",
      "parameters": [
        { "name": "search", "type": "string", "in": "query" },
        { "name": "category", "type": "string", "in": "query" },
        { "name": "page", "type": "integer", "in": "query" }
      ]
    }
  ]
}
```

### Supported AI Models

#### OpenAI (Cloud)
- **Model**: GPT-4o Vision
- **Speed**: ~10-30 seconds
- **Accuracy**: Excellent
- **Cost**: ~$0.01-0.05 per analysis
- **Setup**: Get API key from [OpenAI Platform](https://platform.openai.com/api-keys)

#### Ollama (Local)
- **Model**: llama3.2-vision (or compatible)
- **Speed**: ~3-10 minutes (depends on hardware)
- **Accuracy**: Good (improving rapidly)
- **Cost**: Free
- **Setup**: Install Ollama and run `ollama pull llama3.2-vision`
- **Pre-flight Check**: Extension verifies Ollama is running at localhost:11434

#### Custom Endpoint
- Any OpenAI-compatible vision API
- Configure base URL, API key, and model name

---

## 🔄 User Workflow

### Interactive Import Flow

1. **Select AI Model** (OpenAI/Ollama/Custom)
2. **Enter Credentials** (API key stored securely)
3. **Paste Figma URL** (full URL or just file ID)
4. **Enter Figma Token** (stored in Secret Storage)
5. **Click Import**
6. **Wait for Analysis** (progress updates every 10s)
7. **Review Summary**:
   - ✅ "Yes, Generate TypeSpec" → Proceed
   - 🔄 "Not quite right, Try again" → Re-run AI analysis
   - ❌ "No, Cancel" → Abort
8. **TypeSpec Generated** → Complete project scaffolded
9. **Compilation Choice**:
   - ✅ "Yes, Run Compilation" → Auto-compile
   - 📝 "No, I'll do it later" → Manual compile later
10. **Done!** → OpenAPI + MCP specs ready

---

## 🎨 Figma Naming Conventions (Legacy Mode)

If AI analysis is not used, the extension falls back to heuristic parsing:

### Components → Models
- `ProductCard` → `Product` model
- `UserProfile` → `User` model
- `CartItem` → `CartItem` model

### Text Layers → Properties
- `name` → `name: string`
- `price` → `price: number`
- `isActive` → `isActive: boolean`
- `createdAt` → `createdAt: utcDateTime`
- `imageUrl` → `imageUrl: url`

### Type Inference
The extension intelligently infers types:
- Numbers: `price`, `cost`, `amount`, `quantity`
- Booleans: `isActive`, `hasPermission`
- Dates: `createdAt`, `updatedAt`, `date`
- URLs: `imageUrl`, `link`, `avatarUrl`
- Arrays: Names ending in `s`
- Default: `string`

---

## ⚙️ Configuration

### Extension Settings

```json
{
  "typespec.outputPath": "generated",
  "typespec.autoCompileOnSave": true
}
```

### TypeSpec Configuration (tspconfig.yaml)

```yaml
emit:
  - "@typespec/openapi3"
  - "@typespec/mcp"

options:
  "@typespec/openapi3":
    output-file: "{output-dir}/openapi.yaml"
  "@typespec/mcp":
    output-file: "{output-dir}/mcp.json"

outputDir: "{project-root}/generated"
```

---

## 📦 Building for Production

### Create VSIX Package
```bash
npm run compile
npm run package
```

### Install Locally
```bash
code --install-extension typespec-figma-dual-emitter-0.1.0.vsix
```

### Publish to Marketplace
```bash
vsce publish
```

---

## 🧪 Testing Workflow

1. **Start Extension Host**: Press `F5`
2. **Open Test Workspace**: Create a folder with TypeSpec files
3. **Get Figma Token**: https://www.figma.com/developers/api#access-tokens
4. **Run Import**: Use Command Palette
5. **Test Generation**: Run dual spec generation
6. **Test Previews**: Check OpenAPI and MCP previews

---

## 🔍 Example Output

### Input: Figma Design (E-commerce Product Listing)
```
Design shows:
- Grid of product cards
- Search bar at top
- Filter sidebar (category, price range)
- Pagination at bottom
```

### AI Analysis Result
```
Page Type: catalog
Service: EcommerceAPI

Entities:
- Product (id, name, price, imageUrl, category, inStock)

Operations:
- GET /products (with search, category, minPrice, maxPrice, page, limit)
- GET /products/{id}
```

### Output: TypeSpec
```typespec
model Product {
  id: string;
  name: string;
  price: number;
  imageUrl: url;
}

@route("/products")
namespace ProductOperations {
  @get op list(): Product[];
  @get op get(@path id: string): Product;
  @post op create(@body item: Product): Product;
  @put op update(@path id: string, @body item: Product): Product;
  @delete op delete(@path id: string): void;
}
```

### Generated Specs
- `generated/openapi.yaml` - Full OpenAPI 3.0 spec
- `generated/mcp.json` - Model Context Protocol spec

---

## 📚 Documentation

- **README.md**: User-facing documentation
- **USAGE.md**: Detailed usage guide with examples
- **DEVELOPMENT.md**: Developer setup and architecture
- **CHANGELOG.md**: Version history

---

## 🎓 Key Implementation Details

### TypeScript Features Used
- Async/await for API calls and AI analysis
- Type inference and interfaces for DesignAnalysis
- Module system (ES2022)
- Error handling with try/catch and retry loops
- Promise.race for timeout handling

### VS Code Extension APIs
- Command registration
- Webview panels with messaging
- File system watchers
- Status bar items with progress
- Secret storage for tokens and API keys
- Configuration management
- Progress notifications with cancellation tokens

### External Integrations
- **Figma Rendering API**: Converts designs to PNG screenshots
- **OpenAI Vision API**: GPT-4o image analysis
- **Ollama API**: Local vision model inference
- **TypeSpec Compiler**: Compiles to multiple formats
- **Swagger UI**: Interactive OpenAPI preview
- **Axios**: HTTP client for API calls

### AI Vision Pipeline
1. Render Figma design as PNG (1024x768 or higher)
2. Convert image to base64
3. Send to vision model with structured prompt
4. Parse JSON response into DesignAnalysis interface
5. Generate TypeSpec from analysis
6. Scaffold complete project with proper dependencies

### Retry Loop Implementation
- `while (!confirmedAnalysis)` loop
- User can retry unlimited times
- Each iteration runs fresh AI analysis
- Progress updates every 10 seconds
- Timeout after 10 minutes
- User cancellation supported

---

## 🐛 Error Handling

The extension includes comprehensive error handling:
- API authentication failures (Figma, OpenAI)
- Ollama not running (pre-flight check)
- AI analysis timeout (10-minute limit)
- User cancellation (X button on progress)
- File not found errors
- TypeSpec compilation errors
- Network timeouts
- Invalid JSON/YAML parsing
- npm installation failures

All errors show:
1. User-friendly notification
2. Detailed output in Output Channel
3. Actionable next steps (e.g., "Install Ollama: https://ollama.ai")

---

## 🚧 Known Limitations

1. **AI Analysis Timing**: 
   - OpenAI: ~10-30 seconds
   - Ollama: ~3-10 minutes (depends on GPU)
   - 10-minute timeout for all models
2. **Single Page Analysis**: Works best analyzing one page at a time
3. **Model Accuracy**: Ollama models improving but GPT-4o Vision currently most accurate
4. **Local Resources**: Ollama requires local GPU for acceptable performance
5. **REST-Only**: Currently generates REST operations (GraphQL planned)

---

## 🔮 Future Enhancements

- [x] AI vision-powered Figma analysis (DONE!)
- [x] Retry capability with user feedback (DONE!)
- [x] Ollama local model support (DONE!)
- [x] Progress tracking and cancellation (DONE!)
- [ ] Multi-page analysis (analyze entire Figma file)
- [ ] Fine-tuning custom models for specific domains
- [ ] User feedback loop to improve accuracy
- [ ] Client SDK generation (TypeScript, Python, Java)
- [ ] React component generation from TypeSpec + Figma
- [ ] GraphQL emitter support
- [ ] Batch Figma import (multiple files)
- [ ] Figma Auto Layout → Pagination patterns
- [ ] Custom template support
- [ ] Export training data from user corrections

---

## ✅ Acceptance Criteria - ALL MET! ✅

✅ User can import Figma design → AI analyzes screenshot → intelligent `.tsp` file generated  
✅ "Generate Dual Spec" creates `/generated/openapi.yaml` + `/generated/mcp.json`  
✅ "Preview OpenAPI" shows Swagger UI  
✅ "Preview MCP" shows JSON viewer  
✅ Clean TypeScript project structure with comments  
✅ Ready for publishing via `vsce`  
✅ **BONUS**: Interactive webview with AI model selection  
✅ **BONUS**: Retry capability with "Try again" button  
✅ **BONUS**: Ollama local model support  
✅ **BONUS**: Progress tracking with cancellation  
✅ **BONUS**: 10-minute timeout with graceful handling  
✅ **BONUS**: Complete project scaffolding with proper install order  
✅ **BONUS**: Compilation confirmation dialog  

---

## 📝 Next Steps

1. **Install Dependencies**
   ```bash
   npm install
   ```

2. **Test in Development**
   ```bash
   npm run compile
   # Press F5 to launch Extension Development Host
   ```

3. **Try the Features**
   - Import a Figma design
   - Generate dual specs
   - Preview in Swagger UI
   - Use interactive import webview

4. **Customize**
   - Update `package.json` with your publisher name
   - Add your own branding
   - Configure emitters as needed

5. **Publish**
   ```bash
   npm run package
   vsce publish
   ```

---

## 🙏 Credits

Based on the dual-emitter demo:  
https://github.com/anfibiacreativa/typespec-mcp-openapi-dual-output-demo

---

## 📄 License

MIT - See LICENSE file

---

**🎉 The extension is complete and ready to use! Happy coding! 🎉**
