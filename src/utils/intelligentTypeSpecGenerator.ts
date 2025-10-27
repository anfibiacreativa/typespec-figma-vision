import { DesignAnalysis, Entity, Operation } from './aiVisionAnalyzer';

/**
 * Generate TypeSpec code from AI vision analysis
 */
export function generateTypeSpecFromAnalysis(analysis: DesignAnalysis): string {
  const { suggestedServiceName, description, entities, operations } = analysis;
  
  let typespec = `// Generated from Figma design using AI vision analysis
// ${description}

import "@typespec/http";
import "@typespec/openapi3";
import "typespec-mcp-server-js";

using TypeSpec.Http;
using MCP;

@service({
  title: "${suggestedServiceName} API",
})
@server("https://api.example.com", "Production server")
namespace ${suggestedServiceName};

`;

  // Generate models
  for (const entity of entities) {
    typespec += generateModel(entity);
    typespec += '\n';
  }

  // Generate operations grouped by entity
  const operationsByEntity = groupOperationsByEntity(operations);
  
  for (const [entityName, ops] of Object.entries(operationsByEntity)) {
    typespec += generateOperations(entityName, ops);
    typespec += '\n';
  }

  return typespec;
}

function generateModel(entity: Entity): string {
  let model = `/**\n * ${entity.description}\n */\nmodel ${entity.name} {\n`;
  
  for (const prop of entity.properties) {
    if (prop.description) {
      model += `  /** ${prop.description} */\n`;
    }
    
    const typespecType = mapTypeToTypeSpec(prop.type);
    const optional = prop.required ? '' : '?';
    model += `  ${prop.name}${optional}: ${typespecType};\n`;
  }
  
  model += '}\n';
  return model;
}

function mapTypeToTypeSpec(type: string): string {
  const typeMap: Record<string, string> = {
    'string': 'string',
    'number': 'float64',
    'boolean': 'boolean',
    'date': 'utcDateTime',
    'url': 'url',
    'email': 'string', // Could use pattern for validation
    'array': 'string[]' // Generic, should be more specific
  };
  
  return typeMap[type] || 'string';
}

function groupOperationsByEntity(operations: Operation[]): Record<string, Operation[]> {
  const grouped: Record<string, Operation[]> = {};
  
  for (const op of operations) {
    if (!grouped[op.entity]) {
      grouped[op.entity] = [];
    }
    grouped[op.entity].push(op);
  }
  
  return grouped;
}

function generateOperations(entityName: string, operations: Operation[]): string {
  const basePath = operations[0]?.path.split('/')[1] || entityName.toLowerCase();
  
  let ops = `@route("/${basePath}")\nnamespace ${entityName}Operations {\n`;
  
  for (const op of operations) {
    ops += `  /**\n   * ${op.description}\n   */\n`;
    
    const methodDecorator = `@${op.method.toLowerCase()}`;
    const opName = deriveOperationName(op);
    const params = generateParameters(op);
    const returnType = deriveReturnType(op, entityName);
    
    ops += `  ${methodDecorator} op ${opName}(${params}): ${returnType};\n\n`;
  }
  
  ops += '}\n';
  return ops;
}

function deriveOperationName(op: Operation): string {
  const methodMap: Record<string, string> = {
    'GET': op.path.includes('{id}') || op.path.includes(':id') ? 'get' : 'list',
    'POST': 'create',
    'PUT': 'update',
    'DELETE': 'delete',
    'PATCH': 'patch'
  };
  
  return methodMap[op.method] || 'execute';
}

function generateParameters(op: Operation): string {
  if (!op.parameters || op.parameters.length === 0) {
    return '';
  }
  
  const params = op.parameters.map(param => {
    const decorator = param.in === 'path' ? '@path' : param.in === 'query' ? '@query' : '@body';
    return `${decorator} ${param.name}: ${param.type}`;
  });
  
  return params.join(', ');
}

function deriveReturnType(op: Operation, entityName: string): string {
  if (op.method === 'DELETE') {
    return 'void';
  }
  
  if (op.method === 'GET' && !op.path.includes('{id}')) {
    // List operation
    return `${entityName}[]`;
  }
  
  return entityName;
}
