const express = require('express');
const http = require('http');
const socketIo = require('socket.io');
const cors = require('cors');
const connectDB = require('./config/database');
require('dotenv').config();

const app = express();
const server = http.createServer(app);
const io = socketIo(server, {
  cors: {
    origin: ["http://localhost:3000", "http://localhost:3002", "http://localhost:3004"],
    methods: ["GET", "POST"],
    credentials: true
  }
});

connectDB();

app.use(cors());
app.use(express.json());

// Routes
app.use('/api/auth', require('./routes/auth'));
app.use('/api/chat', require('./routes/chat'));

// Socket.io for real-time chat
io.on('connection', (socket) => {
  console.log('User connected:', socket.id);

  socket.on('sendMessage', async (data) => {
    try {
      const { message, token } = data;
      let userId = 'guest';

      // Try to verify token, but allow guest access
      if (token && token !== 'guest') {
        try {
          const jwt = require('jsonwebtoken');
          const decoded = jwt.verify(token, process.env.JWT_SECRET);
          userId = decoded.id;
        } catch (tokenError) {
          console.log('Token verification failed, using guest mode');
        }
      }

      // Generate AI response
      const { generateResponse } = require('./services/openaiService');
      const aiResponse = await generateResponse(message);

      // Save to database only if authenticated user
      if (userId !== 'guest') {
        const Chat = require('./models/Chat');
        let chat = await Chat.findOne({ userId });
        if (!chat) {
          chat = new Chat({ userId, messages: [] });
        }
        chat.messages.push({ userMessage: message, aiResponse, timestamp: new Date() });
        await chat.save();
      }

      socket.emit('receiveMessage', { response: aiResponse });
    } catch (error) {
      console.error('Socket message error:', error);
      socket.emit('receiveMessage', { response: 'Sorry, I encountered an error. Please try again.' });
    }
  });

  socket.on('disconnect', () => {
    console.log('User disconnected:', socket.id);
  });
});

const PORT = process.env.PORT || 5000;
server.listen(PORT, () => console.log(`Server running on port ${PORT}`));
