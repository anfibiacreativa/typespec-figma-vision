# Testing Guide: Client Generation & AEM Website Features

## Test Date: October 27, 2025
## Branch: feature/client-generation-aem

---

## ✅ Pre-Test Checklist

- [x] TypeScript compilation successful (0 errors)
- [x] Watch mode running
- [x] All files committed on feature branch

---

## Test 1: Extension Launch & UI

### Steps:
1. Press `F5` to launch Extension Development Host
2. Open command palette (`Cmd+Shift+P`)
3. Run: "TypeSpec Figma: Import from Figma"
4. Check webview displays

### Expected Results:
- [ ] Webview opens successfully
- [ ] "Generate TypeScript Client" checkbox visible and **checked by default**
- [ ] "Create AEM Website (Franklin)" checkbox visible and **unchecked by default**
- [ ] Both checkboxes are functional (can toggle)
- [ ] Existing fields still work (API key, File URL, etc.)

### Screenshots Needed:
- [ ] Webview with new checkboxes

---

## Test 2: TypeScript Client Generation Only

### Steps:
1. Import a Figma file (or use mock analysis)
2. **Check**: ✅ Generate TypeScript Client
3. **Uncheck**: ☐ Create AEM Website
4. Set project name: `test-client-only`
5. Complete import

### Expected Results:
- [ ] Project folder created: `test-client-only/`
- [ ] TypeSpec files generated in `main.tsp`
- [ ] `tspconfig.yaml` includes `@azure-tools/typespec-ts` emitter
- [ ] `generated/client/` directory exists after compilation
- [ ] Client package.json exists with name: `test-client-only-client`
- [ ] TypeScript client compiles without errors

### Verification Commands:
```bash
cd test-client-only
cat tspconfig.yaml  # Check for @azure-tools/typespec-ts
npm run build       # Should install emitter and generate client
ls -la generated/client/
cat generated/client/package.json
```

### Expected tspconfig.yaml snippet:
```yaml
emit:
  - "@azure-tools/typespec-openapi3"
  - "@azure-tools/typespec-ts"

options:
  "@azure-tools/typespec-ts":
    package-dir: "{output-dir}/client"
    packageDetails:
      name: "test-client-only-client"
      version: "1.0.0"
```

---

## Test 3: AEM Website Generation Only

### Steps:
1. Import a Figma file
2. **Uncheck**: ☐ Generate TypeScript Client
3. **Check**: ✅ Create AEM Website
4. Set project name: `test-website-only`
5. Complete import

### Expected Results:
- [ ] Project folder created: `test-website-only/`
- [ ] `website/` directory exists
- [ ] `website/fstab.yaml` created
- [ ] `website/blocks/product-catalog/` exists with JS and CSS
- [ ] `website/scripts/aem.js` exists
- [ ] `website/scripts/api-client.js` exists
- [ ] `website/styles/styles.css` exists
- [ ] `website/index.md` exists
- [ ] `website/README.md` exists with setup instructions

### Verification Commands:
```bash
cd test-website-only
ls -la website/
ls -la website/blocks/product-catalog/
cat website/fstab.yaml
cat website/README.md
```

### Expected File Structure:
```
test-website-only/
├── main.tsp
├── tspconfig.yaml
└── website/
    ├── fstab.yaml
    ├── blocks/
    │   └── product-catalog/
    │       ├── product-catalog.js
    │       └── product-catalog.css
    ├── scripts/
    │   ├── aem.js
    │   └── api-client.js
    ├── styles/
    │   └── styles.css
    ├── index.md
    └── README.md
```

---

## Test 4: Both Features Enabled (Full Stack)

### Steps:
1. Import a Figma file with product entities
2. **Check**: ✅ Generate TypeScript Client
3. **Check**: ✅ Create AEM Website
4. Set project name: `test-full-stack`
5. Complete import

### Expected Results:
- [ ] Project folder created: `test-full-stack/`
- [ ] TypeSpec files generated
- [ ] `tspconfig.yaml` includes TypeScript emitter
- [ ] `generated/client/` created after build
- [ ] `website/` directory created
- [ ] `website/scripts/api-client.js` references correct client path
- [ ] All blocks, scripts, and styles present
- [ ] Both features work together seamlessly

### Verification Commands:
```bash
cd test-full-stack

# Check TypeSpec config
cat tspconfig.yaml

# Build everything
npm run build

# Verify client
ls -la generated/client/
cat generated/client/package.json

# Verify website
ls -la website/
cat website/scripts/api-client.js  # Should import from ../../generated/client/

# Check integration
grep -r "generated/client" website/
```

### Expected api-client.js integration:
```javascript
// Import from generated TypeScript client
import { ProductsClient } from '../../generated/client/src/index.js';
```

---

## Test 5: Local AEM Website Preview

### Prerequisites:
```bash
npm install -g @adobe/aem-cli
```

### Steps:
1. Use the `test-full-stack` project from Test 4
2. Navigate to website directory
3. Start AEM local server

### Commands:
```bash
cd test-full-stack/website
aem up
```

### Expected Results:
- [ ] AEM CLI starts without errors
- [ ] Server runs on `http://localhost:3000`
- [ ] Browser opens automatically
- [ ] Index page displays
- [ ] Product catalog block renders (may show "Failed to load" without SharePoint data)
- [ ] No JavaScript errors in console
- [ ] CSS styles applied correctly
- [ ] Responsive layout works (test mobile view)

### Manual Checks:
- [ ] Open DevTools Console - check for errors
- [ ] Test responsive breakpoints:
  - Mobile: < 768px (1 column)
  - Tablet: 768px-1024px (2 columns)
  - Desktop: > 1024px (3-4 columns)
- [ ] Inspect Network tab - verify file loading

---

## Test 6: SharePoint Integration (Mock Data)

### Steps:
1. In `test-full-stack/website/`, create mock product data
2. Test product catalog rendering with local data

### Create Mock Data:
```bash
cd test-full-stack/website/blocks/product-catalog

# Edit product-catalog.js to use mock data temporarily
```

### Add to product-catalog.js (temporary test):
```javascript
// At the top of the file, before renderProducts()
const MOCK_PRODUCTS = [
  {
    name: "Wireless Mouse",
    description: "Ergonomic wireless mouse with 6 buttons",
    price: 29.99,
    imageUrl: "https://via.placeholder.com/400x400?text=Mouse",
    inStock: true,
    category: "Electronics"
  },
  {
    name: "USB-C Cable",
    description: "6ft braided USB-C cable",
    price: 14.99,
    imageUrl: "https://via.placeholder.com/400x400?text=Cable",
    inStock: true,
    category: "Electronics"
  },
  {
    name: "Laptop Stand",
    description: "Aluminum adjustable laptop stand",
    price: 49.99,
    imageUrl: "https://via.placeholder.com/400x400?text=Stand",
    inStock: false,
    category: "Accessories"
  }
];

// Modify renderProducts to use mock data
async function renderProducts(block) {
  try {
    // Comment out API call temporarily
    // const products = await getProducts();
    const products = MOCK_PRODUCTS;  // Use mock data
    
    // ... rest of the function
```

### Expected Results:
- [ ] Mock products display in grid
- [ ] Product cards show all fields (name, description, price)
- [ ] Images load from placeholder service
- [ ] "In Stock" / "Out of Stock" badges show correctly
- [ ] Price formatting correct ($29.99)
- [ ] Grid responsive layout works
- [ ] Hover effects on cards work

---

## Test 7: Error Handling

### Test 7a: Missing API Key
1. Launch import without API key
2. Expected: Error message displays

### Test 7b: Invalid Figma URL
1. Enter invalid URL
2. Expected: Validation error or clear error message

### Test 7c: No Entities Detected
1. Import Figma with no recognized entities
2. Expected: Website still generates but catalog may be empty

### Results:
- [ ] Appropriate error messages shown
- [ ] Extension doesn't crash
- [ ] User can retry with corrections

---

## Test 8: Code Quality Checks

### TypeScript Compilation:
```bash
npm run compile
```
- [ ] Exit code: 0
- [ ] No TypeScript errors
- [ ] No warnings

### ESLint (if configured):
```bash
npm run lint
```
- [ ] No linting errors

### File Permissions:
```bash
ls -la src/utils/aemWebsiteGenerator.ts
ls -la src/webviews/figmaImport.html
```
- [ ] Files readable and properly formatted

---

## Test 9: Generated Code Quality

### Check TypeSpec Output:
```bash
cd test-full-stack
cat main.tsp
```
- [ ] Valid TypeSpec syntax
- [ ] Entities properly defined
- [ ] Imports correct

### Check Generated Client:
```bash
cd test-full-stack/generated/client
cat src/index.ts
```
- [ ] TypeScript compiles
- [ ] Exports available
- [ ] Types properly defined

### Check Website Code:
```bash
cd test-full-stack/website/blocks/product-catalog
cat product-catalog.js
```
- [ ] Valid JavaScript
- [ ] No syntax errors
- [ ] Proper error handling
- [ ] Comments present

---

## Test 10: Documentation Accuracy

### Check Generated README:
```bash
cd test-full-stack/website
cat README.md
```
- [ ] Instructions clear and accurate
- [ ] Links work
- [ ] Commands copy-pasteable
- [ ] SharePoint setup explained

### Check Project README:
```bash
cat SHAREPOINT_SETUP.md
```
- [ ] Examples accurate
- [ ] Table formatting correct
- [ ] Commands tested

---

## Performance Tests

### Build Time:
```bash
cd test-full-stack
time npm run build
```
- [ ] Completes in reasonable time (< 30 seconds)
- [ ] No hanging processes

### Website Load Time:
- [ ] Initial page load < 2 seconds
- [ ] Product catalog renders < 1 second
- [ ] Images lazy-load properly

---

## Edge Cases

### Test 11a: Empty Project Name
- [ ] Validation prevents empty names

### Test 11b: Special Characters in Name
- [ ] Project name sanitized (test: "my-project@#$")

### Test 11c: Very Long Entity Names
- [ ] Handles long names gracefully

### Test 11d: No Figma Entities
- [ ] Generic product catalog still generated
- [ ] Default entity structure used

---

## Regression Tests

### Existing Features Still Work:
- [ ] OpenAPI generation works (existing feature)
- [ ] MCP preview works (existing feature)
- [ ] TypeSpec compilation works
- [ ] File scaffolding works
- [ ] AI vision analysis works

---

## Test Results Summary

| Test | Status | Notes |
|------|--------|-------|
| 1. Extension Launch | ⏳ | |
| 2. Client Only | ⏳ | |
| 3. Website Only | ⏳ | |
| 4. Full Stack | ⏳ | |
| 5. AEM Preview | ⏳ | |
| 6. Mock Data | ⏳ | |
| 7. Error Handling | ⏳ | |
| 8. Code Quality | ⏳ | |
| 9. Generated Code | ⏳ | |
| 10. Documentation | ⏳ | |
| 11. Edge Cases | ⏳ | |
| 12. Regression | ⏳ | |

**Legend:**
- ⏳ Pending
- ✅ Pass
- ❌ Fail
- ⚠️ Partial

---

## Issues Found

### Issue Template:
```markdown
**Issue #N**: [Brief description]
**Severity**: Critical / High / Medium / Low
**Steps to Reproduce**:
1. 
2. 
3. 

**Expected**: 
**Actual**: 
**Fix Required**: 
```

---

## Next Steps After Testing

1. **If all tests pass**:
   - [ ] Update test results in this document
   - [ ] Create PR from feature branch to main
   - [ ] Update main README with new features
   - [ ] Tag release version

2. **If issues found**:
   - [ ] Document all issues
   - [ ] Prioritize fixes
   - [ ] Create fix commits
   - [ ] Re-test

3. **Documentation**:
   - [ ] Add screenshots to README
   - [ ] Create video demo
   - [ ] Update CHANGELOG.md

---

## Quick Test Command Reference

```bash
# Compile extension
npm run compile

# Watch mode
npm run watch

# Launch extension (F5 in VS Code)

# Test a generated project
cd test-full-stack
npm run build
cd website
aem up

# Clean up test projects
rm -rf test-*
```

---

## Ready to Test!

**Current Status**: ✅ Watch mode running, ready to launch Extension Development Host

**Start with**: Press `F5` to launch the extension and begin Test 1
