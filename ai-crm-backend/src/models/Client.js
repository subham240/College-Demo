const mongoose = require('mongoose');

const clientSchema = new mongoose.Schema({
  // Basic Information
  firstName: {
    type: String,
    required: true,
    trim: true
  },
  lastName: {
    type: String,
    required: true,
    trim: true
  },
  email: {
    type: String,
    required: true,
    lowercase: true,
    trim: true
  },
  phone: {
    type: String,
    required: true,
    trim: true
  },
  alternatePhone: {
    type: String,
    trim: true
  },
  
  // Demographics
  dateOfBirth: {
    type: Date
  },
  gender: {
    type: String,
    enum: ['male', 'female', 'other', 'prefer_not_to_say']
  },
  
  // Address Information
  address: {
    street: String,
    city: String,
    state: String,
    zipCode: String,
    country: {
      type: String,
      default: 'India'
    }
  },
  
  // Educational Information (for Vitam College)
  studentId: {
    type: String,
    unique: true,
    sparse: true
  },
  course: {
    type: String,
    trim: true
  },
  batch: {
    type: String,
    trim: true
  },
  enrollmentDate: {
    type: Date
  },
  graduationDate: {
    type: Date
  },
  
  // Professional Information
  company: {
    type: String,
    trim: true
  },
  jobTitle: {
    type: String,
    trim: true
  },
  industry: {
    type: String,
    trim: true
  },
  
  // CRM Fields
  status: {
    type: String,
    enum: ['lead', 'prospect', 'student', 'alumni', 'inactive'],
    default: 'lead'
  },
  source: {
    type: String,
    enum: ['website', 'referral', 'social_media', 'advertisement', 'walk_in', 'phone', 'email', 'other'],
    default: 'website'
  },
  priority: {
    type: String,
    enum: ['low', 'medium', 'high', 'urgent'],
    default: 'medium'
  },
  
  // Communication Preferences
  preferredContactMethod: {
    type: String,
    enum: ['phone', 'email', 'sms', 'whatsapp'],
    default: 'phone'
  },
  preferredLanguage: {
    type: String,
    default: 'en'
  },
  timeZone: {
    type: String,
    default: 'Asia/Kolkata'
  },
  bestTimeToCall: {
    type: String,
    enum: ['morning', 'afternoon', 'evening', 'anytime'],
    default: 'anytime'
  },
  
  // Tags and Notes
  tags: [{
    type: String,
    trim: true
  }],
  notes: {
    type: String,
    trim: true
  },
  
  // Assignment
  assignedTo: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  
  // Engagement Tracking
  lastContactDate: {
    type: Date
  },
  nextFollowUpDate: {
    type: Date
  },
  totalInteractions: {
    type: Number,
    default: 0
  },
  
  // AI Calling Preferences
  aiCallingEnabled: {
    type: Boolean,
    default: true
  },
  aiCallingScript: {
    type: String,
    trim: true
  },
  aiCallingFrequency: {
    type: String,
    enum: ['daily', 'weekly', 'monthly', 'as_needed'],
    default: 'as_needed'
  },
  
  // Custom Fields (for flexibility)
  customFields: {
    type: Map,
    of: mongoose.Schema.Types.Mixed
  },
  
  // Status tracking
  isActive: {
    type: Boolean,
    default: true
  }
}, {
  timestamps: true
});

// Indexes for better performance
clientSchema.index({ email: 1 });
clientSchema.index({ phone: 1 });
clientSchema.index({ status: 1 });
clientSchema.index({ assignedTo: 1 });
clientSchema.index({ createdAt: -1 });

// Virtual for full name
clientSchema.virtual('fullName').get(function() {
  return `${this.firstName} ${this.lastName}`;
});

// Ensure virtual fields are serialized
clientSchema.set('toJSON', { virtuals: true });

module.exports = mongoose.model('Client', clientSchema);
