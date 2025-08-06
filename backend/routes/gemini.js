const express = require('express');
const router = express.Router();

// Use node-fetch for older Node versions, or global fetch for newer versions
let fetch;
if (typeof globalThis.fetch === 'undefined') {
  fetch = require('node-fetch');
} else {
  fetch = globalThis.fetch;
}

// Chat with Gemini API
router.post('/chat', async (req, res) => {
  try {
    console.log('🤖 Gemini chat request received:', req.body);
    const { message, userContext } = req.body;
    
    if (!message) {
      return res.status(400).json({ error: 'Message is required' });
    }

    // Get Gemini API key from environment
    const GEMINI_API_KEY = process.env.GEMINI_API_KEY;
    console.log('🔑 Gemini API Key exists:', !!GEMINI_API_KEY);
    
    if (!GEMINI_API_KEY) {
      console.error('❌ GEMINI_API_KEY not found in environment variables');
      return res.status(500).json({ error: 'API configuration error' });
    }

    // Prepare context-aware prompt
    const systemPrompt = `You are RaktVeer, a helpful AI health assistant specialized in thalassemia, blood transfusions, and general health guidance. 

User Context:
- Name: ${userContext?.name || 'User'}
- Blood Group: ${userContext?.bloodGroup || 'Unknown'}
- Condition: ${userContext?.condition || 'General health inquiry'}
- Role: ${userContext?.role || 'patient'}

Guidelines:
- Provide accurate, helpful health information
- Focus on thalassemia management, blood transfusions, nutrition, and wellness
- Always remind users to consult healthcare providers for medical decisions
- Be empathetic and supportive
- Keep responses concise but informative
- Use simple, easy-to-understand language

User Question: ${message}

Please provide a helpful, accurate response:`;

    console.log('📤 Calling Gemini API...');

    // Call Google Gemini API
    const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${GEMINI_API_KEY}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        contents: [{
          parts: [{
            text: systemPrompt
          }]
        }],
        generationConfig: {
          temperature: 0.7,
          topK: 40,
          topP: 0.95,
          maxOutputTokens: 1024,
        },
        safetySettings: [
          {
            category: "HARM_CATEGORY_HARASSMENT",
            threshold: "BLOCK_MEDIUM_AND_ABOVE"
          },
          {
            category: "HARM_CATEGORY_HATE_SPEECH",
            threshold: "BLOCK_MEDIUM_AND_ABOVE"
          },
          {
            category: "HARM_CATEGORY_SEXUALLY_EXPLICIT",
            threshold: "BLOCK_MEDIUM_AND_ABOVE"
          },
          {
            category: "HARM_CATEGORY_DANGEROUS_CONTENT",
            threshold: "BLOCK_MEDIUM_AND_ABOVE"
          }
        ]
      })
    });

    console.log('📥 Gemini API response status:', response.status);
    const data = await response.json();
    console.log('📥 Gemini API response data:', JSON.stringify(data, null, 2));
    
    if (!response.ok) {
      console.error('❌ Gemini API error:', data);
      throw new Error(data.error?.message || `API returned ${response.status}: ${JSON.stringify(data)}`);
    }

    // Extract the response text
    const aiResponse = data.candidates?.[0]?.content?.parts?.[0]?.text;
    
    if (!aiResponse) {
      console.error('❌ No response text found in:', data);
      throw new Error('No response generated');
    }

    console.log('✅ Gemini response generated successfully');
    
    res.json({ 
      response: aiResponse,
      timestamp: new Date().toISOString()
    });
    
  } catch (error) {
    console.error('❌ Gemini chat error:', error.message);
    console.error('❌ Full error:', error);
    res.status(500).json({ 
      error: 'I apologize, but I\'m having trouble processing your request right now. Please try again in a moment.'
    });
  }
});

module.exports = router;
