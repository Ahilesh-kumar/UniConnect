/**
 * AI Service - Triple Provider Support (Gemini Pro + DeepSeek Chat + ChatGPT)
 * 
 * Features:
 * - Switch between Gemini, DeepSeek, and ChatGPT
 * - Auto-fallback if one provider fails
 * - Persistent preference storage
 */

// API Configuration
const GEMINI_API_URL = 'https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-pro:generateContent';
const DEEPSEEK_API_URL = 'https://api.deepseek.com/v1/chat/completions';
const OPENAI_API_URL = 'https://api.openai.com/v1/chat/completions';

// Get API keys from environment or localStorage (for runtime config)
const getGeminiKey = () => import.meta.env.VITE_GEMINI_API_KEY || localStorage.getItem('gemini_api_key') || '';
const getDeepSeekKey = () => import.meta.env.VITE_DEEPSEEK_API_KEY || localStorage.getItem('deepseek_api_key') || '';
const getOpenAIKey = () => import.meta.env.VITE_OPENAI_API_KEY || localStorage.getItem('openai_api_key') || '';

// Get/Set preferred AI provider
export const getPreferredProvider = () => {
    return localStorage.getItem('ai_provider') || import.meta.env.VITE_DEFAULT_AI_PROVIDER || 'gemini';
};

export const setPreferredProvider = (provider) => {
    localStorage.setItem('ai_provider', provider);
};

// Save API keys to localStorage (for runtime config without .env)
export const saveApiKey = (provider, key) => {
    localStorage.setItem(`${provider}_api_key`, key);
};

// Check if API key is configured
export const isProviderConfigured = (provider) => {
    if (provider === 'gemini') return !!getGeminiKey();
    if (provider === 'deepseek') return !!getDeepSeekKey();
    if (provider === 'openai' || provider === 'chatgpt') return !!getOpenAIKey();
    return false;
};

// Get available providers (those with API keys)
export const getAvailableProviders = () => {
    const providers = [];
    if (isProviderConfigured('gemini')) providers.push({ id: 'gemini', name: 'Gemini Pro', icon: '✨' });
    if (isProviderConfigured('deepseek')) providers.push({ id: 'deepseek', name: 'DeepSeek', icon: '🔮' });
    if (isProviderConfigured('openai')) providers.push({ id: 'openai', name: 'ChatGPT', icon: '🤖' });
    return providers;
};

// All supported providers
export const ALL_PROVIDERS = [
    { id: 'gemini', name: 'Gemini Pro', icon: '✨', description: 'Google AI - Best for documents' },
    { id: 'deepseek', name: 'DeepSeek', icon: '🔮', description: 'Best for code & reasoning' },
    { id: 'openai', name: 'ChatGPT', icon: '🤖', description: 'OpenAI GPT-4o-mini' }
];

/**
 * Call Gemini API
 */
const callGemini = async (prompt, context = '') => {
    const apiKey = getGeminiKey();
    if (!apiKey) throw new Error('Gemini API key not configured');

    const response = await fetch(`${GEMINI_API_URL}?key=${apiKey}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
            contents: [{
                parts: [{
                    text: context ? `Context: ${context}\n\nQuestion: ${prompt}` : prompt
                }]
            }],
            generationConfig: {
                temperature: 0.7,
                maxOutputTokens: 2048
            }
        })
    });

    if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error?.message || 'Gemini API error');
    }

    const data = await response.json();
    return data.candidates?.[0]?.content?.parts?.[0]?.text || 'No response generated';
};

/**
 * Call DeepSeek API
 */
const callDeepSeek = async (prompt, context = '') => {
    const apiKey = getDeepSeekKey();
    if (!apiKey) throw new Error('DeepSeek API key not configured');

    const messages = [];
    if (context) {
        messages.push({ role: 'system', content: `Use this context to answer questions: ${context}` });
    }
    messages.push({ role: 'user', content: prompt });

    const response = await fetch(DEEPSEEK_API_URL, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${apiKey}`
        },
        body: JSON.stringify({
            model: 'deepseek-chat',
            messages,
            temperature: 0.7,
            max_tokens: 2048
        })
    });

    if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error?.message || 'DeepSeek API error');
    }

    const data = await response.json();
    return data.choices?.[0]?.message?.content || 'No response generated';
};

/**
 * Call OpenAI/ChatGPT API
 */
const callOpenAI = async (prompt, context = '') => {
    const apiKey = getOpenAIKey();
    if (!apiKey) throw new Error('OpenAI API key not configured');

    const messages = [];
    if (context) {
        messages.push({ role: 'system', content: `Use this context to answer questions: ${context}` });
    }
    messages.push({ role: 'user', content: prompt });

    const response = await fetch(OPENAI_API_URL, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${apiKey}`
        },
        body: JSON.stringify({
            model: 'gpt-4o-mini',
            messages,
            temperature: 0.7,
            max_tokens: 2048
        })
    });

    if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error?.message || 'OpenAI API error');
    }

    const data = await response.json();
    return data.choices?.[0]?.message?.content || 'No response generated';
};

/**
 * Main AI Chat Function
 * @param {string} prompt - User's question
 * @param {string} context - Optional context (e.g., document content)
 * @param {string} preferredProvider - 'gemini', 'deepseek', or 'openai' (optional)
 * @returns {Promise<{response: string, provider: string}>}
 */
export const askAI = async (prompt, context = '', preferredProvider = null) => {
    const provider = preferredProvider || getPreferredProvider();

    // Define provider call functions
    const providers = {
        gemini: { call: callGemini, configured: isProviderConfigured('gemini') },
        deepseek: { call: callDeepSeek, configured: isProviderConfigured('deepseek') },
        openai: { call: callOpenAI, configured: isProviderConfigured('openai') }
    };

    // Try preferred provider first
    if (providers[provider]?.configured) {
        try {
            const response = await providers[provider].call(prompt, context);
            return { response, provider };
        } catch (error) {
            console.warn(`${provider} failed:`, error.message);
        }
    }

    // Try fallback providers in order
    const fallbackOrder = ['gemini', 'deepseek', 'openai'].filter(p => p !== provider);

    for (const fallbackProvider of fallbackOrder) {
        if (providers[fallbackProvider]?.configured) {
            try {
                const response = await providers[fallbackProvider].call(prompt, context);
                return { response, provider: `${fallbackProvider} (fallback)` };
            } catch (error) {
                console.warn(`${fallbackProvider} fallback failed:`, error.message);
            }
        }
    }

    // No providers available - return demo response
    return {
        response: generateDemoResponse(prompt),
        provider: 'demo'
    };
};

/**
 * Generate demo response when no AI is available
 */
const generateDemoResponse = (prompt) => {
    const q = prompt.toLowerCase();

    if (q.includes('summary') || q.includes('summarize')) {
        return 'This document covers key concepts in the subject area. Main topics include introductions, core concepts, examples, and conclusions.';
    }
    if (q.includes('explain') || q.includes('what is')) {
        return 'Based on the context, this concept refers to a fundamental principle in the field. It involves understanding the core mechanisms and their applications.';
    }
    if (q.includes('example')) {
        return 'Here are some examples:\n1. Basic application of the concept\n2. Intermediate use case\n3. Advanced implementation';
    }
    if (q.includes('resume') || q.includes('job')) {
        return 'Key tips for your resume:\n• Quantify achievements with numbers\n• Use action verbs\n• Tailor to job requirements\n• Keep it to 1-2 pages';
    }

    return 'I can help you understand this topic! For more detailed AI responses, please configure your API key in Settings. Would you like me to explain a specific concept?';
};

/**
 * Specialized function for PDF/Document Q&A
 */
export const askAboutDocument = async (question, documentTitle, documentContent = '') => {
    const context = documentContent || `Document: ${documentTitle}`;
    return askAI(question, context);
};

/**
 * Specialized function for Interview Prep
 */
export const getInterviewQuestion = async (topic, difficulty = 'medium') => {
    const prompt = `Generate a ${difficulty} level interview question about ${topic}. Include the question and a brief hint for answering it.`;
    return askAI(prompt);
};

/**
 * Specialized function for Resume Enhancement
 */
export const enhanceResume = async (resumeData) => {
    const prompt = `Enhance this resume content professionally:
Name: ${resumeData.name}
Summary: ${resumeData.summary}
Experience: ${resumeData.experience?.map(e => `${e.title} at ${e.company}`).join(', ')}
Skills: ${resumeData.skills}

Provide:
1. An enhanced professional summary
2. Bullet points for each experience
3. 3-5 improvement suggestions`;

    return askAI(prompt);
};

/**
 * Specialized function for Document Summarization
 */
export const summarizeDocument = async (documentContent, maxLength = 200) => {
    const prompt = `Summarize the following document in ${maxLength} words or less. Focus on key points and main ideas:

${documentContent}

Provide:
1. A concise summary
2. Key takeaways (bullet points)
3. Main topics covered`;

    return askAI(prompt);
};

/**
 * Smart Q&A with context memory
 */
export const smartQA = async (question, context, previousQA = []) => {
    const historyContext = previousQA.map(qa => `Q: ${qa.q}\nA: ${qa.a}`).join('\n\n');
    const fullPrompt = `${historyContext ? `Previous conversation:\n${historyContext}\n\n` : ''}Context: ${context}\n\nNew Question: ${question}`;

    return askAI(fullPrompt);
};

export default { askAI, askAboutDocument, getInterviewQuestion, enhanceResume, summarizeDocument, smartQA };
