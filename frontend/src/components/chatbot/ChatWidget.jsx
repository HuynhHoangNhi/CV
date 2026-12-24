
import React, { useState, useRef, useEffect } from 'react';
import {
  MessageCircle,
  X,
  Send,
  Bot,
  User,
  Minimize2
} from 'lucide-react';

export default function ChatWidget({
  user,
  webhookUrl
}) {
  const isHR = user?.role === 'admin';

  const [isOpen, setIsOpen] = useState(false);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);

  const [messages, setMessages] = useState([
    {
      role: 'assistant',
      content: isHR
        ? 'Xin chào HR! Tôi là trợ lý tuyển dụng AI. Tôi có thể giúp bạn tra cứu thông tin tuyển dụng và thống kê hồ sơ.'
        : 'Xin chào! Tôi là trợ lý nghề nghiệp AI. Bạn muốn tìm hiểu công việc hoặc nhận tư vấn ứng tuyển không?'
    }
  ]);

  const messagesEndRef = useRef(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({
      behavior: 'smooth'
    });
  }, [messages, loading]);

  const handleSend = async (e) => {
    e.preventDefault();

    const question = input.trim();

    if (!question || loading) return;

    if (!webhookUrl) {
      alert('Chưa cấu hình webhook chatbot!');
      return;
    }

    const userMessage = {
      role: 'user',
      content: question
    };

    setMessages(prev => [...prev, userMessage]);
    setInput('');
    setLoading(true);

    try {
      const response = await fetch(webhookUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json'
        },
        body: JSON.stringify({
          message: question,
          userEmail: user?.email || '',
          role: isHR ? 'admin' : 'candidate'
        })
      });

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
      }

      const data = await response.json();

      const answer =
        data.reply ||
        data.answer ||
        data.output ||
        data.message ||
        'AI chưa có câu trả lời.';

      setMessages(prev => [
        ...prev,
        {
          role: 'assistant',
          content: String(answer)
        }
      ]);

    } catch (error) {
      console.error('Chatbot error:', error);

      setMessages(prev => [
        ...prev,
        {
          role: 'assistant',
          content: 'Không thể kết nối chatbot. Vui lòng thử lại sau.'
        }
      ]);

    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      {/* CHAT BUTTON */}
      {!isOpen && (
        <button
          onClick={() => setIsOpen(true)}
          className="fixed bottom-6 right-6 z-50 w-14 h-14 rounded-full bg-blue-600 hover:bg-blue-700 text-white shadow-xl flex items-center justify-center transition-all hover:scale-105"
          title="Mở trợ lý AI"
        >
          <MessageCircle size={25} />
        </button>
      )}

      {/* CHAT WINDOW */}
      {isOpen && (
        <div className="fixed bottom-6 right-6 z-50 w-[350px] sm:w-[390px] h-[520px] max-h-[80vh] bg-white rounded-2xl shadow-2xl border border-slate-200 flex flex-col overflow-hidden">

          {/* HEADER */}
          <div className={`p-4 text-white flex items-center justify-between ${
            isHR ? 'bg-emerald-700' : 'bg-blue-700'
          }`}>
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-white/20 flex items-center justify-center">
                <Bot size={23} />
              </div>

              <div>
                <h3 className="font-bold text-sm">
                  {isHR ? 'HR Assistant' : 'Candidate Assistant'}
                </h3>
                <p className="text-xs text-white/80">
                  AI Recruitment Support
                </p>
              </div>
            </div>

            <button
              onClick={() => setIsOpen(false)}
              className="p-2 hover:bg-white/20 rounded-lg"
            >
              <Minimize2 size={19} />
            </button>
          </div>

          {/* MESSAGES */}
          <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-slate-50">

            {messages.map((msg, index) => (
              <div
                key={index}
                className={`flex gap-2 ${
                  msg.role === 'user'
                    ? 'justify-end'
                    : 'justify-start'
                }`}
              >
                {msg.role === 'assistant' && (
                  <div className="w-8 h-8 shrink-0 rounded-full bg-blue-100 text-blue-700 flex items-center justify-center">
                    <Bot size={17} />
                  </div>
                )}

                <div
                  className={`max-w-[80%] px-3 py-2.5 rounded-2xl text-sm whitespace-pre-wrap break-words ${
                    msg.role === 'user'
                      ? 'bg-blue-600 text-white rounded-br-sm'
                      : 'bg-white text-slate-700 border border-slate-200 rounded-bl-sm'
                  }`}
                >
                  {msg.content}
                </div>

                {msg.role === 'user' && (
                  <div className="w-8 h-8 shrink-0 rounded-full bg-slate-200 text-slate-600 flex items-center justify-center">
                    <User size={17} />
                  </div>
                )}
              </div>
            ))}

            {loading && (
              <div className="flex items-center gap-2 text-slate-500 text-xs">
                <Bot size={18} />
                AI đang suy nghĩ...
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>

          {/* INPUT */}
          <form
            onSubmit={handleSend}
            className="p-3 border-t border-slate-200 bg-white flex gap-2"
          >
            <input
              value={input}
              onChange={e => setInput(e.target.value)}
              placeholder="Nhập câu hỏi..."
              disabled={loading}
              className="flex-1 min-w-0 px-4 py-3 text-sm bg-slate-100 rounded-xl outline-none focus:ring-2 focus:ring-blue-300"
            />

            <button
              type="submit"
              disabled={!input.trim() || loading}
              className="w-11 h-11 shrink-0 rounded-xl bg-blue-600 hover:bg-blue-700 disabled:opacity-40 text-white flex items-center justify-center"
            >
              <Send size={18} />
            </button>
          </form>

        </div>
      )}
    </>
  );
}
