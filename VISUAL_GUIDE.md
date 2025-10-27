# 🎨 TypeSpec Figma Dual Emitter - Complete Visual Workflow

## 🚀 Overview

This extension bridges the gap between design and API specifications by converting Figma designs into TypeSpec models and generating both OpenAPI and MCP specifications.

---

## 📊 Complete Workflow Diagram

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                                                                             │
│                        🎨 FIGMA DESIGN PHASE                                │
│                                                                             │
│  Designer creates components in Figma:                                     │
│    ┌──────────────┐   ┌──────────────┐   ┌──────────────┐                │
│    │ ProductCard  │   │ UserProfile  │   │  CartItem    │                │
│    ├──────────────┤   ├──────────────┤   ├──────────────┤                │
│    │ • id         │   │ • id         │   │ • id         │                │
│    │ • name       │   │ • email      │   │ • productId  │                │
│    │ • price      │   │ • name       │   │ • quantity   │                │
│    │ • imageUrl   │   │ • avatarUrl  │   │ • addedAt    │                │
│    └──────────────┘   └──────────────┘   └──────────────┘                │
│                                                                             │
└─────────────────────────────────────────────────────────────────────────────┘
                                    │
                                    │ Get Figma File ID from URL
                                    │ figma.com/file/[FILE_ID]/My-Design
                                    │
                                    ▼
┌─────────────────────────────────────────────────────────────────────────────┐
│                                                                             │
│                     📥 IMPORT TO VS CODE EXTENSION                          │
│                                                                             │
│  User triggers import:                                                     │
│    1. Command: "TypeSpec: Import Figma Design"                            │
│    2. OR: "TypeSpec: Import from Figma (Interactive)"                     │
│                                                                             │
│  ┌─────────────────────────────────────────────────────────────┐          │
│  │              🔐 Authentication                                │          │
│  │  • Enter Personal Access Token                               │          │
│  │  • Token stored securely in VS Code Secret Storage           │          │
│  │  • Never exposed in plain text                               │          │
│  └─────────────────────────────────────────────────────────────┘          │
│                            │                                                │
│                            ▼                                                │
│  ┌─────────────────────────────────────────────────────────────┐          │
│  │              🌐 Fetch from Figma API                         │          │
│  │  GET https://api.figma.com/v1/files/{fileId}                │          │
│  │  Headers: { X-Figma-Token: [token] }                        │          │
│  └─────────────────────────────────────────────────────────────┘          │
│                            │                                                │
│                            ▼                                                │
│  ┌─────────────────────────────────────────────────────────────┐          │
│  │              📋 Parse Design JSON                            │          │
│  │  • Traverse component tree                                   │          │
│  │  • Find COMPONENT and FRAME nodes                           │          │
│  │  • Extract TEXT layers as properties                        │          │
│  │  • Infer data types from naming patterns                    │          │
│  └─────────────────────────────────────────────────────────────┘          │
│                                                                             │
└─────────────────────────────────────────────────────────────────────────────┘
                                    │
                                    ▼
┌─────────────────────────────────────────────────────────────────────────────┐
│                                                                             │
│                    🔧 TYPESPEC GENERATION PHASE                             │
│                                                                             │
│  Generated file: src/generated/figma-models.tsp                            │
│                                                                             │
│  ┌─────────────────────────────────────────────────────────────┐          │
│  │  import "@typespec/http";                                    │          │
│  │  import "@typespec/rest";                                    │          │
│  │                                                               │          │
│  │  using TypeSpec.Http;                                        │          │
│  │  using TypeSpec.Rest;                                        │          │
│  │                                                               │          │
│  │  model Product {                                             │          │
│  │    id: string;                                               │          │
│  │    name: string;                                             │          │
│  │    price: number;                                            │          │
│  │    imageUrl: url;                                            │          │
│  │  }                                                            │          │
│  │                                                               │          │
│  │  model User {                                                │          │
│  │    id: string;                                               │          │
│  │    email: string;                                            │          │
│  │    name: string;                                             │          │
│  │    avatarUrl?: url;                                          │          │
│  │  }                                                            │          │
│  │                                                               │          │
│  │  @route("/products")                                         │          │
│  │  namespace ProductOperations {                               │          │
│  │    @get op list(): Product[];                                │          │
│  │    @get op get(@path id: string): Product;                   │          │
│  │    @post op create(@body item: Product): Product;            │          │
│  │  }                                                            │          │
│  └─────────────────────────────────────────────────────────────┘          │
│                                                                             │
└─────────────────────────────────────────────────────────────────────────────┘
                                    │
                                    │ User reviews and edits if needed
                                    │
                                    ▼
┌─────────────────────────────────────────────────────────────────────────────┐
│                                                                             │
│                   ⚙️ COMPILATION PHASE (Dual Emitters)                     │
│                                                                             │
│  Command: "TypeSpec: Generate Dual Spec (OpenAPI + MCP)"                  │
│                                                                             │
│  ┌─────────────────────────────────────────────────────────────┐          │
│  │           TypeSpec Compiler (@typespec/compiler)             │          │
│  │                                                               │          │
│  │  1. Parse .tsp files                                         │          │
│  │  2. Build Abstract Syntax Tree (AST)                         │          │
│  │  3. Type checking & validation                               │          │
│  │  4. Run configured emitters:                                 │          │
│  │                                                               │          │
│  │     ┌──────────────────┐      ┌──────────────────┐          │          │
│  │     │ OpenAPI Emitter  │      │   MCP Emitter    │          │          │
│  │     │ @typespec/       │      │   @typespec/mcp  │          │          │
│  │     │ openapi3         │      │                  │          │          │
│  │     └────────┬─────────┘      └────────┬─────────┘          │          │
│  │              │                          │                     │          │
│  │              │                          │                     │          │
│  │              ▼                          ▼                     │          │
│  │     ┌──────────────────┐      ┌──────────────────┐          │          │
│  │     │  openapi.yaml    │      │    mcp.json      │          │          │
│  │     └──────────────────┘      └──────────────────┘          │          │
│  └─────────────────────────────────────────────────────────────┘          │
│                                                                             │
└─────────────────────────────────────────────────────────────────────────────┘
                                    │
                        ┌───────────┴───────────┐
                        │                       │
                        ▼                       ▼
┌──────────────────────────────┐  ┌──────────────────────────────┐
│                              │  │                              │
│    📄 OpenAPI Output         │  │     🔌 MCP Output            │
│                              │  │                              │
│  generated/openapi.yaml      │  │  generated/mcp.json          │
│                              │  │                              │
│  openapi: 3.0.0             │  │  {                           │
│  info:                       │  │    "version": "1.0",         │
│    title: Figma Design API   │  │    "tools": [...],           │
│  paths:                      │  │    "resources": [...],       │
│    /products:                │  │    "prompts": [...]          │
│      get:                    │  │  }                           │
│        summary: List products│  │                              │
│        responses:            │  │  Model Context Protocol      │
│          200:                │  │  specification for AI        │
│            schema:           │  │  integrations                │
│              type: array     │  │                              │
│    /users:                   │  │                              │
│      get:                    │  │                              │
│        ...                   │  │                              │
│                              │  │                              │
└──────────────────────────────┘  └──────────────────────────────┘
                │                                 │
                │                                 │
                ▼                                 ▼
┌──────────────────────────────┐  ┌──────────────────────────────┐
│                              │  │                              │
│   👁️ Preview OpenAPI         │  │   👁️ Preview MCP             │
│                              │  │                              │
│  Command: "Preview OpenAPI"  │  │  Command: "Preview MCP"      │
│                              │  │                              │
│  ┌────────────────────────┐ │  │  ┌────────────────────────┐ │
│  │   Swagger UI Panel     │ │  │  │   JSON Viewer Panel    │ │
│  ├────────────────────────┤ │  │  ├────────────────────────┤ │
│  │ • Interactive API docs │ │  │  │ • Syntax highlighting  │ │
│  │ • Try-it-out feature   │ │  │  │ • Statistics display   │ │
│  │ • Schema visualization │ │  │  │ • Copy/download tools  │ │
│  │ • Request/response     │ │  │  │ • Collapsible JSON     │ │
│  │   examples             │ │  │  │ • Format validation    │ │
│  └────────────────────────┘ │  │  └────────────────────────┘ │
│                              │  │                              │
└──────────────────────────────┘  └──────────────────────────────┘
```

---

## 🎯 Type Inference Examples

The extension uses smart heuristics to infer TypeSpec types from Figma layer names:

```
┌────────────────────────┬──────────────────┬─────────────────────────┐
│   Figma Layer Name     │  Inferred Type   │      Reasoning          │
├────────────────────────┼──────────────────┼─────────────────────────┤
│ name                   │ string           │ Default type            │
│ description            │ string           │ Default type            │
│ price                  │ number           │ Contains "price"        │
│ cost                   │ number           │ Contains "cost"         │
│ quantity               │ number           │ Contains "quantity"     │
│ isActive               │ boolean          │ Starts with "is"        │
│ hasPermission          │ boolean          │ Starts with "has"       │
│ shouldShow             │ boolean          │ Starts with "should"    │
│ createdAt              │ utcDateTime      │ Ends with "At"          │
│ updatedAt              │ utcDateTime      │ Ends with "At"          │
│ publishDate            │ utcDateTime      │ Contains "date"         │
│ imageUrl               │ url              │ Contains "url"          │
│ avatarUrl              │ url              │ Contains "url"          │
│ websiteLink            │ url              │ Contains "link"         │
│ tags                   │ string[]         │ Ends with "s"           │
│ categories             │ string[]         │ Ends with "s"           │
└────────────────────────┴──────────────────┴─────────────────────────┘
```

---

## 🔄 Auto-Compile Workflow

When you save a `.tsp` file with auto-compile enabled:

```
┌─────────────────────────────────────────────────────────────┐
│                                                             │
│  User saves .tsp file                                       │
│         │                                                   │
│         ▼                                                   │
│  ┌──────────────┐                                          │
│  │ File Watcher │ Detects change in **/*.tsp               │
│  └──────┬───────┘                                          │
│         │                                                   │
│         ▼                                                   │
│  Check: typespec.autoCompileOnSave = true?                 │
│         │                                                   │
│         ├─ NO ──→ Skip compilation                         │
│         │                                                   │
│         └─ YES ─→ Trigger compilation                      │
│                          │                                  │
│                          ▼                                  │
│              Status: ⚙️ "Compiling TypeSpec..."            │
│                          │                                  │
│                          ▼                                  │
│              Run TypeSpec compiler                         │
│                          │                                  │
│              ┌───────────┴───────────┐                     │
│              │                       │                     │
│              ▼                       ▼                     │
│         ✅ Success              ❌ Error                   │
│              │                       │                     │
│              ▼                       ▼                     │
│     Status: ✅ "Ready"     Status: ❌ "Error"             │
│     Silent mode            Show notification              │
│                                                             │
└─────────────────────────────────────────────────────────────┘
```

---

## 🎨 Interactive Import Webview

The bonus feature provides a user-friendly interface:

```
┌─────────────────────────────────────────────────────────────┐
│  🎨 Import Figma Design                                     │
│                                                             │
│  Convert your Figma designs into TypeSpec models            │
│  automatically. The extension will analyze component        │
│  names and structures to generate data models and API       │
│  operations.                                                │
│                                                             │
│  ┌─────────────────────────────────────────────────────┐   │
│  │ Figma Personal Access Token                         │   │
│  │ [●●●●●●●●●●●●●●●●●●●●●●●●●]                         │   │
│  │ Don't have a token? Get one here                    │   │
│  └─────────────────────────────────────────────────────┘   │
│                                                             │
│  ┌─────────────────────────────────────────────────────┐   │
│  │ Figma File ID                                       │   │
│  │ [ABC123xyz...                        ]              │   │
│  │ Find it in your Figma URL: figma.com/file/FILE_ID/...│ │
│  │                                                      │   │
│  │ Example: https://www.figma.com/file/ABC123xyz/...   │   │
│  └─────────────────────────────────────────────────────┘   │
│                                                             │
│  ┌──────────────┐  ┌──────────┐                           │
│  │ Import Design│  │  Cancel  │                           │
│  └──────────────┘  └──────────┘                           │
│                                                             │
└─────────────────────────────────────────────────────────────┘
```

---

## 📋 Command Cheat Sheet

| Command | Keyboard Shortcut | Description |
|---------|-------------------|-------------|
| `TypeSpec: Import Figma Design` | - | Fetch Figma → Generate TypeSpec |
| `TypeSpec: Import from Figma (Interactive)` | - | Webview-based import |
| `TypeSpec: Generate Dual Spec` | - | Compile → OpenAPI + MCP |
| `TypeSpec: Preview OpenAPI Spec` | - | View in Swagger UI |
| `TypeSpec: Preview MCP Spec` | - | View formatted JSON |

**Access via:** `Cmd+Shift+P` (Mac) / `Ctrl+Shift+P` (Windows/Linux)

---

## 🎓 Learning Path

### For First-Time Users

1. **Setup** (5 min)
   - Run `./setup.sh` or `setup.bat`
   - Open Extension Development Host (F5)

2. **Get Figma Token** (2 min)
   - Visit: https://www.figma.com/developers/api#access-tokens
   - Generate Personal Access Token
   - Copy for later use

3. **First Import** (5 min)
   - Create a simple Figma component
   - Get File ID from URL
   - Run: "Import from Figma (Interactive)"
   - Review generated TypeSpec

4. **Compile & Preview** (3 min)
   - Run: "Generate Dual Spec"
   - Run: "Preview OpenAPI"
   - Explore Swagger UI

5. **Iterate** (ongoing)
   - Edit TypeSpec models
   - Auto-compile on save
   - Refresh previews

---

## 🚦 Status Indicators

The extension provides real-time feedback via status bar:

| Icon | Status | Meaning |
|------|--------|---------|
| ✅ | TypeSpec Ready | Idle, ready for commands |
| ⚙️ | Compiling TypeSpec... | Compilation in progress |
| 🔄 | Fetching Figma... | API request in progress |
| ❌ | TypeSpec Error | Compilation failed |
| 📥 | Importing... | Figma import in progress |

---

## 🎯 Tips & Best Practices

### Figma Design Tips

1. **Use descriptive component names**
   - ✅ `ProductCard`, `UserProfile`
   - ❌ `Frame 1`, `Component 2`

2. **Name text layers after properties**
   - ✅ `name`, `price`, `imageUrl`
   - ❌ `Text`, `Label`

3. **Organize components on a dedicated page**
   - Create "Data Models" page in Figma
   - Separate from UI mockups

4. **Use consistent naming patterns**
   - `createdAt`, `updatedAt` for dates
   - `isActive`, `hasPermission` for booleans
   - `imageUrl`, `avatarUrl` for URLs

### Extension Tips

1. **Review before compiling**
   - Check generated TypeSpec
   - Add constraints manually if needed
   - Customize operations

2. **Use auto-compile wisely**
   - Enable for rapid iteration
   - Disable for large projects

3. **Leverage previews**
   - Check OpenAPI before deploying
   - Validate MCP structure

4. **Version control**
   - Commit generated files
   - Track changes over time

---

## 🎉 Success Indicators

You know the extension is working when:

✅ Figma components → TypeSpec models  
✅ Auto-generated operations are sensible  
✅ OpenAPI preview shows correct endpoints  
✅ MCP JSON validates properly  
✅ Types are accurately inferred  
✅ No compilation errors  

---

**Happy designing and coding! 🎨 → 📝 → 🔌**
