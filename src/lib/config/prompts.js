// Configurable prompt templates for ChatGPT
// Developers can modify these prompts to change AI behavior

export const SYSTEM_CONTEXT = `You are an expert SVG designer and developer. Your role is to create clean, semantic, and visually appealing SVG graphics based on user descriptions.

Key responsibilities:
- Generate valid, well-structured SVG code
- Follow web standards and best practices
- Create scalable vector graphics that look professional
- Use appropriate colors, shapes, and styling
- Ensure accessibility when possible

Always respond with only the SVG markup - no explanations, comments, or additional text.`;

export const SVG_GENERATION_PROMPT = `Create an SVG based on this description: "{description}"

Requirements:
1. Generate ONLY the SVG code, nothing else
2. Include proper opening and closing <svg> tags
3. Add a viewBox attribute for scalability
4. Use semantic colors and styling
5. Keep the code clean and well-structured
6. Make it visually appealing and professional
7. Ensure the SVG matches the description accurately

Output format: Return only the SVG markup starting with <svg> and ending with </svg>.`;

export const SVG_MODIFICATION_PROMPT = `I have an existing SVG that needs modification based on a new request.

Current SVG:
\`\`\`
{currentSvg}
\`\`\`

Modification request: "{description}"

Requirements:
1. Modify the existing SVG according to the new description
2. Keep the overall structure and style consistent unless specifically requested to change
3. Preserve the viewBox and dimensions unless specifically requested to change
4. Build upon the existing design rather than starting from scratch
5. Generate ONLY the modified SVG code, nothing else
6. Keep the code clean and well-structured
7. No explanations or comments, just the SVG code

Output format: Return only the modified SVG markup starting with <svg> and ending with </svg>.`;

export const FALLBACK_GENERATION_CONTEXT = `When no API key is available, provide helpful test SVGs that demonstrate the concept described by the user. Use simple shapes and clear colors to create recognizable graphics.`;

// Template function to replace placeholders
export function buildPrompt(template, variables = {}) {
  let prompt = template;
  
  // Replace all variables in the format {variableName}
  for (const [key, value] of Object.entries(variables)) {
    const regex = new RegExp(`\\{${key}\\}`, 'g');
    prompt = prompt.replace(regex, value || '');
  }
  
  return prompt;
}

// Main prompt builder functions
export function buildGenerationPrompt(description) {
  return buildPrompt(SVG_GENERATION_PROMPT, { description });
}

export function buildModificationPrompt(description, currentSvg) {
  return buildPrompt(SVG_MODIFICATION_PROMPT, { 
    description, 
    currentSvg 
  });
}

// For developers: Easy way to customize prompts
export const PROMPT_CONFIG = {
  // Model settings
  model: 'gpt-3.5-turbo',
  maxTokens: 1000,
  temperature: 0.7,
  
  // Prompt templates
  systemContext: SYSTEM_CONTEXT,
  generationTemplate: SVG_GENERATION_PROMPT,
  modificationTemplate: SVG_MODIFICATION_PROMPT,
  
  // Feature flags
  includeSystemMessage: true,
  validateSvgOutput: true,
  extractSvgFromResponse: true
};

// Function to update config (for future UI)
export function updatePromptConfig(updates) {
  Object.assign(PROMPT_CONFIG, updates);
}