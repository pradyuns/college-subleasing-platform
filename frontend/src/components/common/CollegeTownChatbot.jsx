import React, { useState, useRef, useEffect } from 'react';
import {
  Box,
  Paper,
  TextField,
  IconButton,
  Typography,
  List,
  ListItem,
  ListItemText,
  Fab,
  Drawer,
  Avatar,
  Divider,
  CircularProgress,
  useTheme,
  useMediaQuery
} from '@mui/material';
import SendIcon from '@mui/icons-material/Send';
import ChatIcon from '@mui/icons-material/Chat';
import CloseIcon from '@mui/icons-material/Close';
import SmartToyIcon from '@mui/icons-material/SmartToy';
import PersonIcon from '@mui/icons-material/Person';
import HomeIcon from '@mui/icons-material/Home';

const CollegeTownChatbot = ({ selectedCollege }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [sessionId, setSessionId] = useState('');
  const messagesEndRef = useRef(null);
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));

  // Generate a session ID when the component mounts
  useEffect(() => {
    setSessionId(Math.random().toString(36).substring(7));
  }, []);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  // Initial greeting when chat opens
  useEffect(() => {
    if (isOpen && messages.length === 0) {
      const initialMessage = selectedCollege
        ? `Hi! I'm your housing assistant for ${selectedCollege}. I can help you find the perfect apartment, understand rental costs, and learn about the best areas to live. What would you like to know about housing near ${selectedCollege}?`
        : "Hi! I'm your college housing assistant. I can help you find the perfect apartment near any college, understand rental processes, and make informed housing decisions. What can I help you with today?";
      
      setMessages([{
        type: 'bot',
        text: initialMessage
      }]);
    }
  }, [isOpen, selectedCollege]);

  const handleSend = async () => {
    if (!input.trim()) return;

    const userMessage = input.trim();
    setInput('');
    setIsLoading(true);

    // Add user message to chat
    setMessages(prev => [...prev, {
      type: 'user',
      text: userMessage
    }]);

    try {
      const response = await fetch('http://localhost:3000/api/chat', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          message: userMessage,
          college: selectedCollege,
          sessionId: sessionId
        })
      });

      const data = await response.json();
      
      // Add bot response to chat
      setMessages(prev => [...prev, {
        type: 'bot',
        text: data.response
      }]);
    } catch (error) {
      console.error('Chat error:', error);
      setMessages(prev => [...prev, {
        type: 'bot',
        text: 'Sorry, I encountered an error. Please try again.'
      }]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <>
      {/* Chat button */}
      <Fab
        color="primary"
        aria-label="chat"
        onClick={() => setIsOpen(true)}
        sx={{
          position: 'fixed',
          bottom: 32,
          right: 32,
          width: 70,
          height: 70,
          '& .MuiSvgIcon-root': {
            fontSize: 32
          }
        }}
      >
        <ChatIcon />
      </Fab>

      {/* Chat drawer */}
      <Drawer
        anchor="right"
        open={isOpen}
        onClose={() => setIsOpen(false)}
        PaperProps={{
          sx: {
            width: isMobile ? '100%' : '550px',
            maxWidth: '100%'
          }
        }}
      >
        <Box sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
          {/* Chat header */}
          <Box sx={{ 
            p: 2.5, 
            backgroundColor: 'primary.main', 
            color: 'white',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between'
          }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
              <HomeIcon sx={{ fontSize: 30 }} />
              <Typography variant="h6">College Area Guide</Typography>
            </Box>
            <IconButton onClick={() => setIsOpen(false)} sx={{ color: 'white' }}>
              <CloseIcon />
            </IconButton>
          </Box>
          
          <Divider />

          {/* Messages area */}
          <Box sx={{ 
            flexGrow: 1, 
            p: 3, 
            overflowY: 'auto',
            backgroundColor: '#f8f9fa'
          }}>
            <List>
              {messages.map((message, index) => (
                <ListItem
                  key={index}
                  sx={{
                    justifyContent: message.type === 'user' ? 'flex-end' : 'flex-start',
                    mb: 2.5,
                    px: 1
                  }}
                >
                  <Box sx={{ 
                    display: 'flex', 
                    gap: 1.5,
                    flexDirection: message.type === 'user' ? 'row-reverse' : 'row',
                    alignItems: 'flex-start',
                    maxWidth: '90%'
                  }}>
                    <Avatar sx={{ 
                      bgcolor: message.type === 'user' ? 'primary.main' : 'secondary.main',
                      width: 40,
                      height: 40,
                      boxShadow: 1
                    }}>
                      {message.type === 'user' ? <PersonIcon /> : <HomeIcon />}
                    </Avatar>
                    <Paper sx={{ 
                      p: 2.5,
                      backgroundColor: message.type === 'user' ? 'primary.main' : 'white',
                      color: message.type === 'user' ? 'white' : 'text.primary',
                      borderRadius: 2.5,
                      boxShadow: 2,
                      '& ul': {
                        paddingLeft: '20px',
                        marginBottom: 0,
                        marginTop: '8px'
                      },
                      '& li': {
                        marginBottom: '4px'
                      }
                    }}>
                      <Typography 
                        variant="body1" 
                        sx={{ 
                          whiteSpace: 'pre-wrap',
                          lineHeight: 1.6,
                          fontSize: '0.95rem'
                        }}
                      >
                        {message.text}
                      </Typography>
                    </Paper>
                  </Box>
                </ListItem>
              ))}
              {isLoading && (
                <ListItem>
                  <Box sx={{ display: 'flex', gap: 1.5, alignItems: 'center' }}>
                    <Avatar sx={{ 
                      bgcolor: 'secondary.main',
                      width: 40,
                      height: 40,
                      boxShadow: 1
                    }}>
                      <HomeIcon />
                    </Avatar>
                    <CircularProgress size={24} />
                  </Box>
                </ListItem>
              )}
              <div ref={messagesEndRef} />
            </List>
          </Box>

          {/* Input area */}
          <Box sx={{ 
            p: 2.5, 
            backgroundColor: 'background.paper', 
            borderTop: 1, 
            borderColor: 'divider'
          }}>
            <TextField
              fullWidth
              variant="outlined"
              placeholder="Ask about housing, local spots, or things to do..."
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyPress={handleKeyPress}
              multiline
              maxRows={4}
              InputProps={{
                sx: { borderRadius: 2 },
                endAdornment: (
                  <IconButton 
                    onClick={handleSend}
                    disabled={!input.trim() || isLoading}
                    color="primary"
                    sx={{ ml: 1 }}
                  >
                    <SendIcon />
                  </IconButton>
                )
              }}
            />
          </Box>
        </Box>
      </Drawer>
    </>
  );
};

export default CollegeTownChatbot; 