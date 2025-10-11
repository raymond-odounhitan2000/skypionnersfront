import React, { useState, useRef, useEffect } from 'react';
import ReactMarkdown from 'react-markdown';
import rehypeRaw from 'rehype-raw';
import { groqService } from '../services/groqService';

const Chatbot: React.FC = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<{ text: string; sender: 'user' | 'bot' }[]>([
    {
      text: "Hello! I'm an AI assistant. Ask me about air quality, or for help navigating the site.",
      sender: 'bot'
    }
  ]);
  const [inputValue, setInputValue] = useState('');
  const [isThinking, setIsThinking] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isThinking]);

  const toggleChat = () => {
    setIsOpen(!isOpen);
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setInputValue(e.target.value);
  };

  const handleSendMessage = async () => {
    if (inputValue.trim() === '' || isThinking) return;

    const query = inputValue;
    const userMessage = { text: query, sender: 'user' as 'user' };
    setMessages(prevMessages => [...prevMessages, userMessage]);
    setInputValue('');

    const siteNavigationKeywords = /find|where is|how to|navigate|page|section|dashboard|map|settings|favorites|learn|health/i;
    const airQualityKeywords = /air quality|pollution|aqi|pollutants|pollen|pm2\.5|pm10|o3|no2|so2|co|danger|health|smog|haze/i;

    let botResponseText: string | null = null;

    if (siteNavigationKeywords.test(query)) {
      if (/dashboard/i.test(query)) botResponseText = 'You can find the main **Dashboard** by clicking the first icon in the sidebar. It shows detailed data for your selected location.';
      else if (/map/i.test(query)) botResponseText = 'The interactive **Map** is available via the second link in the sidebar. It displays air quality data for various locations.';
      else if (/favorites/i.test(query)) botResponseText = 'Your **Favorite Locations** can be managed in the section with the star icon (⭐).';
      else if (/settings/i.test(query)) botResponseText = 'You can adjust your preferences on the **Settings** page, the last item in the sidebar.';
      else if (/health/i.test(query)) botResponseText = 'The **Health** section, marked with a heart icon (♡), allows you to manage health conditions for personalized advice.';
      else botResponseText = 'I can help you find things on the site. Try asking me, for example, _"where is the map?"_';
    } else if (airQualityKeywords.test(query)) {
      setIsThinking(true);
      botResponseText = await groqService.getDynamicChatResponse(query);
      setIsThinking(false);
    } else {
      botResponseText = 'My apologies, I can only answer questions related to air quality and site navigation. How can I help you with those topics?';
    }

    const botMessage = { text: botResponseText || "Sorry, I couldn't process that.", sender: 'bot' as 'bot' };
    setMessages(prevMessages => [...prevMessages, botMessage]);
  };

  return (
    <div className="fixed bottom-5 right-5 z-50">
      {isOpen && (
        <div className="w-96 h-[600px] bg-slate-800/80 backdrop-blur-xl rounded-2xl shadow-2xl flex flex-col border border-slate-700">
          <div className="flex-1 p-4 space-y-4 overflow-y-auto scrollbar-thin scrollbar-thumb-slate-600 scrollbar-track-slate-800">
            {messages.map((message, index) => (
              <div key={index} className={`flex ${message.sender === 'user' ? 'justify-end' : 'justify-start'}`}>
                <div className={`prose prose-invert prose-sm max-w-none rounded-2xl px-4 py-2 overflow-x-auto ${message.sender === 'user' ? 'bg-indigo-600 text-white' : 'bg-slate-700 text-slate-200'}`}>
                  <ReactMarkdown rehypePlugins={[rehypeRaw]}>{message.text}</ReactMarkdown>
                </div>
              </div>
            ))}
            {isThinking && (
              <div className="flex justify-start">
                <div className="max-w-xs px-4 py-3 rounded-2xl bg-slate-700 text-slate-200 flex items-center space-x-2">
                  <span className="w-2 h-2 bg-indigo-400 rounded-full animate-pulse [animation-delay:-0.3s]"></span>
                  <span className="w-2 h-2 bg-indigo-400 rounded-full animate-pulse [animation-delay:-0.15s]"></span>
                  <span className="w-2 h-2 bg-indigo-400 rounded-full animate-pulse"></span>
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>
          <div className="p-2 border-t border-slate-700">
            <div className="flex items-center bg-slate-700/50 rounded-lg">
              <input
                type="text"
                value={inputValue}
                onChange={handleInputChange}
                onKeyPress={(e) => e.key === 'Enter' && handleSendMessage()}
                placeholder="Ask about air quality..."
                className="flex-1 bg-transparent p-3 text-white placeholder-slate-400 focus:outline-none"
                disabled={isThinking}
              />
              <button onClick={handleSendMessage} className="p-3 text-indigo-400 hover:text-indigo-300 transition-colors disabled:opacity-50" disabled={isThinking}>
                <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" /></svg>
              </button>
            </div>
          </div>
        </div>
      )}
      <button onClick={toggleChat} className="w-16 h-16 bg-gradient-to-br from-indigo-500 to-purple-600 text-white rounded-full shadow-2xl flex items-center justify-center text-2xl hover:scale-110 transition-transform duration-200">
        {isOpen ? (
          <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
        ) : (
          <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" /></svg>
        )}
      </button>
    </div>
  );
};

export default Chatbot;
