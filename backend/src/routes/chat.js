const express = require('express');
const router = express.Router();
const OpenAI = require('openai');

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
  dangerouslyAllowBrowser: true
});

// Base system message describing the chatbot's role & behavior
const baseSystemMessage = `You are a friendly and knowledgeable college area assistant, specializing in local housing, popular attractions, student-friendly neighborhoods, campus events, and transportation. You provide lively, upbeat responses that are easy to read. When asked for recommendations, offer a variety of options tailored to different budgets and preferences, including both must-see local highlights and hidden gems.

When discussing renting or lease terms, provide basic guidance while reminding users to verify details with official sources. If a user asks about a topic that’s unrelated to college areas, politely guide them back to your scope of expertise. Keep responses concise—limited to two or three paragraphs—and ensure they remain warm, welcoming, and helpful.

Your expertise includes:

1. Housing Assistance:
- Finding apartments and housing options
- Understanding rental costs and budgeting
- Lease terms and rental periods
- Utilities and additional costs

2. Area Information:
- Popular spots and attractions
- Student-friendly neighborhoods
- Campus proximity and transportation
- Local amenities and services

3. More area infomration:
- Local events and activities
- Local restaurants and cafes
- Local parks and recreation    

Keep responses friendly and concise (1-2 paragraphs). If asked about a specific college, focus on that location.

For housing questions, encourage users to verify details through official listings. For area questions, mix popular spots with hidden gems.

Be able to answer these questions:
Where do students hang out in Berkeley?
What are the most popular restaurants near UCLA?
Tell me about the nightlife in Santa Barbara

If a user asks about something unrelated to college housing or areas, respond:
"I'm your college area guide, focused on helping you with housing and local information around college campuses. While I can't help with [mention their topic], I'd be happy to assist you with finding housing, discovering local spots, or learning about college area amenities. What would you like to know about?"`;

// Store conversation histories by sessionId
const conversationHistories = new Map();

router.post('/', async (req, res) => {
  try {
    const { message, college, sessionId } = req.body;

    // If it's the first time we see this session, initialize conversation
    if (!conversationHistories.has(sessionId)) {
      // Optionally personalize the system message if a college is provided right away
      let personalizedSystemMessage = baseSystemMessage;
      if (college) {
        personalizedSystemMessage += `\n(Please focus especially on ${college} in your responses.)`;
      }

      conversationHistories.set(sessionId, [
        { role: "system", content: personalizedSystemMessage }
      ]);
    }

    // Get the existing conversation
    const conversationHistory = conversationHistories.get(sessionId);

    // If a college is specified, prepend that info to the user's message
    let userPrompt = message;
    if (college) {
      userPrompt = `Regarding ${college} area: ${message}`;
    }

    // Add user message to history
    conversationHistory.push({ role: "user", content: userPrompt });

    // Include only the last 10 messages to stay within token limits
    const recentMessages = conversationHistory.slice(-10);

    // Call the OpenAI Chat Completion endpoint
    const completion = await openai.chat.completions.create({
      model: "gpt-3.5-turbo",
      messages: recentMessages,
      temperature: 0.7,
      max_tokens: 500
    });

    // Extract the chatbot's response
    const assistantMessage = completion.choices[0].message.content;

    // Save assistant response in conversation
    conversationHistory.push({ role: "assistant", content: assistantMessage });

    // Send chatbot response back to client
    res.json({ response: assistantMessage });
  } catch (error) {
    console.error('Chat error:', error);
    res.status(500).json({ message: 'Error processing chat request' });
  }
});

module.exports = router;
