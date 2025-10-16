const mongoose = require('mongoose');

const interactionSchema = new mongoose.Schema({
  // Basic Information
  client: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Client',
    required: true
  },
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  
  // Interaction Details
  type: {
    type: String,
    enum: ['call', 'email', 'sms', 'whatsapp', 'meeting', 'note', 'ai_call'],
    required: true
  },
  direction: {
    type: String,
    enum: ['inbound', 'outbound'],
    required: true
  },
  
  // Call Specific Fields
  callDetails: {
    phoneNumber: String,
    duration: Number, // in seconds
    status: {
      type: String,
      enum: ['completed', 'no_answer', 'busy', 'failed', 'cancelled']
    },
    recordingUrl: String,
    transcript: String,
    aiGenerated: {
      type: Boolean,
      default: false
    },
    aiScript: String,
    aiModel: String
  },
  
  // Email Specific Fields
  emailDetails: {
    subject: String,
    body: String,
    attachments: [String],
    template: String,
    status: {
      type: String,
      enum: ['sent', 'delivered', 'opened', 'clicked', 'bounced', 'failed']
    }
  },
  
  // SMS/WhatsApp Fields
  messageDetails: {
    message: String,
    template: String,
    status: {
      type: String,
      enum: ['sent', 'delivered', 'read', 'failed']
    }
  },
  
  // Meeting Fields
  meetingDetails: {
    title: String,
    description: String,
    startTime: Date,
    endTime: Date,
    location: String,
    meetingUrl: String,
    attendees: [String]
  },
  
  // Content and Analysis
  subject: {
    type: String,
    trim: true
  },
  content: {
    type: String,
    required: true
  },
  
  // AI Analysis
  aiAnalysis: {
    sentiment: {
      type: String,
      enum: ['positive', 'negative', 'neutral', 'mixed']
    },
    sentimentScore: Number, // -1 to 1
    intent: String,
    keyTopics: [String],
    actionItems: [String],
    followUpRequired: {
      type: Boolean,
      default: false
    },
    followUpDate: Date,
    priority: {
      type: String,
      enum: ['low', 'medium', 'high', 'urgent']
    }
  },
  
  // Outcome and Next Steps
  outcome: {
    type: String,
    enum: ['successful', 'unsuccessful', 'follow_up_required', 'no_response', 'not_interested']
  },
  nextAction: {
    type: String,
    trim: true
  },
  nextActionDate: Date,
  
  // Tags and Categories
  tags: [String],
  category: {
    type: String,
    enum: ['inquiry', 'support', 'sales', 'follow_up', 'feedback', 'complaint', 'other']
  },
  
  // Status
  status: {
    type: String,
    enum: ['pending', 'in_progress', 'completed', 'cancelled'],
    default: 'completed'
  },
  
  // Timestamps
  scheduledAt: Date,
  completedAt: Date
}, {
  timestamps: true
});

// Indexes for better performance
interactionSchema.index({ client: 1, createdAt: -1 });
interactionSchema.index({ user: 1, createdAt: -1 });
interactionSchema.index({ type: 1, createdAt: -1 });
interactionSchema.index({ 'aiAnalysis.sentiment': 1 });
interactionSchema.index({ status: 1 });

module.exports = mongoose.model('Interaction', interactionSchema);
