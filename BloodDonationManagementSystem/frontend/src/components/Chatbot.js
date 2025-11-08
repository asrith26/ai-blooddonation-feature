import React, { useState, useEffect, useRef } from 'react';
import SpeechRecognition, { useSpeechRecognition } from 'react-speech-recognition';
import io from 'socket.io-client';
import { speak, stopSpeaking } from '../utils/speechUtils';
import './Chatbot.css';

const socket = io('http://localhost:5000', {
  transports: ['websocket', 'polling']
});

const Chatbot = () => {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [isListening, setIsListening] = useState(false);
  const [token, setToken] = useState(localStorage.getItem('token') || 'guest');
  const messagesEndRef = useRef(null);

  const {
    transcript,
    listening,
    resetTranscript,
    browserSupportsSpeechRecognition
  } = useSpeechRecognition();

  useEffect(() => {
    socket.on('receiveMessage', (data) => {
      setMessages(prev => [...prev, { text: data.response, sender: 'bot' }]);
      speak(data.response);
    });

    return () => {
      socket.off('receiveMessage');
    };
  }, []);

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  const sendMessage = (message) => {
    if (message.trim()) {
      setMessages(prev => [...prev, { text: message, sender: 'user' }]);
      socket.emit('sendMessage', { message, token });
      setInput('');
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    sendMessage(input);
  };

  const startListening = () => {
    setIsListening(true);
    SpeechRecognition.startListening({ continuous: true });
  };

  const stopListening = () => {
    setIsListening(false);
    SpeechRecognition.stopListening();
    if (transcript) {
      sendMessage(transcript);
      resetTranscript();
    }
  };

  if (!browserSupportsSpeechRecognition) {
    return <span>Browser doesn't support speech recognition.</span>;
  }

  return (
    <div className="chatbot">
      <div className="chat-header">
        <h3>Blood Donation AI Assistant</h3>
      </div>
      <div className="chat-messages">
        {messages.map((msg, index) => (
          <div key={index} className={`message ${msg.sender}`}>
            {msg.text}
          </div>
        ))}
        <div ref={messagesEndRef} />
      </div>
      <form onSubmit={handleSubmit} className="chat-input">
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Type your message..."
        />
        <button type="submit">Send</button>
        <button
          type="button"
          onClick={isListening ? stopListening : startListening}
          className={isListening ? 'listening' : ''}
        >
          {isListening ? 'Stop' : 'Voice'}
        </button>
      </form>
      {listening && <p>Listening...</p>}
    </div>
  );
};

export default Chatbot;
