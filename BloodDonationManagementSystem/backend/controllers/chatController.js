const Chat = require('../models/Chat');
const { generateResponse } = require('../services/openaiService');

const sendMessage = async (req, res) => {
  try {
    const { message } = req.body;
    const userId = req.user.id;

    // Generate AI response
    const aiResponse = await generateResponse(message);

    // Save to database only if authenticated user
    if (userId !== 'guest') {
      let chat = await Chat.findOne({ userId });
      if (!chat) {
        chat = new Chat({ userId, messages: [] });
      }

      chat.messages.push({ userMessage: message, aiResponse, timestamp: new Date() });
      await chat.save();
    }

    res.json({ response: aiResponse });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
};

const getChatHistory = async (req, res) => {
  try {
    const userId = req.user.id;
    const chat = await Chat.findOne({ userId });
    res.json({ messages: chat ? chat.messages : [] });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
};

module.exports = { sendMessage, getChatHistory };
