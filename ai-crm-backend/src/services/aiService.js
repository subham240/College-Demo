const OpenAI = require('openai');
const axios = require('axios');

class AIService {
  constructor() {
    this.openai = new OpenAI({
      apiKey: process.env.OPENAI_API_KEY || 'your-openai-api-key'
    });
  }

  // Text-to-Speech using OpenAI TTS
  async textToSpeech(text, voice = 'alloy', speed = 1.0) {
    try {
      const response = await this.openai.audio.speech.create({
        model: 'tts-1',
        voice: voice,
        input: text,
        speed: speed
      });

      return response;
    } catch (error) {
      console.error('Text-to-speech error:', error);
      throw new Error('Failed to generate speech');
    }
  }

  // Speech-to-Text using OpenAI Whisper
  async speechToText(audioBuffer, language = 'en') {
    try {
      const response = await this.openai.audio.transcriptions.create({
        model: 'whisper-1',
        file: audioBuffer,
        language: language
      });

      return response.text;
    } catch (error) {
      console.error('Speech-to-text error:', error);
      throw new Error('Failed to transcribe audio');
    }
  }

  // Generate AI response using GPT
  async generateResponse(prompt, context = '', model = 'gpt-3.5-turbo') {
    try {
      const response = await this.openai.chat.completions.create({
        model: model,
        messages: [
          {
            role: 'system',
            content: `You are an AI assistant for Vitam College CRM system. ${context}`
          },
          {
            role: 'user',
            content: prompt
          }
        ],
        max_tokens: 1000,
        temperature: 0.7
      });

      return response.choices[0].message.content;
    } catch (error) {
      console.error('AI response generation error:', error);
      throw new Error('Failed to generate AI response');
    }
  }

  // Analyze sentiment of text
  async analyzeSentiment(text) {
    try {
      const response = await this.openai.chat.completions.create({
        model: 'gpt-3.5-turbo',
        messages: [
          {
            role: 'system',
            content: 'Analyze the sentiment of the given text and return a JSON object with sentiment (positive, negative, neutral, mixed) and sentimentScore (-1 to 1).'
          },
          {
            role: 'user',
            content: `Analyze sentiment: "${text}"`
          }
        ],
        max_tokens: 100,
        temperature: 0.3
      });

      const result = JSON.parse(response.choices[0].message.content);
      return {
        sentiment: result.sentiment || 'neutral',
        sentimentScore: result.sentimentScore || 0
      };
    } catch (error) {
      console.error('Sentiment analysis error:', error);
      return {
        sentiment: 'neutral',
        sentimentScore: 0
      };
    }
  }

  // Extract key topics from conversation
  async extractTopics(text) {
    try {
      const response = await this.openai.chat.completions.create({
        model: 'gpt-3.5-turbo',
        messages: [
          {
            role: 'system',
            content: 'Extract key topics and action items from the given conversation text. Return a JSON object with topics array and actionItems array.'
          },
          {
            role: 'user',
            content: `Extract topics and action items: "${text}"`
          }
        ],
        max_tokens: 200,
        temperature: 0.3
      });

      const result = JSON.parse(response.choices[0].message.content);
      return {
        topics: result.topics || [],
        actionItems: result.actionItems || []
      };
    } catch (error) {
      console.error('Topic extraction error:', error);
      return {
        topics: [],
        actionItems: []
      };
    }
  }

  // Generate call script based on context
  async generateCallScript(context, clientInfo, scriptType = 'follow_up') {
    try {
      const prompt = `Generate a personalized call script for ${scriptType} based on the following context:

Client Information:
- Name: ${clientInfo.firstName} ${clientInfo.lastName}
- Status: ${clientInfo.status}
- Course: ${clientInfo.course || 'Not specified'}
- Last Contact: ${clientInfo.lastContactDate || 'Never'}

Context: ${context}

Generate a natural, conversational script that:
1. Greets the client appropriately
2. States the purpose of the call
3. Asks relevant questions
4. Handles potential objections
5. Ends with a clear next step

Keep it concise and professional.`;

      const response = await this.generateResponse(prompt, 'You are a professional call script generator for educational institutions.');
      return response;
    } catch (error) {
      console.error('Call script generation error:', error);
      throw new Error('Failed to generate call script');
    }
  }

  // Process conversation and extract insights
  async processConversation(transcript, clientInfo) {
    try {
      const [sentiment, topics] = await Promise.all([
        this.analyzeSentiment(transcript),
        this.extractTopics(transcript)
      ]);

      // Determine if follow-up is required
      const followUpRequired = this.determineFollowUpRequired(sentiment, topics, transcript);

      // Determine priority
      const priority = this.determinePriority(sentiment, topics, clientInfo);

      return {
        sentiment: sentiment.sentiment,
        sentimentScore: sentiment.sentimentScore,
        topics: topics.topics,
        actionItems: topics.actionItems,
        followUpRequired,
        priority,
        insights: this.generateInsights(sentiment, topics, transcript)
      };
    } catch (error) {
      console.error('Conversation processing error:', error);
      throw new Error('Failed to process conversation');
    }
  }

  // Helper method to determine if follow-up is required
  determineFollowUpRequired(sentiment, topics, transcript) {
    const negativeKeywords = ['problem', 'issue', 'complaint', 'unhappy', 'dissatisfied'];
    const followUpKeywords = ['call back', 'follow up', 'get back', 'contact again'];
    
    const text = transcript.toLowerCase();
    
    return (
      sentiment.sentiment === 'negative' ||
      negativeKeywords.some(keyword => text.includes(keyword)) ||
      followUpKeywords.some(keyword => text.includes(keyword))
    );
  }

  // Helper method to determine priority
  determinePriority(sentiment, topics, clientInfo) {
    if (sentiment.sentiment === 'negative' || clientInfo.priority === 'urgent') {
      return 'high';
    }
    if (topics.actionItems.length > 0 || clientInfo.priority === 'high') {
      return 'medium';
    }
    return 'low';
  }

  // Helper method to generate insights
  generateInsights(sentiment, topics, transcript) {
    const insights = [];
    
    if (sentiment.sentiment === 'positive') {
      insights.push('Client showed positive engagement');
    } else if (sentiment.sentiment === 'negative') {
      insights.push('Client expressed concerns or dissatisfaction');
    }
    
    if (topics.topics.length > 0) {
      insights.push(`Key topics discussed: ${topics.topics.join(', ')}`);
    }
    
    if (topics.actionItems.length > 0) {
      insights.push(`Action items identified: ${topics.actionItems.join(', ')}`);
    }
    
    return insights;
  }
}

module.exports = new AIService();
