import OpenAI from 'openai';

export interface DesignAnalysis {
  pageType: 'catalog' | 'cart' | 'profile' | 'dashboard' | 'form' | 'detail' | 'other';
  description: string;
  entities: Entity[];
  operations: Operation[];
  suggestedServiceName: string;
}

export interface Entity {
  name: string;
  description: string;
  properties: Property[];
}

export interface Property {
  name: string;
  type: 'string' | 'number' | 'boolean' | 'date' | 'url' | 'email' | 'array';
  description?: string;
  required: boolean;
}

export interface Operation {
  method: 'GET' | 'POST' | 'PUT' | 'DELETE' | 'PATCH';
  path: string;
  description: string;
  entity: string;
  parameters?: Parameter[];
}

export interface Parameter {
  name: string;
  in: 'query' | 'path' | 'body';
  type: string;
  description?: string;
}

export interface AIModelConfig {
  apiKey?: string;
  model: string;
  baseURL?: string; // For local models like Ollama
}

/**
 * Analyze Figma design using AI vision (supports OpenAI or local models like Ollama)
 */
export async function analyzeDesignWithAI(
  imageBase64: string,
  config: AIModelConfig
): Promise<DesignAnalysis> {
  // Default to Ollama if baseURL is provided but no API key
  const apiKey = config.apiKey || 'ollama'; // Ollama doesn't require a real key
  
  const openai = new OpenAI({ 
    apiKey,
    baseURL: config.baseURL || undefined // e.g., 'http://localhost:11434/v1' for Ollama
  });
  
  const prompt = `You are an expert API designer analyzing a UI design to generate a TypeSpec API specification.

Analyze this UI design image carefully and provide a detailed analysis in JSON format.

**IMPORTANT**: Even if the design is minimal, simple, or incomplete, you MUST identify at least one entity and create operations for it.

**Instructions**:
1. **Identify page type**: catalog, cart, profile, dashboard, form, detail, or other
2. **Extract data entities**: Look for any visual elements that represent data:
   - Cards/tiles → Product, Item, Post, etc.
   - Forms/inputs → User, Profile, Settings, etc.
   - Lists/tables → Any collection of data
   - Headers/titles → Infer the domain (e.g., "Products" → Product entity)
   - Even placeholder text or mockup data counts!
3. **Define properties** for each entity:
   - Look at labels, headings, text fields
   - Common properties: id, name, title, description, price, date, image, status
   - Use reasonable defaults if properties aren't obvious
4. **Create API operations**:
   - Catalog/List pages → GET /items (with pagination, filtering)
   - Detail pages → GET /items/{id}
   - Forms → POST /items, PUT /items/{id}
   - Always include at least GET list and GET by ID operations
5. **Service name**: Use the domain from the design or default to a generic name

**CRITICAL**: If you cannot identify specific entities, create a generic "Item" entity with basic properties (id, name, description). DO NOT return an empty entities array.

**OUTPUT FORMAT**: Return ONLY a single valid JSON object. Do NOT wrap it in markdown code blocks. Do NOT include any explanatory text before or after the JSON. The response must start with { and end with }.

Return valid JSON matching this exact schema:
{
  "pageType": "catalog" | "cart" | "profile" | "dashboard" | "form" | "detail" | "other",
  "description": "Brief description of what this UI represents",
  "suggestedServiceName": "ServiceName",
  "entities": [
    {
      "name": "EntityName",
      "description": "What this entity represents",
      "properties": [
        {
          "name": "propertyName",
          "type": "string" | "number" | "boolean" | "date" | "url" | "email" | "array",
          "description": "Optional description",
          "required": true | false
        }
      ]
    }
  ],
  "operations": [
    {
      "method": "GET" | "POST" | "PUT" | "DELETE",
      "path": "/path",
      "description": "What this operation does",
      "entity": "EntityName",
      "parameters": [
        {
          "name": "paramName",
          "in": "query" | "path" | "body",
          "type": "string",
          "description": "Optional"
        }
      ]
    }
  ]
}`;

  const response = await openai.chat.completions.create({
    model: config.model,
    messages: [
      {
        role: 'user',
        content: [
          { type: 'text', text: prompt },
          {
            type: 'image_url',
            image_url: {
              url: imageBase64,
              detail: 'high'
            }
          }
        ]
      }
    ],
    response_format: { type: 'json_object' },
    max_tokens: 4096
  });

  const content = response.choices[0].message.content;
  if (!content) {
    throw new Error('No response from AI');
  }

  let analysis: DesignAnalysis;
  try {
    // Try to parse the JSON response
    analysis = JSON.parse(content) as DesignAnalysis;
  } catch (parseError) {
    console.error('Failed to parse AI response:', content);
    console.error('Parse error:', parseError);
    
    // Try to extract JSON from markdown code blocks if present
    const jsonMatch = content.match(/```(?:json)?\s*(\{[\s\S]*\})\s*```/);
    if (jsonMatch) {
      try {
        analysis = JSON.parse(jsonMatch[1]) as DesignAnalysis;
      } catch (e) {
        throw new Error(`AI returned invalid JSON even after extraction. Raw response: ${content.substring(0, 200)}...`);
      }
    } else {
      throw new Error(`AI returned invalid JSON. Raw response: ${content.substring(0, 200)}...`);
    }
  }
  
  // Validate and fix required fields
  if (!analysis.suggestedServiceName || analysis.suggestedServiceName.trim() === '') {
    analysis.suggestedServiceName = 'MyService'; // Default fallback
  }
  
  // If no entities identified, create a default one
  if (!analysis.entities || analysis.entities.length === 0) {
    console.warn('No entities identified by AI, creating default Item entity');
    analysis.entities = [{
      name: 'Item',
      description: 'A generic item in the system',
      properties: [
        { name: 'id', type: 'string', description: 'Unique identifier', required: true },
        { name: 'name', type: 'string', description: 'Item name', required: true },
        { name: 'description', type: 'string', description: 'Item description', required: false },
        { name: 'createdAt', type: 'date', description: 'Creation date', required: false }
      ]
    }];
  }
  
  // If no operations, create basic CRUD
  if (!analysis.operations || analysis.operations.length === 0) {
    console.warn('No operations identified, generating basic CRUD operations');
    const entityName = analysis.entities[0].name;
    analysis.operations = [
      {
        method: 'GET',
        path: `/${entityName.toLowerCase()}s`,
        description: `List all ${entityName}s`,
        entity: entityName
      },
      {
        method: 'GET',
        path: `/${entityName.toLowerCase()}s/{id}`,
        description: `Get a ${entityName} by ID`,
        entity: entityName,
        parameters: [{ name: 'id', in: 'path', type: 'string', description: 'Item ID' }]
      },
      {
        method: 'POST',
        path: `/${entityName.toLowerCase()}s`,
        description: `Create a new ${entityName}`,
        entity: entityName
      }
    ];
  }
  
  // Validate that all operations reference valid entities
  const validEntityNames = new Set(analysis.entities.map(e => e.name));
  const fallbackEntity = analysis.entities[0].name;
  
  for (const op of analysis.operations) {
    if (!op.entity || !validEntityNames.has(op.entity)) {
      console.warn(`Operation ${op.method} ${op.path} has invalid entity reference "${op.entity}", correcting to "${fallbackEntity}"`);
      op.entity = fallbackEntity;
    }
  }
  
  return analysis;
}
