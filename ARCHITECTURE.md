# Architecture Diagram

## System Overview

```
┌─────────────────────────────────────────────────────────────────┐
│                         VS Code Extension                        │
│                   TypeSpec Figma Dual Emitter                    │
└─────────────────────────────────────────────────────────────────┘
                                │
                    ┌───────────┴───────────┐
                    │                       │
            ┌───────▼────────┐     ┌───────▼────────┐
            │  Figma Import  │     │  TypeSpec Gen  │
            │    Commands    │     │    Commands    │
            └───────┬────────┘     └───────┬────────┘
                    │                       │
                    │                       │
    ┌───────────────┴───────────┐          │
    │                           │          │
┌───▼────┐              ┌───────▼──────────┐   │
│ Figma  │              │  AI Vision       │   │
│  API   │              │  Analyzer        │   │
└───┬────┘              │ (GPT-4o/Ollama)  │   │
    │                   └───────┬──────────┘   │
    │                           │              │
    │   PNG Image               │  Analysis    │
    │                           │              │
    │                   ┌───────▼──────────┐   │
    │                   │  TypeSpec        │   │
    │                   │  Generator       │   │
    └──────────────┬────┴───────┬──────────┘   │
                   │            │              │
                   │            │  .tsp        │
              ┌────▼────────────▼──────────────▼────┐
    │                           │          │
    │                           │          │
    │   Design JSON             │  .tsp    │
    └──────────────┬────────────┘   File   │
                   │                 │     │
                   │                 │     │
              ┌────▼─────────────────▼─────▼────┐
              │      TypeSpec Compiler          │
              │    (@typespec/compiler)         │
              └────┬─────────────────┬──────────┘
                   │                 │
          ┌────────▼────────┐  ┌─────▼────────┐
          │  OpenAPI Emitter│  │ MCP Emitter  │
          └────────┬────────┘  └─────┬────────┘
                   │                 │
          ┌────────▼────────┐  ┌─────▼────────┐
          │  openapi.yaml   │  │   mcp.json   │
          └────────┬────────┘  └─────┬────────┘
                   │                 │
          ┌────────▼────────┐  ┌─────▼────────┐
          │  Swagger UI     │  │ JSON Viewer  │
          │   Preview       │  │   Preview    │
          └─────────────────┘  └──────────────┘
```

## Data Flow

### 1. Figma Import Flow

```
User Action
    │
    ├─→ Select AI Model Provider
    │       │
    │       ├─→ OpenAI (GPT-4o Vision)
    │       ├─→ Ollama (local models)
    │       └─→ Custom endpoint
    │
    ├─→ Enter Figma Token
    │       │
    │       ├─→ Store in Secret Storage
    │       └─→ Use for API Auth
    │
    ├─→ Enter Figma URL/File ID
    │       │
    │       └─→ Construct API URL
    │
    └─→ Click Import
            │
            ├─→ Check Ollama Availability (if selected)
            │       │
            │       ├─→ Fetch http://localhost:11434/api/tags
            │       └─→ Show error if not running
            │
            ├─→ Render Figma Design as PNG
            │       │
            │       └─→ GET /v1/images/{fileId}
            │
            ├─→ Download Image as Base64
            │
            ├─→ Analyze with AI Vision (with retry loop)
            │       │
            │       ├─→ Send image to AI model
            │       ├─→ Progress updates every 10s
            │       ├─→ Timeout after 10 minutes
            │       └─→ Parse structured response
            │
            ├─→ Show Analysis Summary
            │       │
            │       ├─→ Display detected capabilities
            │       ├─→ Show entities & operations
            │       └─→ Three-button dialog:
            │           ├─→ "Yes, Generate TypeSpec"
            │           ├─→ "Not quite right, Try again" (loops back)
            │           └─→ "No, Cancel"
            │
            ├─→ Generate TypeSpec from Analysis
            │       │
            │       ├─→ Create Models from entities
            │       ├─→ Generate Operations from endpoints
            │       └─→ Add Imports & Namespace
            │
            ├─→ Scaffold Complete Project
            │       │
            │       ├─→ Create package.json (with @wong2/mcp-cli)
            │       ├─→ Create main.tsp
            │       ├─→ Create tspconfig.yaml (dual emitters)
            │       ├─→ Create src/server.ts (Express REST API)
            │       ├─→ Create src/mcp-server.ts (MCP stdio server)
            │       ├─→ Create website/ (AEM Franklin)
            │       │       ├─→ blocks/product-catalog/
            │       │       ├─→ scripts/aem.js
            │       │       ├─→ styles/styles.css
            │       │       └─→ fstab.yaml
            │       ├─→ Create README.md
            │       └─→ Initialize git repositories
            │
            ├─→ Auto-Install & Compile
            │       │
            │       ├─→ npm install --legacy-peer-deps
            │       ├─→ npm run build (TypeSpec compilation)
            │       └─→ npm run build:ts (TypeScript compilation)
            │
            └─→ Next Steps Dialog (Interactive)
                    │
                    ├─→ "Start API Server"
                    │       └─→ Terminal: npm start
                    ├─→ "Start MCP Server"
                    │       └─→ Terminal: npm run mcp
                    └─→ "Start AEM Website"
                            └─→ Terminal: cd website && aem up
```

### 2. TypeSpec Compilation Flow

```
User Action
    │
    └─→ Generate Dual Spec
            │
            ├─→ Find TypeSpec Entry Point
            │       │
            │       ├─→ Look for main.tsp
            │       ├─→ Look for index.tsp
            │       └─→ Scan src/ directory
            │
            ├─→ Load tspconfig.yaml
            │       │
            │       ├─→ Read emitter config
            │       ├─→ Read output path
            │       └─→ Read options
            │
            ├─→ Run TypeSpec Compiler
            │       │
            │       ├─→ Parse .tsp files
            │       ├─→ Build syntax tree
            │       ├─→ Type checking
            │       └─→ Emit artifacts
            │
            └─→ Generate Output Files
                    │
                    ├─→ generated/openapi.yaml
                    └─→ generated/mcp.json
```

### 3. Preview Flow

```
User Action
    │
    ├─→ Preview OpenAPI
    │       │
    │       ├─→ Read openapi.yaml
    │       ├─→ Create Webview Panel
    │       ├─→ Inject YAML into HTML
    │       ├─→ Load Swagger UI
    │       └─→ Render Interactive Docs
    │
    └─→ Preview MCP
            │
            ├─→ Read mcp.json
            ├─→ Parse & Validate JSON
            ├─→ Create Webview Panel
            ├─→ Generate Statistics
            ├─→ Syntax Highlight
            └─→ Render with Actions
```

## Component Architecture

### Extension Entry (extension.ts)

```
┌──────────────────────────────────────┐
│         Extension Activation         │
├──────────────────────────────────────┤
│ • Register Commands                  │
│ • Create Status Bar                  │
│ • Setup File Watcher                 │
│ • Initialize Webview Handlers        │
└──────────────────────────────────────┘
                │
    ┌───────────┴───────────┐
    │                       │
┌───▼────────────┐  ┌───────▼──────────────────────┐
│   Commands     │  │     Utils                    │
├────────────────┤  ├──────────────────────────────┤
│ generateDual   │  │ aiVisionAnalyzer             │
│ importFigma    │  │ figmaImageRenderer           │
│ previewOpenAPI │  │ intelligentTypeSpecGenerator │
│ previewMCP     │  │ projectScaffolder            │
└────────────────┘  │ runTypeSpec                  │
                    │ fileUtils                    │
                    └──────────────────────────────┘
```

### AI Vision Analyzer (aiVisionAnalyzer.ts)

```
┌─────────────────────────────────────────┐
│       AI Vision Analysis Engine         │
├─────────────────────────────────────────┤
│                                         │
│  analyzeDesignWithAI()                  │
│    │                                    │
│    ├─→ Build vision prompt             │
│    ├─→ Send to AI model                │
│    ├─→ Parse JSON response             │
│    └─→ Return DesignAnalysis           │
│                                         │
│  Supported Models:                      │
│    ├─→ OpenAI GPT-4o Vision            │
│    ├─→ Ollama (llama3.2-vision)        │
│    └─→ Custom OpenAI-compatible         │
│                                         │
│  Analysis Output:                       │
│    ├─→ pageType (catalog/cart/etc)     │
│    ├─→ suggestedServiceName            │
│    ├─→ entities[] (models)             │
│    └─→ operations[] (endpoints)        │
│                                         │
└─────────────────────────────────────────┘
```

### Intelligent TypeSpec Generator (intelligentTypeSpecGenerator.ts)

```
┌─────────────────────────────────────────┐
│    TypeSpec Code Generation Engine      │
├─────────────────────────────────────────┤
│                                         │
│  generateTypeSpecFromAnalysis()         │
│    │                                    │
│    ├─→ Add imports                     │
│    ├─→ Create namespace                │
│    ├─→ Generate models from entities   │
│    └─→ Generate operations             │
│                                         │
│  generateModelCode()                    │
│    │                                    │
│    ├─→ Model name & description        │
│    ├─→ Generate properties             │
│    └─→ Map types to TypeSpec           │
│                                         │
│  generateOperationsCode()               │
│    │                                    │
│    ├─→ Group by route namespace        │
│    ├─→ Generate operation signatures   │
│    ├─→ Add parameters (@query/@path)   │
│    └─→ Set return types               │
│                                         │
└─────────────────────────────────────────┘
```

### Project Scaffolder (projectScaffolder.ts)

```
┌─────────────────────────────────────────┐
│     Complete Full-Stack Generator       │
├─────────────────────────────────────────┤
│                                         │
│  scaffoldTypeSpecProject()              │
│    │                                    │
│    ├─→ Create package.json             │
│    │       ├─→ TypeSpec compiler deps  │
│    │       ├─→ Express + body-parser   │
│    │       ├─→ MCP SDK                 │
│    │       ├─→ @wong2/mcp-cli          │
│    │       └─→ npm scripts (build, mcp)│
│    │                                    │
│    ├─→ Create main.tsp                 │
│    │       ├─→ Models from AI analysis │
│    │       ├─→ Operations with params  │
│    │       ├─→ Validate entity refs    │
│    │       └─→ Deduplicate operations  │
│    │                                    │
│    ├─→ Create tspconfig.yaml           │
│    │       ├─→ OpenAPI emitter         │
│    │       └─→ MCP emitter             │
│    │                                    │
│    ├─→ Create src/server.ts            │
│    │       ├─→ Express app setup       │
│    │       ├─→ REST routes from ops    │
│    │       ├─→ Body/query/path params  │
│    │       └─→ Tool handler stubs      │
│    │                                    │
│    ├─→ Create src/mcp-server.ts        │
│    │       ├─→ Stdio transport         │
│    │       ├─→ Tool implementations    │
│    │       └─→ Example data generation │
│    │                                    │
│    ├─→ Create website/ (AEM)           │
│    │       ├─→ index.html              │
│    │       ├─→ blocks/product-catalog/ │
│    │       ├─→ scripts/aem.js          │
│    │       ├─→ styles/styles.css       │
│    │       ├─→ fstab.yaml (cloud cfg)  │
│    │       └─→ git init + commit       │
│    │                                    │
│    ├─→ Create README.md                │
│    │       ├─→ Quick start guide       │
│    │       ├─→ Testing instructions    │
│    │       └─→ Troubleshooting         │
│    │                                    │
│    └─→ Initialize git repo             │
│            └─→ Initial commit          │
│                                         │
└─────────────────────────────────────────┘
```

### Figma Converter (figmaToTypeSpec.ts)

```
┌─────────────────────────────────────────┐
│         Figma Node Tree Parser          │
│              (Legacy/Backup)            │
├─────────────────────────────────────────┤
│                                         │
│  extractModelsFromFigma()               │
│    │                                    │
│    ├─→ Traverse tree recursively       │
│    ├─→ Find COMPONENT/FRAME nodes      │
│    ├─→ Parse each as model             │
│    └─→ Extract properties              │
│                                         │
│  parseNodeAsModel()                     │
│    │                                    │
│    ├─→ Sanitize model name             │
│    ├─→ Skip generic names              │
│    └─→ Extract properties              │
│                                         │
│  extractProperties()                    │
│    │                                    │
│    ├─→ Find TEXT nodes                 │
│    ├─→ Infer types from names          │
│    ├─→ Handle nested structures        │
│    └─→ Add common properties           │
│                                         │
│  inferTypeFromName()                    │
│    │                                    │
│    ├─→ Check number patterns           │
│    ├─→ Check boolean patterns          │
│    ├─→ Check date patterns             │
│    ├─→ Check URL patterns              │
│    └─→ Default to string               │
│                                         │
│  generateTypeSpecCode()                 │
│    │                                    │
│    ├─→ Add imports                     │
│    ├─→ Add namespace                   │
│    ├─→ Generate models                 │
│    └─→ Generate operations             │
│                                         │
└─────────────────────────────────────────┘
```

## Error Handling Flow

```
User Action
    │
    ├─→ Operation Starts
    │       │
    │       └─→ try {
    │               │
    │               ├─→ Happy Path
    │               │       │
    │               │       └─→ Success Notification
    │               │
    │               └─→ Error Occurs
    │                       │
    │                       └─→ catch (error) {
    │                               │
    │                               ├─→ Log to Console
    │                               ├─→ Show Error Notification
    │                               ├─→ Write to Output Channel
    │                               ├─→ Update Status Bar
    │                               └─→ Provide Next Steps
    │                           }
    │
    └─→ Common Errors
            │
            ├─→ Network Error
            │       └─→ Check connection, retry
            │
            ├─→ Auth Error
            │       └─→ Verify token, re-enter
            │
            ├─→ File Not Found
            │       └─→ Check paths, create dirs
            │
            ├─→ AI Analysis Timeout
            │       └─→ 10-min timeout, retry with "Try again" button
            │
            ├─→ Ollama Not Running
            │       └─→ Check localhost:11434, show install link
            │
            ├─→ AI Analysis Cancelled
            │       └─→ User clicked X on progress notification
            │
            └─→ Compilation Error
                    └─→ Check syntax, view logs
```

## File System Structure

### Extension Source
```
template-framework-creator/
├── src/
│   ├── extension.ts                    # Main entry point
│   ├── commands/
│   │   ├── importFigma.ts             # AI-powered import
│   │   ├── generateDualSpec.ts        # TypeSpec compilation
│   │   ├── previewOpenAPI.ts          # Swagger UI
│   │   └── previewMCP.ts              # MCP JSON viewer
│   ├── utils/
│   │   ├── aiVisionAnalyzer.ts        # GPT-4o/Ollama analysis
│   │   ├── figmaImageRenderer.ts      # Figma → PNG
│   │   ├── intelligentTypeSpecGenerator.ts # AI → TypeSpec
│   │   ├── projectScaffolder.ts       # Full-stack generation
│   │   ├── aemWebsiteGenerator.ts     # AEM Franklin sites
│   │   ├── runTypeSpec.ts             # TypeSpec compiler
│   │   └── fileUtils.ts               # File helpers
│   └── webviews/
│       ├── figmaImport.html           # Import UI
│       ├── openapi.html               # Swagger viewer
│       └── mcp.html                   # MCP viewer
├── package.json
├── tsconfig.json
├── README.md
├── ARCHITECTURE.md
├── SETUP_GUIDE.md
└── SHAREPOINT_SETUP.md
```

### Generated Project Structure
```
my-project/
├── main.tsp                        # TypeSpec specification
├── tspconfig.yaml                  # Compiler config
├── package.json                    # All dependencies
├── tsconfig.json                   # TypeScript config
├── README.md                       # Usage instructions
│
├── src/
│   ├── server.ts                  # Express REST API
│   └── mcp-server.ts              # MCP stdio server
│
├── dist/                          # Compiled JavaScript
│   └── src/
│       ├── server.js              # npm start runs this
│       └── mcp-server.js          # npm run mcp runs this
│
├── tsp-output/                    # TypeSpec compiler output
│   ├── openapi/
│   │   └── openapi.yaml          # OpenAPI 3.0 spec
│   └── typespec-mcp-server-js/
│       ├── index.ts              # MCP server impl
│       ├── tools.ts              # Tool definitions
│       └── schemas/              # Zod schemas
│
└── website/                       # AEM Franklin site
    ├── index.html                # Homepage
    ├── fstab.yaml               # Cloud storage config
    ├── blocks/
    │   └── product-catalog/
    │       ├── product-catalog.js
    │       └── product-catalog.css
    ├── scripts/
    │   ├── aem.js               # Core AEM functionality
    │   └── scripts.js           # Custom scripts
    └── styles/
        └── styles.css           # Global styles
```

## Extension State Management

```
┌───────────────────────────────────────┐
│       Extension Context               │
├───────────────────────────────────────┤
│                                       │
│  Secrets                              │
│  ├─→ figma-token (encrypted)         │
│  ├─→ openai-key (encrypted)          │
│  └─→ custom-api-key (encrypted)      │
│                                       │
│  Global State                         │
│  ├─→ Last used file ID               │
│  ├─→ Last AI model config            │
│  ├─→ Compilation history             │
│                                       │
│  Workspace State                      │
│  ├─→ Output path preference          │
│  ├─→ Auto-compile setting            │
│                                       │
│  Subscriptions                        │
│  ├─→ Command handlers                │
│  ├─→ File watchers                   │
│  ├─→ Status bar item                 │
│  └─→ Webview panels                  │
│                                       │
└───────────────────────────────────────┘
```

## Webview Communication

```
Extension Host                   Webview
      │                             │
      ├─→ Create Panel              │
      │                             │
      ├─→ Set HTML Content ────────→│
      │                             │
      │                    User Interacts
      │                             │
      │←──── postMessage ───────────┤
      │      { command, data }      │
      │                             │
      ├─→ Process Command           │
      │                             │
      ├─→ Perform Action            │
      │                             │
      ├─→ Send Response ───────────→│
      │      { result }             │
      │                             │
      └─→ Dispose Panel             │
```

This architecture provides:
- **Separation of Concerns**: Commands, utils, and webviews are isolated
- **Error Resilience**: Comprehensive error handling at each layer
- **User Feedback**: Status updates at every stage
- **Security**: Tokens stored in encrypted Secret Storage
- **Extensibility**: Easy to add new commands or emitters
