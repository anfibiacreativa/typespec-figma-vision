/**
 * Figma to TypeSpec converter
 * Converts Figma design JSON into TypeSpec model definitions
 */

interface FigmaNode {
  id: string;
  name: string;
  type: string;
  children?: FigmaNode[];
}

interface FigmaFile {
  name: string;
  document: FigmaNode;
}

interface TypeSpecModel {
  name: string;
  properties: { name: string; type: string; optional?: boolean }[];
}

/**
 * Main conversion function
 * Analyzes Figma design tree and generates TypeSpec code
 */
export function figmaToTypeSpec(figmaData: FigmaFile): string {
  const models = extractModelsFromFigma(figmaData.document);
  const operations = generateOperations(models);

  return generateTypeSpecCode(figmaData.name, models, operations);
}

/**
 * Extract models from Figma node tree
 * Looks for COMPONENT and FRAME nodes that represent data models
 */
function extractModelsFromFigma(node: FigmaNode, models: TypeSpecModel[] = []): TypeSpecModel[] {
  // Process current node if it's a component or frame
  if (node.type === 'COMPONENT' || node.type === 'FRAME') {
    const model = parseNodeAsModel(node);
    if (model && model.properties.length > 0) {
      models.push(model);
    }
  }

  // Recursively process children
  if (node.children) {
    for (const child of node.children) {
      extractModelsFromFigma(child, models);
    }
  }

  return models;
}

/**
 * Parse a Figma node as a TypeSpec model
 * Uses naming conventions and structure to infer properties
 */
function parseNodeAsModel(node: FigmaNode): TypeSpecModel | null {
  const modelName = sanitizeModelName(node.name);
  
  // Skip generic names
  if (isGenericName(modelName)) {
    return null;
  }

  const properties = extractProperties(node);

  return {
    name: modelName,
    properties
  };
}

/**
 * Extract properties from a Figma node's children
 */
function extractProperties(node: FigmaNode): { name: string; type: string; optional?: boolean }[] {
  const properties: { name: string; type: string; optional?: boolean }[] = [];
  const seenNames = new Set<string>();

  if (!node.children) {
    return properties;
  }

  for (const child of node.children) {
    // Look for TEXT nodes as property indicators
    if (child.type === 'TEXT') {
      const propName = sanitizePropertyName(child.name);
      
      if (propName && !seenNames.has(propName) && !isGenericName(propName)) {
        seenNames.add(propName);
        properties.push({
          name: propName,
          type: inferTypeFromName(propName),
          optional: isOptionalProperty(child.name)
        });
      }
    }
    
    // Look for nested structures
    if (child.type === 'FRAME' || child.type === 'GROUP') {
      const nestedProps = extractProperties(child);
      for (const prop of nestedProps) {
        if (!seenNames.has(prop.name)) {
          seenNames.add(prop.name);
          properties.push(prop);
        }
      }
    }
  }

  // Add common properties if not found
  if (!seenNames.has('id')) {
    properties.unshift({ name: 'id', type: 'string' });
  }

  return properties;
}

/**
 * Sanitize model name for TypeSpec
 */
function sanitizeModelName(name: string): string {
  // Remove special characters and spaces
  let sanitized = name.replace(/[^a-zA-Z0-9]/g, '');
  
  // Capitalize first letter
  sanitized = sanitized.charAt(0).toUpperCase() + sanitized.slice(1);
  
  // Remove common suffixes
  sanitized = sanitized.replace(/Card$|Component$|Container$|Wrapper$/, '');
  
  return sanitized || 'Model';
}

/**
 * Sanitize property name for TypeSpec
 */
function sanitizePropertyName(name: string): string {
  // Convert to camelCase
  let sanitized = name
    .replace(/[^a-zA-Z0-9\s]/g, '')
    .replace(/\s+(.)/g, (_, c) => c.toUpperCase())
    .replace(/\s/g, '');
  
  // Lowercase first letter
  sanitized = sanitized.charAt(0).toLowerCase() + sanitized.slice(1);
  
  return sanitized;
}

/**
 * Check if a name is too generic to be useful
 */
function isGenericName(name: string): boolean {
  const genericNames = [
    'frame', 'group', 'rectangle', 'text', 'layer', 'component',
    'container', 'wrapper', 'box', 'div', 'element', 'item'
  ];
  
  return genericNames.includes(name.toLowerCase());
}

/**
 * Check if property should be optional based on naming convention
 */
function isOptionalProperty(name: string): boolean {
  return name.includes('?') || name.toLowerCase().includes('optional');
}

/**
 * Infer TypeScript type from property name
 */
function inferTypeFromName(name: string): string {
  const lowerName = name.toLowerCase();
  
  // Number patterns
  if (
    lowerName.includes('price') ||
    lowerName.includes('cost') ||
    lowerName.includes('amount') ||
    lowerName.includes('quantity') ||
    lowerName.includes('count') ||
    lowerName.includes('number') ||
    lowerName.endsWith('id') && !lowerName.includes('uuid')
  ) {
    return 'number';
  }
  
  // Boolean patterns
  if (
    lowerName.startsWith('is') ||
    lowerName.startsWith('has') ||
    lowerName.startsWith('should') ||
    lowerName.includes('enabled') ||
    lowerName.includes('active')
  ) {
    return 'boolean';
  }
  
  // Date patterns
  if (
    lowerName.includes('date') ||
    lowerName.includes('time') ||
    lowerName.endsWith('at')
  ) {
    return 'utcDateTime';
  }
  
  // URL patterns
  if (
    lowerName.includes('url') ||
    lowerName.includes('link') ||
    lowerName.includes('image') && lowerName.includes('url')
  ) {
    return 'url';
  }
  
  // Array patterns
  if (
    lowerName.endsWith('s') ||
    lowerName.includes('list') ||
    lowerName.includes('array')
  ) {
    return 'string[]';
  }
  
  // Default to string
  return 'string';
}

/**
 * Generate REST operations for models
 */
function generateOperations(models: TypeSpecModel[]): string[] {
  const operations: string[] = [];

  for (const model of models) {
    const resourceName = model.name.toLowerCase() + 's';
    
    operations.push(
      `@route("/${resourceName}")`,
      `namespace ${model.name}Operations {`,
      `  @get op list(): ${model.name}[];`,
      `  @get op get(@path id: string): ${model.name};`,
      `  @post op create(@body item: ${model.name}): ${model.name};`,
      `  @put op update(@path id: string, @body item: ${model.name}): ${model.name};`,
      `  @delete op delete(@path id: string): void;`,
      `}`
    );
  }

  return operations;
}

/**
 * Generate complete TypeSpec code
 */
function generateTypeSpecCode(
  fileName: string,
  models: TypeSpecModel[],
  operations: string[]
): string {
  const header = [
    `// Generated from Figma design: ${fileName}`,
    `// Generated at: ${new Date().toISOString()}`,
    ``,
    `import "@typespec/http";`,
    `import "@typespec/rest";`,
    `import "@typespec/openapi3";`,
    ``,
    `using TypeSpec.Http;`,
    `using TypeSpec.Rest;`,
    ``,
    `@service({`,
    `  title: "${fileName} API",`,
    `})`,
    `@server("https://api.example.com", "Production server")`,
    `namespace FigmaGeneratedAPI;`,
    ``
  ];

  const modelDefinitions = models.map(model => {
    const props = model.properties.map(prop => {
      const optional = prop.optional ? '?' : '';
      return `  ${prop.name}${optional}: ${prop.type};`;
    });

    return [
      `/**`,
      ` * ${model.name} model`,
      ` * Generated from Figma component`,
      ` */`,
      `model ${model.name} {`,
      ...props,
      `}`,
      ``
    ].join('\n');
  });

  const code = [
    ...header,
    ...modelDefinitions,
    `// REST Operations`,
    ``,
    ...operations
  ].join('\n');

  return code;
}
