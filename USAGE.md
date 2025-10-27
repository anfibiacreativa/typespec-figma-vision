# Usage Guide - TypeSpec Figma Dual Emitter

## Installation

### From Source
```bash
git clone <repository-url>
cd typespec-figma-dual-emitter
npm install
npm run compile
```

Then press `F5` to run in Extension Development Host.

### From VSIX
```bash
code --install-extension typespec-figma-dual-emitter-0.1.0.vsix
```

## Setting Up Your Project

### 1. Create a TypeSpec Project

```bash
mkdir my-api-project
cd my-api-project
npm init -y
npm install @typespec/compiler @typespec/openapi3
```

### 2. Create TypeSpec Configuration

Create `tspconfig.yaml`:
```yaml
emit:
  - typespec-mcp-server-js
  - "@typespec/openapi3"
options:
  "@typespec/openapi3":
    emitter-output-dir: "{output-dir}/openapi"

outputDir: "{project-root}/generated"
```

### 3. Create Initial TypeSpec File

Create `src/main.tsp`:
```typespec
import "@typespec/http";
import "@typespec/rest";

using TypeSpec.Http;
using TypeSpec.Rest;

@service({
  title: "My API",
})
namespace MyAPI;

model HelloWorld {
  message: string;
}
```

## Importing from Figma

### Method 1: Command Palette

1. **Open Command Palette** (`Cmd+Shift+P` / `Ctrl+Shift+P`)
2. Type: `TypeSpec: Import Figma Design`
3. Enter your **Figma Personal Access Token**
   - Get one at: https://www.figma.com/developers/api#access-tokens
   - Token format: `figd_...`
4. Enter your **Figma File ID**
   - From URL: `https://www.figma.com/file/ABC123/My-Design`
   - File ID is: `ABC123`
5. Wait for import to complete
6. Review generated file: `src/generated/figma-models.tsp`

### Method 2: Interactive Webview

1. **Open Command Palette**
2. Type: `TypeSpec: Import from Figma (Interactive)`
3. Fill in the form:
   - Token (saved securely)
   - File ID
4. Click **Import Design**

### What Gets Generated?

Given a Figma design with components named:
- `ProductCard` with text layers: `id`, `name`, `price`, `imageUrl`
- `UserProfile` with text layers: `id`, `email`, `name`

The extension generates:

```typespec
import "@typespec/http";
import "@typespec/rest";

using TypeSpec.Http;
using TypeSpec.Rest;

@service({
  title: "My Figma Design API",
})
namespace FigmaGeneratedAPI;

model Product {
  id: string;
  name: string;
  price: number;
  imageUrl: url;
}

model User {
  id: string;
  email: string;
  name: string;
}

@route("/products")
namespace ProductOperations {
  @get op list(): Product[];
  @get op get(@path id: string): Product;
  @post op create(@body item: Product): Product;
  @put op update(@path id: string, @body item: Product): Product;
  @delete op delete(@path id: string): void;
}

@route("/users")
namespace UserOperations {
  @get op list(): User[];
  @get op get(@path id: string): User;
  @post op create(@body user: User): User;
  @put op update(@path id: string, @body user: User): User;
}
```

## Generating Dual Specs

### Quick Generate

1. **Open Command Palette**
2. Type: `TypeSpec: Generate Dual Spec (OpenAPI + MCP)`
3. Wait for compilation
4. Find outputs in `/generated`:
   - `openapi.yaml` - OpenAPI 3.0 specification
   - `mcp.json` - MCP specification

### Auto-Compile on Save

By default, the extension watches `.tsp` files and auto-compiles when you save.

To disable:
1. Open Settings (`Cmd+,` / `Ctrl+,`)
2. Search: `typespec.autoCompileOnSave`
3. Uncheck the option

## Previewing Specs

### OpenAPI Preview (Swagger UI)

1. **Open Command Palette**
2. Type: `TypeSpec: Preview OpenAPI Spec`
3. Interactive Swagger UI opens showing:
   - All endpoints
   - Request/response schemas
   - Try-it-out functionality

### MCP Preview (JSON Viewer)

1. **Open Command Palette**
2. Type: `TypeSpec: Preview MCP Spec`
3. Formatted JSON viewer opens with:
   - Syntax highlighting
   - Statistics (tools, resources, prompts)
   - Copy/download buttons

## Figma Design Best Practices

### Naming Conventions

**Component Names** → Model Names
- ✅ `ProductCard` → `Product` model
- ✅ `UserProfile` → `User` model
- ✅ `OrderItem` → `Order` model
- ❌ `Frame 123` → Ignored (too generic)
- ❌ `Rectangle` → Ignored (too generic)

**Text Layer Names** → Property Names
- ✅ `name` → `name: string`
- ✅ `price` → `price: number`
- ✅ `isActive` → `isActive: boolean`
- ✅ `createdAt` → `createdAt: utcDateTime`
- ✅ `imageUrl` → `imageUrl: url`

### Type Inference Rules

The extension infers types based on naming patterns:

| Pattern | Type |
|---------|------|
| `price`, `cost`, `amount`, `quantity` | `number` |
| `isActive`, `hasPermission`, `shouldShow` | `boolean` |
| `createdAt`, `updatedAt`, `date`, `time` | `utcDateTime` |
| `imageUrl`, `avatarUrl`, `link` | `url` |
| Names ending in `s` (e.g., `tags`) | `string[]` |
| Everything else | `string` |

### Recommended Structure

```
Figma File
├── Page: "Data Models"
│   ├── Component: ProductCard
│   │   ├── Text: id
│   │   ├── Text: name
│   │   ├── Text: price
│   │   └── Text: imageUrl
│   ├── Component: UserProfile
│   │   ├── Text: id
│   │   ├── Text: email
│   │   └── Text: name
│   └── Component: OrderItem
│       ├── Text: id
│       ├── Text: productId
│       └── Text: quantity
└── Page: "UI Screens" (ignored by importer)
```

## Configuration

### Extension Settings

Access via Settings (`Cmd+,` / `Ctrl+,`):

#### `typespec.outputPath`
- **Default**: `generated`
- **Description**: Where to output generated specs
- **Example**: `dist/api`

#### `typespec.autoCompileOnSave`
- **Default**: `true`
- **Description**: Auto-compile when `.tsp` files change
- **Options**: `true` / `false`

### Secure Token Storage

Your Figma token is stored using VS Code's Secret Storage API:
- Never appears in plain text
- Encrypted at rest
- Isolated per workspace
- Can be cleared by uninstalling the extension

## Troubleshooting

### "TypeSpec compiler not found"

**Solution:**
```bash
npm install @typespec/compiler
```

### "Figma API authentication failed"

**Solutions:**
1. Verify your token at: https://www.figma.com/developers/api
2. Check token permissions
3. Re-enter token in extension

### "Figma file not found"

**Solutions:**
1. Check the File ID (from URL)
2. Verify you have access to the file
3. Ensure the file isn't private

### "No TypeSpec entry point found"

**Solutions:**
1. Create `main.tsp` or `index.tsp` in project root or `src/`
2. Check file naming
3. Verify TypeScript project structure

### "Preview not showing"

**Solutions:**
1. Ensure specs are generated first
2. Check output path configuration
3. Look for `openapi.yaml` and `mcp.json` in `/generated`

### Auto-compile not working

**Solutions:**
1. Check setting: `typespec.autoCompileOnSave`
2. Ensure you're saving `.tsp` files
3. Look for errors in Output panel

## Advanced Usage

### Custom Emitter Configuration

Edit `tspconfig.yaml` to customize emitter behavior:

```yaml
emit:
  - typespec-mcp-server-js
  - "@typespec/openapi3"

options:
  "@typespec/openapi3":
    emitter-output-dir: "{output-dir}/openapi"
    new-line: "lf"
    omit-unreachable-types: true
    include-x-typespec-name: "never"
```

### Manual TypeSpec Editing

After import, you can manually edit the generated TypeSpec:

1. Open `src/generated/figma-models.tsp`
2. Add constraints:
   ```typespec
   model Product {
     id: string;
     @minLength(1) @maxLength(200)
     name: string;
     @minimum(0)
     price: number;
     imageUrl: url;
   }
   ```
3. Add custom operations
4. Regenerate specs

### Batch Operations

To process multiple Figma files:
1. Import first file
2. Review and edit
3. Copy models to main TypeSpec file
4. Import next file
5. Merge models manually

## Examples

See the `/examples` folder for:
- `tspconfig.example.yaml` - Configuration template
- `figma-generated.example.tsp` - Sample output

## Support

- GitHub Issues: [Report a bug](https://github.com/your-repo/issues)
- Documentation: [Full docs](https://github.com/your-repo)
- Figma API: [API reference](https://www.figma.com/developers/api)
- TypeSpec: [TypeSpec docs](https://typespec.io)
