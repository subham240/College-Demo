const twilio = require('twilio');

class TwilioService {
  constructor() {
    this.client = twilio(
      process.env.TWILIO_ACCOUNT_SID || 'your-account-sid',
      process.env.TWILIO_AUTH_TOKEN || 'your-auth-token'
    );
    this.phoneNumber = process.env.TWILIO_PHONE_NUMBER || '+1234567890';
  }

  // Make an outbound call
  async makeCall(to, script, options = {}) {
    try {
      const call = await this.client.calls.create({
        to: to,
        from: this.phoneNumber,
        twiml: this.generateTwiml(script, options),
        record: options.record || true,
        statusCallback: options.statusCallback || `${process.env.BASE_URL}/api/calls/status`,
        statusCallbackEvent: ['initiated', 'ringing', 'answered', 'completed']
      });

      return {
        callSid: call.sid,
        status: call.status,
        to: call.to,
        from: call.from,
        startTime: call.startTime
      };
    } catch (error) {
      console.error('Twilio call error:', error);
      throw new Error('Failed to make call');
    }
  }

  // Generate TwiML for the call
  generateTwiml(script, options = {}) {
    const twiml = new twilio.twiml.VoiceResponse();
    
    // Add greeting
    if (options.greeting) {
      twiml.say({
        voice: options.voice || 'alice',
        language: options.language || 'en-US'
      }, options.greeting);
    }

    // Add main script
    twiml.say({
      voice: options.voice || 'alice',
      language: options.language || 'en-US'
    }, script);

    // Add gathering for response
    const gather = twiml.gather({
      numDigits: 1,
      timeout: 10,
      action: '/api/calls/handle-response'
    });

    gather.say({
      voice: options.voice || 'alice',
      language: options.language || 'en-US'
    }, 'Press 1 for yes, 2 for no, or 0 to speak to a representative.');

    // Add fallback
    twiml.say({
      voice: options.voice || 'alice',
      language: options.language || 'en-US'
    }, 'Thank you for your time. Goodbye.');

    twiml.hangup();

    return twiml.toString();
  }

  // Send SMS
  async sendSMS(to, message, options = {}) {
    try {
      const sms = await this.client.messages.create({
        to: to,
        from: this.phoneNumber,
        body: message,
        statusCallback: options.statusCallback || `${process.env.BASE_URL}/api/sms/status`
      });

      return {
        messageSid: sms.sid,
        status: sms.status,
        to: sms.to,
        from: sms.from
      };
    } catch (error) {
      console.error('Twilio SMS error:', error);
      throw new Error('Failed to send SMS');
    }
  }

  // Send WhatsApp message
  async sendWhatsApp(to, message, options = {}) {
    try {
      const whatsapp = await this.client.messages.create({
        to: `whatsapp:${to}`,
        from: `whatsapp:${this.phoneNumber}`,
        body: message,
        statusCallback: options.statusCallback || `${process.env.BASE_URL}/api/whatsapp/status`
      });

      return {
        messageSid: whatsapp.sid,
        status: whatsapp.status,
        to: whatsapp.to,
        from: whatsapp.from
      };
    } catch (error) {
      console.error('Twilio WhatsApp error:', error);
      throw new Error('Failed to send WhatsApp message');
    }
  }

  // Get call details
  async getCallDetails(callSid) {
    try {
      const call = await this.client.calls(callSid).fetch();
      return {
        sid: call.sid,
        status: call.status,
        to: call.to,
        from: call.from,
        startTime: call.startTime,
        endTime: call.endTime,
        duration: call.duration,
        price: call.price,
        direction: call.direction
      };
    } catch (error) {
      console.error('Get call details error:', error);
      throw new Error('Failed to get call details');
    }
  }

  // Get call recordings
  async getCallRecordings(callSid) {
    try {
      const recordings = await this.client.recordings.list({
        callSid: callSid
      });

      return recordings.map(recording => ({
        sid: recording.sid,
        duration: recording.duration,
        status: recording.status,
        url: recording.uri
      }));
    } catch (error) {
      console.error('Get call recordings error:', error);
      throw new Error('Failed to get call recordings');
    }
  }

  // Download call recording
  async downloadRecording(recordingSid) {
    try {
      const recording = await this.client.recordings(recordingSid).fetch();
      return recording.uri;
    } catch (error) {
      console.error('Download recording error:', error);
      throw new Error('Failed to download recording');
    }
  }

  // Handle call status updates
  async handleCallStatus(callSid, status) {
    try {
      // Update call status in database
      // This would typically update the Interaction model
      console.log(`Call ${callSid} status updated to: ${status}`);
      return { success: true };
    } catch (error) {
      console.error('Handle call status error:', error);
      throw new Error('Failed to handle call status');
    }
  }

  // Schedule a call
  async scheduleCall(to, script, scheduledTime, options = {}) {
    try {
      // This would typically be handled by a job scheduler like Bull or Agenda
      // For now, we'll just return the call details
      return {
        to,
        script,
        scheduledTime,
        options,
        status: 'scheduled'
      };
    } catch (error) {
      console.error('Schedule call error:', error);
      throw new Error('Failed to schedule call');
    }
  }

  // Cancel a scheduled call
  async cancelCall(callSid) {
    try {
      const call = await this.client.calls(callSid).update({
        status: 'canceled'
      });

      return {
        callSid: call.sid,
        status: call.status
      };
    } catch (error) {
      console.error('Cancel call error:', error);
      throw new Error('Failed to cancel call');
    }
  }

  // Get account usage statistics
  async getUsageStats(startDate, endDate) {
    try {
      const usage = await this.client.usage.records.list({
        startDate: startDate,
        endDate: endDate
      });

      return usage.map(record => ({
        category: record.category,
        count: record.count,
        countUnit: record.countUnit,
        usage: record.usage,
        usageUnit: record.usageUnit,
        price: record.price,
        priceUnit: record.priceUnit
      }));
    } catch (error) {
      console.error('Get usage stats error:', error);
      throw new Error('Failed to get usage statistics');
    }
  }
}

module.exports = new TwilioService();
