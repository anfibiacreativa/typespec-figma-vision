import * as path from 'path';
import * as fs from 'fs/promises';

/**
 * TypeSpec compiler wrapper
 * Runs TypeSpec compilation with dual emitters for OpenAPI and MCP
 */
export async function runTypeSpec(
  projectPath: string,
  outputPath: string
): Promise<void> {
  try {
    // Import TypeSpec compiler dynamically
    const { compile, NodeHost } = await import('@typespec/compiler');
    
    // Find main.tsp or the entry point
    const mainTspPath = await findTypeSpecEntryPoint(projectPath);
    
    if (!mainTspPath) {
      throw new Error(
        'No TypeSpec entry point found. Expected main.tsp or similar in project root or src/'
      );
    }

    // Create compiler options
    const compilerOptions = {
      outputDir: outputPath,
      emitters: {
        // Configure OpenAPI emitter
        '@typespec/openapi3': {
          'emitter-output-dir': `${outputPath}/openapi`,
          'new-line': 'lf'
        },
        // Configure MCP emitter
        'typespec-mcp-server-js': {}
      }
    };

    // Compile TypeSpec
    const program = await compile(NodeHost, mainTspPath, {
      ...compilerOptions,
      noEmit: false
    });

    // Check for errors
    if (program.diagnostics && program.diagnostics.length > 0) {
      /* eslint-disable @typescript-eslint/no-explicit-any */
      const errors = program.diagnostics
        .filter((d: unknown) => (d as any).severity === 'error')
        .map((d: unknown) => `${(d as any).message} at ${(d as any).file?.path}:${(d as any).pos}`)
        .join('\n');
      /* eslint-enable @typescript-eslint/no-explicit-any */
      
      if (errors) {
        throw new Error(`TypeSpec compilation errors:\n${errors}`);
      }
    }

    // Emit both specs
    // Note: The actual emit process depends on your emitter configuration
    // This is a simplified version that assumes the emitters are configured
    console.log('✅ TypeSpec compilation completed successfully');
    
  } catch (error) {
    if (error instanceof Error) {
      // Check if it's a module not found error
      if (error.message.includes('@typespec/compiler')) {
        throw new Error(
          'TypeSpec compiler not found. Please install it with: npm install @typespec/compiler'
        );
      }
      throw error;
    }
    throw new Error(`TypeSpec compilation failed: ${String(error)}`);
  }
}

/**
 * Find TypeSpec entry point in the project
 */
async function findTypeSpecEntryPoint(projectPath: string): Promise<string | null> {
  const possiblePaths = [
    path.join(projectPath, 'main.tsp'),
    path.join(projectPath, 'src', 'main.tsp'),
    path.join(projectPath, 'index.tsp'),
    path.join(projectPath, 'src', 'index.tsp')
  ];

  for (const tspPath of possiblePaths) {
    try {
      await fs.access(tspPath);
      return tspPath;
    } catch {
      continue;
    }
  }

  // Try to find any .tsp file
  try {
    const srcPath = path.join(projectPath, 'src');
    const files = await fs.readdir(srcPath);
    const tspFile = files.find(f => f.endsWith('.tsp'));
    if (tspFile) {
      return path.join(srcPath, tspFile);
    }
  } catch {
    // Ignore
  }

  return null;
}
