import { useState, useRef, useEffect } from 'react';
import { X, Send, Loader, MessageSquare, FileText, Minimize2, Maximize2 } from 'lucide-react';
import { askAboutDocument } from '../../services/ai.service';
import './PDFViewer.css';

const PDFViewer = ({ material, onClose }) => {
    const [messages, setMessages] = useState([
        { role: 'ai', content: `Hi! I'm your AI assistant. I can help you understand "${material?.title || 'this document'}". Ask me anything about the content!`, provider: 'system' }
    ]);
    const [input, setInput] = useState('');
    const [loading, setLoading] = useState(false);
    const messagesEndRef = useRef(null);

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    };

    useEffect(() => {
        scrollToBottom();
    }, [messages]);

    const handleSend = async () => {
        if (!input.trim()) return;

        const userMsg = { role: 'user', content: input };
        setMessages(prev => [...prev, userMsg]);
        const currentInput = input;
        setInput('');
        setLoading(true);

        try {
            // Use the AI service which handles Gemini/DeepSeek/ChatGPT with fallback
            const result = await askAboutDocument(currentInput, material?.title || 'Document');

            setMessages(prev => [...prev, {
                role: 'ai',
                content: result.response,
                provider: result.provider
            }]);
        } catch (error) {
            console.error('AI Chat error:', error);
            setMessages(prev => [...prev, {
                role: 'ai',
                content: "I'm having trouble connecting to the AI service. Please check your API key in Settings.",
                provider: 'error'
            }]);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="pdf-viewer-overlay">
            <div className="pdf-viewer-container">
                <div className="pdf-viewer-header">
                    <div className="header-info">
                        <FileText size={20} />
                        <h3>{material?.title}</h3>
                    </div>
                    <button className="close-btn" onClick={onClose}>
                        <X size={24} />
                    </button>
                </div>

                <div className="pdf-viewer-content">
                    {/* PDF Preview Area */}
                    <div className="pdf-frame-container">
                        {material?.download_url ? (
                            <iframe
                                src={material.download_url}
                                title="PDF Viewer"
                                className="pdf-iframe"
                            />
                        ) : (
                            <div className="pdf-placeholder">
                                <FileText size={64} />
                                <p>Preview not available</p>
                                <p className="sub-text">{material?.filename}</p>
                            </div>
                        )}
                    </div>

                    {/* AI Chat Sidebar */}
                    <div className="ai-chat-sidebar">
                        <div className="chat-header">
                            <MessageSquare size={18} />
                            <span>🔮 Ask AI about this PDF</span>
                        </div>

                        <div className="chat-messages">
                            {messages.map((msg, idx) => (
                                <div key={idx} className={`chat-msg ${msg.role}`}>
                                    <div className="msg-bubble">{msg.content}</div>
                                </div>
                            ))}
                            {loading && (
                                <div className="chat-msg ai">
                                    <div className="msg-bubble loading">
                                        <Loader className="spin" size={16} /> Thinking...
                                    </div>
                                </div>
                            )}
                            <div ref={messagesEndRef} />
                        </div>

                        <div className="chat-input-area">
                            <input
                                type="text"
                                placeholder="Ask a question..."
                                value={input}
                                onChange={(e) => setInput(e.target.value)}
                                onKeyPress={(e) => e.key === 'Enter' && handleSend()}
                                disabled={loading}
                            />
                            <button onClick={handleSend} disabled={loading || !input.trim()}>
                                <Send size={18} />
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default PDFViewer;
