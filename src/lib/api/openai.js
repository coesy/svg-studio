import { svgCode, isLoading, error, addRevision } from '../stores/svgStore.js';
import { 
  PROMPT_CONFIG, 
  buildGenerationPrompt, 
  buildModificationPrompt 
} from '../config/prompts.js';

const OPENAI_API_URL = 'https://api.openai.com/v1/chat/completions';

// Test function for debugging
export function generateTestSVG(description) {
  console.log('Generating test SVG for:', description);
  
  const testSVGs = {
    'circle': '<svg width="200" height="200" viewBox="0 0 200 200" xmlns="http://www.w3.org/2000/svg"><circle cx="100" cy="100" r="80" fill="#3b82f6" stroke="#1d4ed8" stroke-width="4"/></svg>',
    'house': '<svg width="300" height="250" viewBox="0 0 300 250" xmlns="http://www.w3.org/2000/svg"><rect x="50" y="100" width="200" height="150" fill="#8B4513" stroke="#654321" stroke-width="2"/><polygon points="50,100 150,20 250,100" fill="#DC143C" stroke="#8B0000" stroke-width="2"/><rect x="90" y="150" width="40" height="60" fill="#654321"/><rect x="180" y="150" width="30" height="30" fill="#87CEEB" stroke="#4682B4" stroke-width="2"/></svg>',
    'star': '<svg width="200" height="200" viewBox="0 0 200 200" xmlns="http://www.w3.org/2000/svg"><polygon points="100,10 120,70 180,70 135,110 155,170 100,140 45,170 65,110 20,70 80,70" fill="#FFD700" stroke="#FFA500" stroke-width="2"/></svg>'
  };
  
  const lowerDesc = description.toLowerCase();
  let selectedSVG = testSVGs.circle; // default
  
  if (lowerDesc.includes('house') || lowerDesc.includes('building')) {
    selectedSVG = testSVGs.house;
  } else if (lowerDesc.includes('star')) {
    selectedSVG = testSVGs.star;
  } else if (lowerDesc.includes('circle')) {
    selectedSVG = testSVGs.circle;
  }
  
  console.log('Setting SVG code:', selectedSVG);
  svgCode.set(selectedSVG);
  addRevision(selectedSVG, description, true);
}

// Test function for SVG modifications when API key is not available
export function generateTestSVGModification(description, currentSvg) {
  console.log('Generating test SVG modification for:', description);
  console.log('Current SVG:', currentSvg);
  
  const lowerDesc = description.toLowerCase();
  let modifiedSVG = currentSvg;
  
  // Simple modifications based on keywords
  if (lowerDesc.includes('red') || lowerDesc.includes('change color to red')) {
    modifiedSVG = modifiedSVG.replace(/fill="[^"]*"/g, 'fill="red"');
  } else if (lowerDesc.includes('blue') || lowerDesc.includes('change color to blue')) {
    modifiedSVG = modifiedSVG.replace(/fill="[^"]*"/g, 'fill="blue"');
  } else if (lowerDesc.includes('green') || lowerDesc.includes('change color to green')) {
    modifiedSVG = modifiedSVG.replace(/fill="[^"]*"/g, 'fill="green"');
  } else if (lowerDesc.includes('bigger') || lowerDesc.includes('larger') || lowerDesc.includes('increase size')) {
    // Increase size by scaling
    modifiedSVG = modifiedSVG.replace(/r="([^"]*)"/g, (match, radius) => {
      const newRadius = Math.round(parseFloat(radius) * 1.3);
      return `r="${newRadius}"`;
    });
  } else if (lowerDesc.includes('smaller') || lowerDesc.includes('decrease size')) {
    // Decrease size by scaling
    modifiedSVG = modifiedSVG.replace(/r="([^"]*)"/g, (match, radius) => {
      const newRadius = Math.round(parseFloat(radius) * 0.7);
      return `r="${newRadius}"`;
    });
  } else {
    // Default: add a simple element or change existing one
    if (lowerDesc.includes('star') && !currentSvg.includes('polygon')) {
      modifiedSVG = modifiedSVG.replace('</svg>', '<polygon points="50,10 60,35 85,35 67,55 75,80 50,65 25,80 33,55 15,35 40,35" fill="gold" stroke="orange" stroke-width="1"/></svg>');
    } else if (lowerDesc.includes('border') || lowerDesc.includes('stroke')) {
      modifiedSVG = modifiedSVG.replace(/stroke-width="[^"]*"/g, 'stroke-width="3"');
      if (!modifiedSVG.includes('stroke=')) {
        modifiedSVG = modifiedSVG.replace(/fill="([^"]*)"/g, 'fill="$1" stroke="#333"');
      }
    }
  }
  
  console.log('Setting modified SVG code:', modifiedSVG);
  svgCode.set(modifiedSVG);
  addRevision(modifiedSVG, description, true);
}

export async function generateSVG(description, currentSvg = null) {
  console.log('generateSVG called with description:', description);
  console.log('Current SVG provided:', currentSvg ? 'Yes' : 'No');
  
  if (!description.trim()) {
    error.set('Please provide a description for your SVG');
    return;
  }

  // Get API key from environment or prompt user
  const apiKey = import.meta.env.VITE_OPENAI_API_KEY;
  console.log('API key found:', apiKey ? 'Yes' : 'No');
  
  if (!apiKey || apiKey === 'your-api-key-here') {
    console.log('No valid API key, falling back to test mode');
    error.set('OpenAI API key not found. Using test mode instead. Please add your real API key to .env file: VITE_OPENAI_API_KEY=your-actual-key');
    
    // Fallback to test generation (simple modification for existing SVG)
    if (currentSvg) {
      generateTestSVGModification(description, currentSvg);
    } else {
      generateTestSVG(description);
    }
    return;
  }

  isLoading.set(true);
  error.set('');

  let userPrompt;
  
  if (currentSvg && currentSvg.trim()) {
    // Iterative editing mode
    userPrompt = buildModificationPrompt(description, currentSvg);
  } else {
    // New SVG generation
    userPrompt = buildGenerationPrompt(description);
  }

  console.log('Generated prompt:', userPrompt);

  try {
    // Build messages array
    const messages = [];
    
    // Add system message if enabled
    if (PROMPT_CONFIG.includeSystemMessage) {
      messages.push({
        role: 'system',
        content: PROMPT_CONFIG.systemContext
      });
    }
    
    // Add user prompt
    messages.push({
      role: 'user',
      content: userPrompt
    });

    const response = await fetch(OPENAI_API_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${apiKey}`
      },
      body: JSON.stringify({
        model: PROMPT_CONFIG.model,
        messages: messages,
        max_tokens: PROMPT_CONFIG.maxTokens,
        temperature: PROMPT_CONFIG.temperature
      })
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(errorData.error?.message || `HTTP ${response.status}: ${response.statusText}`);
    }

    const data = await response.json();
    
    if (!data.choices || !data.choices[0] || !data.choices[0].message) {
      throw new Error('Invalid response format from OpenAI API');
    }

    let generatedSVG = data.choices[0].message.content.trim();
    
    // Clean up the response - extract SVG if it's wrapped in other text
    if (PROMPT_CONFIG.extractSvgFromResponse) {
      const svgMatch = generatedSVG.match(/<svg[\s\S]*?<\/svg>/i);
      if (svgMatch) {
        generatedSVG = svgMatch[0];
      }
    }
    
    // Validate that we have a proper SVG
    if (PROMPT_CONFIG.validateSvgOutput && !generatedSVG.toLowerCase().includes('<svg')) {
      throw new Error('Generated content does not appear to be valid SVG');
    }

    svgCode.set(generatedSVG);
    addRevision(generatedSVG, description, true);
  } catch (err) {
    console.error('Error generating SVG:', err);
    let errorMessage = 'Failed to generate SVG. ';
    
    if (err.message.includes('401')) {
      errorMessage += 'Invalid API key. Please check your OpenAI API key.';
    } else if (err.message.includes('429')) {
      errorMessage += 'Rate limit exceeded. Please try again later.';
    } else if (err.message.includes('network') || err.name === 'NetworkError') {
      errorMessage += 'Network error. Please check your internet connection.';
    } else {
      errorMessage += err.message || 'Unknown error occurred.';
    }
    
    error.set(errorMessage);
  } finally {
    isLoading.set(false);
  }
}