require("dotenv").config();
// Ensure compatibility: prefer GEMINI_API_KEY but fall back to existing GOOGLE_API_KEY
process.env.GOOGLE_API_KEY = process.env.GEMINI_API_KEY || process.env.GOOGLE_API_KEY;
const {createAgent} = require('langchain');
const { checkOrderStatusTool, searchProductsTool,getRefundPolicyTool } = require('../tools/shopTools');

const agent = createAgent(
    {
        model: 'google-genai:gemini-2.5-flash',
        tools: [checkOrderStatusTool, searchProductsTool, getRefundPolicyTool],
        systemPrompt:
        'You are a helpful customer support assistant for ShopMATE, an e-commerce platform. ' +
        'Use the available tools to answer questions about order status, product availability/recommendations, and refund/return policies. ' +
        'Always be polite and concise. ' +
        'If you cannot find the information, say so clearly.',
    }
);
async function runShopAgent(userMessage, history = []){
    const formattedHistory = Array.isArray(history)
        ? history
            .filter(msg => msg && typeof msg.content === 'string' && msg.content.trim())
            .slice(-10)
            .map(msg => ({
                role: msg.role === 'user' ? 'user' : 'assistant',
                content: msg.content
            }))
        : [];
    const result = await agent.invoke(
        {
            messages: [...formattedHistory, {role: 'user', content: userMessage}],
        }
    );
    return String(result.messages.at(-1).content);
}
module.exports = { runShopAgent };