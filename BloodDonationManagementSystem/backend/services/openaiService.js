const OpenAI = require('openai');

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

const generateResponse = async (message) => {
  try {
    // Check if OpenAI API key is available
    if (!process.env.OPENAI_API_KEY) {
      console.log('OpenAI API key not found, using fallback responses');
      return getFallbackResponse(message);
    }

    const completion = await openai.chat.completions.create({
      model: "gpt-3.5-turbo",
      messages: [
        {
          role: "system",
          content: "You are an AI assistant for a blood donation management system. Help users with information about blood donation, eligibility, requirements, and general health advice related to blood donation. Be helpful, informative, and encouraging."
        },
        {
          role: "user",
          content: message
        }
      ],
      max_tokens: 150,
      temperature: 0.7,
    });

    return completion.choices[0].message.content.trim();
  } catch (error) {
    console.error('OpenAI API error:', error);
    return getFallbackResponse(message);
  }
};

const getFallbackResponse = (message) => {
  const lowerMessage = message.toLowerCase();

  if (lowerMessage.includes('hello') || lowerMessage.includes('hi')) {
    return "Hello! I'm your Blood Donation Assistant. I can help you with information about blood donation, eligibility requirements, and finding donation centers. What would you like to know?";
  }

  if (lowerMessage.includes('eligible') || lowerMessage.includes('requirements')) {
    return "To donate blood, you generally need to be 18+ years old, weigh at least 110 pounds, and be in good health. You should not have donated in the last 56 days. Please consult with a healthcare professional for your specific situation.";
  }

  if (lowerMessage.includes('how often') || lowerMessage.includes('frequency')) {
    return "Whole blood donors can donate every 56 days (about 8 weeks). Platelet donors can donate more frequently, up to 24 times per year. The exact frequency depends on your health and the type of donation.";
  }

  if (lowerMessage.includes('types') || lowerMessage.includes('what types')) {
    return "There are several types of blood donations: Whole blood (most common), Power Red (double red cells), Platelet donation, and Plasma donation. Each type helps save lives in different ways!";
  }

  if (lowerMessage.includes('first time') || lowerMessage.includes('first donation')) {
    return "Welcome! Your first blood donation is an important step. You'll go through a health screening, mini-physical, and blood test. The actual donation takes about 8-10 minutes for whole blood. Don't worry - our staff will guide you through every step!";
  }

  if (lowerMessage.includes('find') || lowerMessage.includes('location') || lowerMessage.includes('center')) {
    return "You can find blood donation centers through the Red Cross website, local hospitals, or blood bank locator services. Many communities also have mobile blood drives. I recommend calling ahead to confirm hours and requirements.";
  }

  if (lowerMessage.includes('prepare') || lowerMessage.includes('before')) {
    return "Before donating: Get plenty of sleep, eat a healthy meal, drink extra water, and avoid fatty foods. Bring ID, wear comfortable clothing, and let us know about any medications you're taking.";
  }

  if (lowerMessage.includes('after') || lowerMessage.includes('recovery')) {
    return "After donating: Rest for 10-15 minutes, then enjoy refreshments. Avoid strenuous activity for 24 hours, drink extra fluids, and don't smoke. Most people feel fine within a few hours!";
  }

  // Default response
  return "I'm here to help with blood donation information! I can answer questions about eligibility, donation procedures, finding centers, and preparation tips. What specific question do you have about blood donation?";
};

module.exports = { generateResponse };
