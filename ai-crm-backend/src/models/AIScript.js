const mongoose = require('mongoose');

const aiScriptSchema = new mongoose.Schema({
  // Basic Information
  name: {
    type: String,
    required: true,
    trim: true
  },
  description: {
    type: String,
    trim: true
  },
  
  // Script Content
  script: {
    type: String,
    required: true
  },
  
  // Configuration
  language: {
    type: String,
    default: 'en',
    required: true
  },
  voice: {
    type: String,
    default: 'alloy', // OpenAI voice options
    enum: ['alloy', 'echo', 'fable', 'onyx', 'nova', 'shimmer']
  },
  speed: {
    type: Number,
    default: 1.0,
    min: 0.25,
    max: 4.0
  },
  pitch: {
    type: Number,
    default: 1.0,
    min: 0.25,
    max: 4.0
  },
  
  // AI Model Configuration
  aiModel: {
    type: String,
    default: 'gpt-3.5-turbo',
    enum: ['gpt-3.5-turbo', 'gpt-4', 'gpt-4-turbo']
  },
  temperature: {
    type: Number,
    default: 0.7,
    min: 0,
    max: 2
  },
  maxTokens: {
    type: Number,
    default: 1000
  },
  
  // Script Type and Purpose
  category: {
    type: String,
    enum: ['welcome', 'follow_up', 'appointment_reminder', 'feedback_collection', 'information_sharing', 'custom'],
    required: true
  },
  purpose: {
    type: String,
    enum: ['lead_nurturing', 'appointment_confirmation', 'feedback_collection', 'information_dissemination', 'support', 'sales'],
    required: true
  },
  
  // Target Audience
  targetAudience: {
    type: String,
    enum: ['all', 'students', 'prospects', 'alumni', 'parents', 'custom']
  },
  clientStatus: [{
    type: String,
    enum: ['lead', 'prospect', 'student', 'alumni', 'inactive']
  }],
  
  // Script Variables
  variables: [{
    name: String,
    type: {
      type: String,
      enum: ['string', 'number', 'date', 'boolean']
    },
    required: Boolean,
    defaultValue: mongoose.Schema.Types.Mixed,
    description: String
  }],
  
  // Interaction Flow
  flow: {
    greeting: String,
    mainContent: String,
    questions: [{
      question: String,
      type: {
        type: String,
        enum: ['open', 'closed', 'multiple_choice']
      },
      options: [String],
      required: Boolean
    }],
    closing: String,
    fallback: String
  },
  
  // Response Handling
  responseHandling: {
    positiveResponse: String,
    negativeResponse: String,
    neutralResponse: String,
    noResponse: String,
    objectionHandling: [{
      objection: String,
      response: String
    }]
  },
  
  // Scheduling and Triggers
  triggers: [{
    type: {
      type: String,
      enum: ['time_based', 'event_based', 'manual']
    },
    condition: String,
    schedule: String // cron expression for time-based
  }],
  
  // Performance Metrics
  metrics: {
    totalCalls: {
      type: Number,
      default: 0
    },
    successfulCalls: {
      type: Number,
      default: 0
    },
    averageDuration: {
      type: Number,
      default: 0
    },
    successRate: {
      type: Number,
      default: 0
    },
    lastUsed: Date
  },
  
  // Status and Permissions
  isActive: {
    type: Boolean,
    default: true
  },
  isPublic: {
    type: Boolean,
    default: false
  },
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  
  // Version Control
  version: {
    type: String,
    default: '1.0.0'
  },
  parentScript: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'AIScript'
  },
  
  // Testing and Validation
  testResults: [{
    testDate: Date,
    success: Boolean,
    issues: [String],
    duration: Number,
    feedback: String
  }]
}, {
  timestamps: true
});

// Indexes
aiScriptSchema.index({ category: 1, purpose: 1 });
aiScriptSchema.index({ isActive: 1, isPublic: 1 });
aiScriptSchema.index({ createdBy: 1 });
aiScriptSchema.index({ 'metrics.lastUsed': -1 });

module.exports = mongoose.model('AIScript', aiScriptSchema);
