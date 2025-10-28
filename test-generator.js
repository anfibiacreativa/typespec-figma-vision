#!/usr/bin/env node

/**
 * Smoke Test for TypeSpec Figma Generator
 * Tests the project scaffolding without requiring Figma/AI integration
 */

import { fileURLToPath } from 'url';
import { dirname, join } from 'path';
import { mkdir, rm } from 'fs/promises';
import { execSync } from 'child_process';
import { existsSync } from 'fs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const TEST_DIR = join(__dirname, 'test-output');
const PROJECT_NAME = 'test-project';
const PROJECT_PATH = join(TEST_DIR, PROJECT_NAME);

// ANSI colors
const colors = {
  reset: '\x1b[0m',
  green: '\x1b[32m',
  red: '\x1b[31m',
  yellow: '\x1b[33m',
  blue: '\x1b[34m',
  cyan: '\x1b[36m',
};

function log(message, color = 'reset') {
  console.log(`${colors[color]}${message}${colors.reset}`);
}

function checkFile(filePath, description) {
  const exists = existsSync(filePath);
  if (exists) {
    log(`  ✅ ${description}`, 'green');
  } else {
    log(`  ❌ ${description} (MISSING)`, 'red');
  }
  return exists;
}

async function setup() {
  log('\n🧪 Setting up test environment...', 'cyan');
  
  // Clean up previous test
  if (existsSync(TEST_DIR)) {
    await rm(TEST_DIR, { recursive: true, force: true });
    log('  Cleaned previous test directory', 'yellow');
  }
  
  await mkdir(TEST_DIR, { recursive: true });
  log('  Created test directory', 'green');
}

async function generateTestProject() {
  log('\n📦 Generating test project...', 'cyan');
  
  // Import the scaffolder
  const { scaffoldTypeSpecProject } = await import('./out/utils/projectScaffolder.js');
  
  // Mock analysis data
  const mockAnalysis = {
    suggestedServiceName: 'ProductService',
    description: 'A product catalog API',
    entities: [
      {
        name: 'Product',
        description: 'A product in the catalog',
        properties: [
          { name: 'id', type: 'string', required: true, description: 'Product ID' },
          { name: 'name', type: 'string', required: true, description: 'Product name' },
          { name: 'price', type: 'number', required: true, description: 'Product price' },
          { name: 'description', type: 'string', required: false, description: 'Product description' },
          { name: 'inStock', type: 'boolean', required: true, description: 'Stock status' }
        ]
      }
    ],
    operations: [
      {
        method: 'GET',
        path: '/products',
        description: 'List all products',
        entity: 'Product'
      },
      {
        method: 'GET',
        path: '/products/{id}',
        description: 'Get a product by ID',
        entity: 'Product',
        parameters: [{ name: 'id', in: 'path', type: 'string' }]
      },
      {
        method: 'POST',
        path: '/products',
        description: 'Create a new product',
        entity: 'Product'
      }
    ]
  };
  
  // Generate TypeSpec
  const { generateTypeSpecFromAnalysis } = await import('./out/utils/intelligentTypeSpecGenerator.js');
  const typespecCode = generateTypeSpecFromAnalysis(mockAnalysis);
  
  // Scaffold project
  await scaffoldTypeSpecProject({
    projectPath: PROJECT_PATH,
    projectName: mockAnalysis.suggestedServiceName,
    mainTspContent: typespecCode,
    entities: mockAnalysis.entities,
    operations: mockAnalysis.operations,
    generateClient: false,
    createAemWebsite: false
  });
  
  log('  ✅ Project scaffolded', 'green');
}

async function verifyStructure() {
  log('\n📁 Verifying project structure...', 'cyan');
  
  const checks = [
    [join(PROJECT_PATH, 'package.json'), 'package.json'],
    [join(PROJECT_PATH, 'main.tsp'), 'main.tsp'],
    [join(PROJECT_PATH, 'tspconfig.yaml'), 'tspconfig.yaml'],
    [join(PROJECT_PATH, 'tsconfig.json'), 'tsconfig.json'],
    [join(PROJECT_PATH, '.gitignore'), '.gitignore'],
    [join(PROJECT_PATH, 'README.md'), 'README.md'],
    [join(PROJECT_PATH, 'src', 'server.ts'), 'src/server.ts'],
    [join(PROJECT_PATH, 'src', 'mcp-server.ts'), 'src/mcp-server.ts'],
  ];
  
  const results = checks.map(([path, desc]) => checkFile(path, desc));
  return results.every(r => r);
}

async function verifyContent() {
  log('\n📝 Verifying file content...', 'cyan');
  
  const fs = await import('fs/promises');
  
  // Check package.json
  const pkgJson = JSON.parse(await fs.readFile(join(PROJECT_PATH, 'package.json'), 'utf-8'));
  
  const pkgChecks = [
    [pkgJson.dependencies?.['@typespec/compiler'], '@typespec/compiler dependency'],
    [pkgJson.dependencies?.['typespec-mcp'], 'typespec-mcp dependency'],
    [pkgJson.dependencies?.['express'], 'express dependency'],
    [pkgJson.dependencies?.['body-parser'], 'body-parser dependency'],
    [pkgJson.scripts?.build, 'build script'],
    [pkgJson.scripts?.start, 'start script'],
    [pkgJson.scripts?.mcp, 'mcp script'],
  ];
  
  let allGood = true;
  pkgChecks.forEach(([value, desc]) => {
    if (value) {
      log(`  ✅ ${desc}`, 'green');
    } else {
      log(`  ❌ ${desc} (MISSING)`, 'red');
      allGood = false;
    }
  });
  
  // Check main.tsp has MCP decorators
  const mainTsp = await fs.readFile(join(PROJECT_PATH, 'main.tsp'), 'utf-8');
  
  const tspChecks = [
    [mainTsp.includes('import "typespec-mcp"'), 'typespec-mcp import'],
    [mainTsp.includes('@mcpServer'), '@mcpServer decorator'],
    [mainTsp.includes('@service'), '@service decorator'],
    [mainTsp.includes('@tool'), '@tool decorator'],
    [mainTsp.includes('using MCP'), 'MCP namespace'],
  ];
  
  tspChecks.forEach(([check, desc]) => {
    if (check) {
      log(`  ✅ ${desc}`, 'green');
    } else {
      log(`  ❌ ${desc} (MISSING)`, 'red');
      allGood = false;
    }
  });
  
  // Check tspconfig.yaml
  const tspConfig = await fs.readFile(join(PROJECT_PATH, 'tspconfig.yaml'), 'utf-8');
  
  const configChecks = [
    [tspConfig.includes('typespec-mcp-server-js'), 'MCP emitter'],
    [tspConfig.includes('@typespec/openapi3'), 'OpenAPI emitter'],
    [tspConfig.includes('typespec-mcp-server-js'), 'MCP output path'],
  ];
  
  configChecks.forEach(([check, desc]) => {
    if (check) {
      log(`  ✅ ${desc}`, 'green');
    } else {
      log(`  ❌ ${desc} (MISSING)`, 'red');
      allGood = false;
    }
  });
  
  // Check server files
  const serverTs = await fs.readFile(join(PROJECT_PATH, 'src', 'server.ts'), 'utf-8');
  const mcpServerTs = await fs.readFile(join(PROJECT_PATH, 'src', 'mcp-server.ts'), 'utf-8');
  
  const serverChecks = [
    [serverTs.includes('import express'), 'Express import in server.ts'],
    [serverTs.includes('setToolHandler'), 'Tool handler in server.ts'],
    [serverTs.includes('app.listen'), 'Server listen in server.ts'],
    [mcpServerTs.includes('StdioServerTransport'), 'StdioTransport in mcp-server.ts'],
    [mcpServerTs.includes('server.connect'), 'Server connect in mcp-server.ts'],
  ];
  
  serverChecks.forEach(([check, desc]) => {
    if (check) {
      log(`  ✅ ${desc}`, 'green');
    } else {
      log(`  ❌ ${desc} (MISSING)`, 'red');
      allGood = false;
    }
  });
  
  return allGood;
}

async function testNpmInstall() {
  log('\n📥 Testing npm install...', 'cyan');
  
  try {
    log('  Running: npm install --legacy-peer-deps', 'yellow');
    execSync('npm install --legacy-peer-deps', { 
      cwd: PROJECT_PATH,
      stdio: 'pipe'
    });
    log('  ✅ npm install succeeded', 'green');
    return true;
  } catch (error) {
    log(`  ❌ npm install failed: ${error.message}`, 'red');
    return false;
  }
}

async function testTypeSpecCompilation() {
  log('\n🔨 Testing TypeSpec compilation...', 'cyan');
  
  try {
    log('  Running: npm run build', 'yellow');
    const output = execSync('npm run build', { 
      cwd: PROJECT_PATH,
      stdio: 'pipe',
      encoding: 'utf-8'
    });
    
    // Check for errors
    if (output.toLowerCase().includes('error')) {
      log(`  ⚠️  Warnings/errors in build output`, 'yellow');
      console.log(output);
    } else {
      log('  ✅ TypeSpec compilation succeeded', 'green');
    }
    
    // Verify outputs
    const mcpOutput = existsSync(join(PROJECT_PATH, 'tsp-output', 'typespec-mcp-server-js', 'index.ts'));
    const openapiOutput = existsSync(join(PROJECT_PATH, 'tsp-output', 'openapi', 'openapi.yaml'));
    
    if (mcpOutput) {
      log('  ✅ MCP server code generated', 'green');
    } else {
      log('  ❌ MCP server code NOT generated', 'red');
    }
    
    if (openapiOutput) {
      log('  ✅ OpenAPI spec generated', 'green');
    } else {
      log('  ❌ OpenAPI spec NOT generated', 'red');
    }
    
    return mcpOutput && openapiOutput;
  } catch (error) {
    log(`  ❌ TypeSpec compilation failed`, 'red');
    console.error(error.stdout?.toString() || error.message);
    return false;
  }
}

async function testTypeScriptCompilation() {
  log('\n🔨 Testing TypeScript compilation...', 'cyan');
  
  try {
    log('  Running: npm run build:ts', 'yellow');
    execSync('npm run build:ts', { 
      cwd: PROJECT_PATH,
      stdio: 'pipe'
    });
    
    // Check compiled outputs
    const serverJs = existsSync(join(PROJECT_PATH, 'dist', 'src', 'server.js'));
    const mcpServerJs = existsSync(join(PROJECT_PATH, 'dist', 'src', 'mcp-server.js'));
    
    if (serverJs && mcpServerJs) {
      log('  ✅ TypeScript compilation succeeded', 'green');
      log('  ✅ Server files compiled to dist/', 'green');
      return true;
    } else {
      log('  ❌ Server files not compiled', 'red');
      return false;
    }
  } catch (error) {
    log(`  ❌ TypeScript compilation failed: ${error.message}`, 'red');
    return false;
  }
}

async function printSummary(results) {
  log('\n' + '='.repeat(60), 'cyan');
  log('📊 TEST SUMMARY', 'cyan');
  log('='.repeat(60), 'cyan');
  
  const passed = results.filter(r => r.passed).length;
  const total = results.length;
  
  results.forEach(({ name, passed }) => {
    const icon = passed ? '✅' : '❌';
    const color = passed ? 'green' : 'red';
    log(`${icon} ${name}`, color);
  });
  
  log('\n' + '='.repeat(60), 'cyan');
  log(`${passed}/${total} tests passed`, passed === total ? 'green' : 'red');
  log('='.repeat(60) + '\n', 'cyan');
  
  if (passed === total) {
    log('🎉 ALL TESTS PASSED! The generator is ready to use!', 'green');
    log(`\n📂 Test project generated at: ${PROJECT_PATH}`, 'blue');
    log('You can inspect it to see the full structure.', 'blue');
  } else {
    log('⚠️  SOME TESTS FAILED. Please review the errors above.', 'red');
  }
  
  return passed === total;
}

async function cleanup() {
  log('\n🧹 Cleaning up...', 'cyan');
  // Keep the test output for inspection
  log(`  Test output kept at: ${TEST_DIR}`, 'blue');
}

// Main test runner
async function runTests() {
  console.log('\n' + '='.repeat(60));
  log('🧪 TypeSpec Figma Generator - Smoke Test', 'cyan');
  console.log('='.repeat(60) + '\n');
  
  const results = [];
  
  try {
    await setup();
    
    await generateTestProject();
    results.push({ name: 'Project Generation', passed: true });
    
    const structureOk = await verifyStructure();
    results.push({ name: 'File Structure', passed: structureOk });
    
    const contentOk = await verifyContent();
    results.push({ name: 'File Content', passed: contentOk });
    
    if (structureOk && contentOk) {
      const installOk = await testNpmInstall();
      results.push({ name: 'npm install', passed: installOk });
      
      if (installOk) {
        const tspOk = await testTypeSpecCompilation();
        results.push({ name: 'TypeSpec Compilation', passed: tspOk });
        
        if (tspOk) {
          const tsOk = await testTypeScriptCompilation();
          results.push({ name: 'TypeScript Compilation', passed: tsOk });
        }
      }
    }
    
    const allPassed = await printSummary(results);
    await cleanup();
    
    process.exit(allPassed ? 0 : 1);
    
  } catch (error) {
    log('\n💥 UNEXPECTED ERROR:', 'red');
    console.error(error);
    process.exit(1);
  }
}

runTests();
