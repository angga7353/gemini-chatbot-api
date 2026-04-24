const form = document.getElementById('chat-form');
const input = document.getElementById('user-input');
const chatBox = document.getElementById('chat-box');

// Store conversation history for API calls
let conversation = [];

// Dark mode toggle
const darkModeBtn = document.createElement('button');
darkModeBtn.id = 'dark-mode-toggle';
darkModeBtn.textContent = '🌙';
document.querySelector('.container').insertBefore(darkModeBtn, document.getElementById('chat-box'));

darkModeBtn.addEventListener('click', () => {
  document.body.classList.toggle('dark-mode');
  darkModeBtn.textContent = document.body.classList.contains('dark-mode') ? '☀️' : '🌙';
});

form.addEventListener('submit', async function (e) {
  e.preventDefault();

  const userMessage = input.value.trim();
  if (!userMessage) return;

  // Add user message to chat and conversation history
  appendMessage('user', userMessage);
  conversation.push({ role: 'user', text: userMessage });
  input.value = '';

  // Show loading animation
  const thinkingMsg = appendLoadingAnimation();

  try {
    // Send POST request to backend
    const response = await fetch('/api/chat', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ conversation })
    });

    if (!response.ok) {
      throw new Error(`Server error: ${response.status}`);
    }

    const data = await response.json();

    // Remove loading animation and add bot response
    if (data.result) {
      thinkingMsg.remove();
      const formattedResult = formatResponse(data.result);
      appendMessage('bot', formattedResult);
      conversation.push({ role: 'model', text: data.result });
    } else {
      thinkingMsg.remove();
      appendMessage('bot', 'Sorry, no response received.');
    }
  } catch (error) {
    console.error('Error:', error);
    thinkingMsg.remove();
    appendMessage('bot', 'Failed to get response from server.');
  }
});

function formatResponse(text) {
  // Remove asterisks used for bold markdown
  let formatted = text.replace(/\*\*/g, '');
  
  // Convert bullet points with * to proper list items
  formatted = formatted.replace(/^\s*\*\s+/gm, '• ');
  
  // Clean up multiple asterisks
  formatted = formatted.replace(/\*+/g, '');
  
  // Clean up extra whitespace
  formatted = formatted.replace(/\n\s*\n/g, '\n\n');
  
  return formatted.trim();
}

function appendLoadingAnimation() {
  const msg = document.createElement('div');
  msg.classList.add('message', 'bot', 'loading');
  
  const dots = document.createElement('div');
  dots.className = 'loading-dots';
  dots.innerHTML = '<span></span><span></span><span></span>';
  
  msg.appendChild(dots);
  chatBox.appendChild(msg);
  chatBox.scrollTop = chatBox.scrollHeight;
  return msg;
}

function appendMessage(sender, text) {
  const msg = document.createElement('div');
  msg.classList.add('message', sender);
  msg.innerHTML = text.replace(/\n/g, '<br>');
  chatBox.appendChild(msg);
  chatBox.scrollTop = chatBox.scrollHeight;
  return msg;
}
