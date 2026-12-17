exports.handleChat = (req, res) => {
    const { message } = req.body;
    // Placeholder for chat processing logic
    res.json({ reply: `You said: ${message}` });
};