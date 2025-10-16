const express = require('express');
const AIScript = require('../models/AIScript');
const aiService = require('../services/aiService');
const { authorize } = require('../middleware/auth');

const router = express.Router();

// Get all AI scripts
router.get('/scripts', async (req, res) => {
  try {
    const { page = 1, limit = 10, category, purpose, isActive = true } = req.query;

    const query = { isActive };
    if (category) query.category = category;
    if (purpose) query.purpose = purpose;

    const scripts = await AIScript.find(query)
      .populate('createdBy', 'name email')
      .sort({ createdAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit)
      .exec();

    const total = await AIScript.countDocuments(query);

    res.json({
      scripts,
      totalPages: Math.ceil(total / limit),
      currentPage: page,
      total
    });
  } catch (error) {
    console.error('Get AI scripts error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get script by ID
router.get('/scripts/:id', async (req, res) => {
  try {
    const script = await AIScript.findById(req.params.id)
      .populate('createdBy', 'name email');

    if (!script) {
      return res.status(404).json({ message: 'Script not found' });
    }

    res.json({ script });
  } catch (error) {
    console.error('Get script error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Create new AI script
router.post('/scripts', async (req, res) => {
  try {
    const scriptData = {
      ...req.body,
      createdBy: req.user._id
    };

    const script = new AIScript(scriptData);
    await script.save();

    await script.populate('createdBy', 'name email');

    res.status(201).json({
      message: 'Script created successfully',
      script
    });
  } catch (error) {
    console.error('Create script error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Update AI script
router.put('/scripts/:id', async (req, res) => {
  try {
    const script = await AIScript.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    ).populate('createdBy', 'name email');

    if (!script) {
      return res.status(404).json({ message: 'Script not found' });
    }

    res.json({
      message: 'Script updated successfully',
      script
    });
  } catch (error) {
    console.error('Update script error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Delete AI script
router.delete('/scripts/:id', async (req, res) => {
  try {
    const script = await AIScript.findByIdAndUpdate(
      req.params.id,
      { isActive: false },
      { new: true }
    );

    if (!script) {
      return res.status(404).json({ message: 'Script not found' });
    }

    res.json({ message: 'Script deleted successfully' });
  } catch (error) {
    console.error('Delete script error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Test AI script
router.post('/scripts/:id/test', async (req, res) => {
  try {
    const { testData } = req.body;
    const script = await AIScript.findById(req.params.id);

    if (!script) {
      return res.status(404).json({ message: 'Script not found' });
    }

    // Generate personalized script
    let personalizedScript = script.script;
    if (testData) {
      personalizedScript = script.script
        .replace(/\{firstName\}/g, testData.firstName || 'John')
        .replace(/\{lastName\}/g, testData.lastName || 'Doe')
        .replace(/\{course\}/g, testData.course || 'Computer Science')
        .replace(/\{batch\}/g, testData.batch || '2024');
    }

    // Generate speech audio
    const audioResponse = await aiService.textToSpeech(
      personalizedScript,
      script.voice,
      script.speed
    );

    res.json({
      message: 'Script test completed',
      script: personalizedScript,
      audioUrl: audioResponse.url || 'Audio generated successfully'
    });
  } catch (error) {
    console.error('Test script error:', error);
    res.status(500).json({ message: 'Failed to test script' });
  }
});

// Generate AI script
router.post('/generate-script', async (req, res) => {
  try {
    const { context, clientInfo, scriptType = 'follow_up' } = req.body;

    const script = await aiService.generateCallScript(context, clientInfo, scriptType);

    res.json({
      message: 'Script generated successfully',
      script
    });
  } catch (error) {
    console.error('Generate script error:', error);
    res.status(500).json({ message: 'Failed to generate script' });
  }
});

// Analyze text sentiment
router.post('/analyze-sentiment', async (req, res) => {
  try {
    const { text } = req.body;

    if (!text) {
      return res.status(400).json({ message: 'Text is required' });
    }

    const analysis = await aiService.analyzeSentiment(text);

    res.json({
      message: 'Sentiment analysis completed',
      analysis
    });
  } catch (error) {
    console.error('Analyze sentiment error:', error);
    res.status(500).json({ message: 'Failed to analyze sentiment' });
  }
});

// Extract topics from text
router.post('/extract-topics', async (req, res) => {
  try {
    const { text } = req.body;

    if (!text) {
      return res.status(400).json({ message: 'Text is required' });
    }

    const topics = await aiService.extractTopics(text);

    res.json({
      message: 'Topic extraction completed',
      topics
    });
  } catch (error) {
    console.error('Extract topics error:', error);
    res.status(500).json({ message: 'Failed to extract topics' });
  }
});

// Process conversation
router.post('/process-conversation', async (req, res) => {
  try {
    const { transcript, clientInfo } = req.body;

    if (!transcript) {
      return res.status(400).json({ message: 'Transcript is required' });
    }

    const analysis = await aiService.processConversation(transcript, clientInfo);

    res.json({
      message: 'Conversation processed successfully',
      analysis
    });
  } catch (error) {
    console.error('Process conversation error:', error);
    res.status(500).json({ message: 'Failed to process conversation' });
  }
});

// Generate text-to-speech
router.post('/text-to-speech', async (req, res) => {
  try {
    const { text, voice = 'alloy', speed = 1.0 } = req.body;

    if (!text) {
      return res.status(400).json({ message: 'Text is required' });
    }

    const audioResponse = await aiService.textToSpeech(text, voice, speed);

    res.json({
      message: 'Speech generated successfully',
      audioUrl: audioResponse.url || 'Audio generated successfully'
    });
  } catch (error) {
    console.error('Text-to-speech error:', error);
    res.status(500).json({ message: 'Failed to generate speech' });
  }
});

// Speech-to-text
router.post('/speech-to-text', async (req, res) => {
  try {
    const { audioBuffer, language = 'en' } = req.body;

    if (!audioBuffer) {
      return res.status(400).json({ message: 'Audio buffer is required' });
    }

    const transcript = await aiService.speechToText(audioBuffer, language);

    res.json({
      message: 'Speech transcribed successfully',
      transcript
    });
  } catch (error) {
    console.error('Speech-to-text error:', error);
    res.status(500).json({ message: 'Failed to transcribe speech' });
  }
});

// Get AI model status
router.get('/status', async (req, res) => {
  try {
    // Test AI service connectivity
    const testResponse = await aiService.generateResponse('Hello', 'Test message');
    
    res.json({
      status: 'operational',
      services: {
        openai: 'connected',
        textToSpeech: 'available',
        speechToText: 'available',
        sentimentAnalysis: 'available'
      },
      lastChecked: new Date().toISOString()
    });
  } catch (error) {
    console.error('AI status check error:', error);
    res.status(500).json({
      status: 'error',
      services: {
        openai: 'disconnected',
        textToSpeech: 'unavailable',
        speechToText: 'unavailable',
        sentimentAnalysis: 'unavailable'
      },
      error: error.message,
      lastChecked: new Date().toISOString()
    });
  }
});

// Get script analytics
router.get('/scripts/:id/analytics', async (req, res) => {
  try {
    const script = await AIScript.findById(req.params.id);

    if (!script) {
      return res.status(404).json({ message: 'Script not found' });
    }

    res.json({
      analytics: script.metrics,
      testResults: script.testResults
    });
  } catch (error) {
    console.error('Get script analytics error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
