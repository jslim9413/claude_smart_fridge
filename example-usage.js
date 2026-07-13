// Example: How to use OpenRouter API safely
require('dotenv').config();
const config = require('./config');

// Validate environment variables on startup
config.validateEnv();

// Now you can safely use the API key
const openrouterApiKey = config.openrouter.apiKey;
const model = config.openrouter.model;

console.log(`Using model: ${model}`);
console.log(`API Key configured: ${openrouterApiKey ? '✓' : '✗'}`);

// Example API call (pseudocode)
/*
async function callOpenRouter(prompt) {
  const response = await fetch(config.openrouter.baseUrl + '/chat/completions', {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${openrouterApiKey}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      model: config.openrouter.model,
      messages: [{ role: 'user', content: prompt }],
    }),
  });

  return response.json();
}
*/
