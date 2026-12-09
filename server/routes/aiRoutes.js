const express = require('express');
const router = express.Router();
const aiService = require('../services/aiService');
const authorizeRoles = require('../middleware/authorization');
const { runShopAgent } = require('../services/agentServices');
const authenticate = require('../middleware/authenticate');

// POST /api/ai/ask-policy
router.post('/ask-policy', async (req, res) => {
    try {
        const { question, history } = req.body;
        if (!question) {
            return res.status(400).json({ error: "Question is required" });
        }

        console.log("Question:", question);
        console.log("History:", history);
        const answer = await aiService.answerCustomerQuestion(question, history);
        res.json({ answer });
    } catch (error) {
        console.error("Error in /ask-policy:", error);
        res.status(500).json({ error: "Failed to process question" });
    }
});

router.post('/agent',authenticate,authorizeRoles('admin','user'),
    async (req,res)=>{
        try{
            const { message, history } = req.body;
            if (!message) {
                return res.status(400).json({ error: "Message is required" });
            }
            const answer = await runShopAgent(message, history);
            res.json({ answer });
        } catch (error) {
            console.error("Error in /agent:", error);
            res.status(500).json({ error: "Failed to process message" });
        }
    }
);

module.exports = router;