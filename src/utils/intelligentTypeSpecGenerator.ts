import { DesignAnalysis, Entity, Operation } from './aiVisionAnalyzer';

/**
 * Generate TypeSpec code from AI vision analysis
 */
export function generateTypeSpecFromAnalysis(analysis: DesignAnalysis): string {
  const { suggestedServiceName, description, entities, operations } = analysis;
  
  let typespec = `// Generated from Figma design using AI vision analysis
// ${description}

import "typespec-mcp";
import "@typespec/http";

using MCP;
using Http;

@mcpServer(#{
  name: "${suggestedServiceName}",
  version: "1.0.0",
  instructions: "${description}",
})
@service(#{
  title: "${suggestedServiceName} API",
})
@server("http://localhost:3000", "Development server")
namespace ${suggestedServiceName};

`;

  // Generate models
  for (const entity of entities) {
    typespec += generateModel(entity);
    typespec += '\n';
  }

  // Generate operations grouped by entity
  const operationsByEntity = groupOperationsByEntity(operations, entities);
  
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

function groupOperationsByEntity(operations: Operation[], entities: Entity[]): Record<string, Operation[]> {
  const grouped: Record<string, Operation[]> = {};
  const validEntityNames = new Set(entities.map(e => e.name));
  const fallbackEntity = entities.length > 0 ? entities[0].name : 'Item';
  
  for (const op of operations) {
    // Validate that the operation references a valid entity
    let entityName = op.entity;
    if (!entityName || !validEntityNames.has(entityName)) {
      console.warn(`Operation ${op.method} ${op.path} references invalid entity "${op.entity}", using fallback "${fallbackEntity}"`);
      entityName = fallbackEntity;
    }
    
    if (!grouped[entityName]) {
      grouped[entityName] = [];
    }
    grouped[entityName].push(op);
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
    
    ops += `  @tool\n`;
    ops += `  ${methodDecorator} op ${opName}(${params}): ${returnType};\n\n`;
  }
  
  ops += '}\n';
  return ops;
}

function deriveOperationName(op: Operation): string {
  // Extract entity name from path (e.g., /products/{id} -> products)
  const pathParts = op.path.split('/').filter(p => p && !p.startsWith('{'));
  const entityPlural = pathParts[0] || op.entity.toLowerCase() + 's';
  
  // Convert plural to singular for operation name (simple heuristic)
  const entitySingular = entityPlural.endsWith('s') ? entityPlural.slice(0, -1) : entityPlural;
  const entityName = entitySingular.charAt(0).toUpperCase() + entitySingular.slice(1);
  
  const methodMap: Record<string, string> = {
    'GET': op.path.includes('{id}') || op.path.includes(':id') ? `get${entityName}` : `list${entityName}s`,
    'POST': `create${entityName}`,
    'PUT': `update${entityName}`,
    'DELETE': `delete${entityName}`,
    'PATCH': `patch${entityName}`
  };
  
  return methodMap[op.method] || 'execute';
}

function generateParameters(op: Operation): string {
  // For GET operations with {id}, ensure we have @path id parameter
  if (op.method.toUpperCase() === 'GET' && (op.path.includes('{id}') || op.path.includes(':id'))) {
    const hasIdParam = op.parameters?.some(p => p.name === 'id' && p.in === 'path');
    if (!hasIdParam) {
      // Default to string for id, but could be enhanced to detect numeric IDs
      return '@path id: string';
    }
  }
  
  // For POST/PUT/PATCH operations without explicit body parameters, add entity body param
  if (['POST', 'PUT', 'PATCH'].includes(op.method.toUpperCase())) {
    const hasBodyParam = op.parameters?.some(p => p.in === 'body');
    if (!hasBodyParam) {
      const pathParts = op.path.split('/').filter(p => p && !p.startsWith('{'));
      const entityPlural = pathParts[0] || op.entity.toLowerCase() + 's';
      const entitySingular = entityPlural.endsWith('s') ? entityPlural.slice(0, -1) : entityPlural;
      const entityName = entitySingular.charAt(0).toUpperCase() + entitySingular.slice(1);
      
      // Add path params if they exist, plus the body param
      const pathParams = op.parameters?.filter(p => p.in === 'path').map(param => {
        return `@path ${param.name}: ${mapTypeToTypeSpec(param.type)}`;
      }) || [];
      
      const bodyParam = `@body ${entitySingular}: ${entityName}`;
      return [...pathParams, bodyParam].join(', ');
    }
  }
  
  if (!op.parameters || op.parameters.length === 0) {
    return '';
  }
  
  // Separate parameters by location
  const pathParams = op.parameters.filter(p => p.in === 'path');
  const queryParams = op.parameters.filter(p => p.in === 'query');
  const bodyParams = op.parameters.filter(p => p.in === 'body');
  
  const params: string[] = [];
  
  // Add path parameters
  pathParams.forEach(param => {
    params.push(`@path ${param.name}: ${mapTypeToTypeSpec(param.type)}`);
  });
  
  // Add query parameters
  queryParams.forEach(param => {
    params.push(`@query ${param.name}: ${mapTypeToTypeSpec(param.type)}`);
  });
  
  // Handle body parameters - if multiple, use the entity model instead
  if (bodyParams.length > 0) {
    if (['POST', 'PUT', 'PATCH'].includes(op.method.toUpperCase())) {
      // For POST/PUT/PATCH, use the entity model as the body
      const pathParts = op.path.split('/').filter(p => p && !p.startsWith('{'));
      const entityPlural = pathParts[0] || op.entity.toLowerCase() + 's';
      const entitySingular = entityPlural.endsWith('s') ? entityPlural.slice(0, -1) : entityPlural;
      const entityName = entitySingular.charAt(0).toUpperCase() + entitySingular.slice(1);
      params.push(`@body ${entitySingular}: ${entityName}`);
    } else {
      // For other methods, shouldn't have body params, but handle gracefully
      bodyParams.forEach(param => {
        params.push(`@body ${param.name}: ${mapTypeToTypeSpec(param.type)}`);
      });
    }
  }
  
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
