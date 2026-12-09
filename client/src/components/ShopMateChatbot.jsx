import React from 'react';
import ChatBot from 'react-chatbotify';
import api from '../utils/api';

const ShopMateChatbot = () => {
    const historyRef = React.useRef([]);

    const fetchPolicyAnswer = async (params) => {
        try {
            const userQuestion = params.userInput;

            if (!userQuestion || userQuestion.trim().length === 0) {
                return 'Please ask a question about orders, products, or our refund/return policy.';
            }

            const recentHistory = historyRef.current.slice(-10);

            const response = await api.post('/ai/agent', {
                message: userQuestion,
                history: recentHistory,
            });

            const botAnswer = response.data.answer || 'I could not find an answer for that.';

            historyRef.current.push({ role: 'user', content: userQuestion });
            historyRef.current.push({ role: 'model', content: botAnswer });

            return botAnswer;
        } catch (error) {
            console.error('Chatbot API Error:', error);
            if (error.response?.status === 401) {
                return 'Please sign in to use the ShopMATE assistant.';
            }
            return "I apologize, I'm having trouble connecting right now. Please try again in a moment.";
        }
    };

    const flow = {
        start: {
            message:
                "Hi! I'm your ShopMATE AI Assistant. I can check order statuses, recommend products, or explain our return & refund policy.",
            options: [
                'What is your return policy?',
                'Check order ORD-1001',
                'Recommend wireless headphones',
            ],
            path: 'loop',
        },
        loop: {
            message: fetchPolicyAnswer,
            path: 'loop',
        },
    };

    const settings = {
        general: {
            primaryColor: '#4f46e5',
            secondaryColor: '#0f172a',
            fontFamily: 'Inter, system-ui, sans-serif',
            showFooter: false,
        },
        header: {
            title: 'ShopMATE Assistant',
            showAvatar: false,
        },
        chatInput: {
            enabledPlaceholderText: 'Ask about orders, products, or returns...',
        },
        tooltip: {
            mode: 'CLOSE',
            text: 'Need help? Ask ShopMATE AI!',
        },
    };

    const styles = {
        chatButtonStyle: {
            boxShadow: '0 10px 25px -5px rgba(79, 70, 229, 0.45)',
        },
        chatWindowStyle: {
            borderRadius: '16px',
            boxShadow: '0 20px 40px -12px rgba(15, 23, 42, 0.25)',
        },
    };

    return <ChatBot flow={flow} settings={settings} styles={styles} />;
};

export default ShopMateChatbot;
