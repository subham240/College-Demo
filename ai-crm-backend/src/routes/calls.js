const express = require('express');
const twilio = require('twilio');
const Client = require('../models/Client');
const Interaction = require('../models/Interaction');
const AIScript = require('../models/AIScript');
const twilioService = require('../services/twilioService');
const aiService = require('../services/aiService');
const { authorize } = require('../middleware/auth');

const router = express.Router();

// Make an AI call
router.post('/ai-call', async (req, res) => {
  try {
    const { clientId, scriptId, customScript, options = {} } = req.body;

    // Get client information
    const client = await Client.findById(clientId);
    if (!client) {
      return res.status(404).json({ message: 'Client not found' });
    }

    // Check if AI calling is enabled for this client
    if (!client.aiCallingEnabled) {
      return res.status(400).json({ message: 'AI calling is disabled for this client' });
    }

    let script;
    let scriptData;

    if (scriptId) {
      // Use existing script
      scriptData = await AIScript.findById(scriptId);
      if (!scriptData) {
        return res.status(404).json({ message: 'Script not found' });
      }
      script = scriptData.script;
    } else if (customScript) {
      // Use custom script
      script = customScript;
    } else {
      // Generate script using AI
      script = await aiService.generateCallScript(
        'Follow-up call for student engagement',
        client,
        'follow_up'
      );
    }

    // Personalize script with client information
    const personalizedScript = script
      .replace(/\{firstName\}/g, client.firstName)
      .replace(/\{lastName\}/g, client.lastName)
      .replace(/\{course\}/g, client.course || 'your course')
      .replace(/\{batch\}/g, client.batch || 'your batch');

    // Make the call
    const callResult = await twilioService.makeCall(
      client.phone,
      personalizedScript,
      {
        voice: options.voice || 'alice',
        language: options.language || 'en-US',
        record: true,
        statusCallback: `${process.env.BASE_URL}/api/calls/status`
      }
    );

    // Create interaction record
    const interaction = new Interaction({
      client: clientId,
      user: req.user._id,
      type: 'ai_call',
      direction: 'outbound',
      content: personalizedScript,
      callDetails: {
        phoneNumber: client.phone,
        status: 'initiated',
        aiGenerated: true,
        aiScript: script,
        aiModel: 'gpt-3.5-turbo'
      },
      status: 'in_progress'
    });

    await interaction.save();

    // Update script metrics if using existing script
    if (scriptData) {
      scriptData.metrics.totalCalls += 1;
      scriptData.metrics.lastUsed = new Date();
      await scriptData.save();
    }

    res.json({
      message: 'AI call initiated successfully',
      callSid: callResult.callSid,
      interactionId: interaction._id,
      status: callResult.status
    });
  } catch (error) {
    console.error('AI call error:', error);
    res.status(500).json({ message: 'Failed to initiate AI call' });
  }
});

// Handle call status updates from Twilio
router.post('/status', async (req, res) => {
  try {
    const { CallSid, CallStatus, CallDuration, RecordingUrl } = req.body;

    // Find the interaction by call SID
    const interaction = await Interaction.findOne({
      'callDetails.phoneNumber': req.body.To,
      createdAt: { $gte: new Date(Date.now() - 24 * 60 * 60 * 1000) } // Within last 24 hours
    }).sort({ createdAt: -1 });

    if (interaction) {
      // Update interaction with call details
      interaction.callDetails.status = CallStatus;
      interaction.callDetails.duration = parseInt(CallDuration) || 0;
      interaction.callDetails.recordingUrl = RecordingUrl;

      if (CallStatus === 'completed') {
        interaction.status = 'completed';
        interaction.completedAt = new Date();
      }

      await interaction.save();

      // Update client's last contact date
      await Client.findByIdAndUpdate(interaction.client, {
        lastContactDate: new Date()
      });
    }

    res.status(200).send('OK');
  } catch (error) {
    console.error('Call status update error:', error);
    res.status(500).send('Error');
  }
});

// Handle call response from Twilio
router.post('/handle-response', async (req, res) => {
  try {
    const { Digits, CallSid } = req.body;

    // Find the interaction
    const interaction = await Interaction.findOne({
      'callDetails.phoneNumber': req.body.To,
      createdAt: { $gte: new Date(Date.now() - 24 * 60 * 60 * 1000) }
    }).sort({ createdAt: -1 });

    if (interaction) {
      // Process the response
      let response;
      if (Digits === '1') {
        response = 'Thank you for your positive response. We will follow up with you soon.';
      } else if (Digits === '2') {
        response = 'Thank you for your feedback. We will note your concerns and get back to you.';
      } else if (Digits === '0') {
        response = 'Please hold while we connect you to a representative.';
      } else {
        response = 'Thank you for your time. Goodbye.';
      }

      // Update interaction with response
      interaction.callDetails.response = response;
      await interaction.save();
    }

    const twiml = new twilio.twiml.VoiceResponse();
    twiml.say(response || 'Thank you for your time. Goodbye.');
    twiml.hangup();

    res.type('text/xml');
    res.send(twiml.toString());
  } catch (error) {
    console.error('Handle response error:', error);
    res.status(500).send('Error');
  }
});

// Process call recording and transcript
router.post('/process-recording/:interactionId', async (req, res) => {
  try {
    const { interactionId } = req.params;
    const { recordingUrl, transcript } = req.body;

    const interaction = await Interaction.findById(interactionId);
    if (!interaction) {
      return res.status(404).json({ message: 'Interaction not found' });
    }

    // Update interaction with recording and transcript
    interaction.callDetails.recordingUrl = recordingUrl;
    interaction.callDetails.transcript = transcript;

    // Process the conversation using AI
    const client = await Client.findById(interaction.client);
    const analysis = await aiService.processConversation(transcript, client);

    // Update interaction with AI analysis
    interaction.aiAnalysis = analysis;
    await interaction.save();

    res.json({
      message: 'Recording processed successfully',
      analysis
    });
  } catch (error) {
    console.error('Process recording error:', error);
    res.status(500).json({ message: 'Failed to process recording' });
  }
});

// Get call history
router.get('/history', async (req, res) => {
  try {
    const { page = 1, limit = 10, clientId, type = 'ai_call' } = req.query;

    const query = { type };
    if (clientId) {
      query.client = clientId;
    }

    const interactions = await Interaction.find(query)
      .populate('client', 'firstName lastName phone email')
      .populate('user', 'name email')
      .sort({ createdAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit)
      .exec();

    const total = await Interaction.countDocuments(query);

    res.json({
      interactions,
      totalPages: Math.ceil(total / limit),
      currentPage: page,
      total
    });
  } catch (error) {
    console.error('Get call history error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get call analytics
router.get('/analytics', async (req, res) => {
  try {
    const { startDate, endDate, clientId } = req.query;

    const matchQuery = { type: 'ai_call' };
    if (clientId) matchQuery.client = clientId;
    if (startDate && endDate) {
      matchQuery.createdAt = {
        $gte: new Date(startDate),
        $lte: new Date(endDate)
      };
    }

    const analytics = await Interaction.aggregate([
      { $match: matchQuery },
      {
        $group: {
          _id: null,
          totalCalls: { $sum: 1 },
          successfulCalls: {
            $sum: { $cond: [{ $eq: ['$callDetails.status', 'completed'] }, 1, 0] }
          },
          averageDuration: { $avg: '$callDetails.duration' },
          totalDuration: { $sum: '$callDetails.duration' },
          positiveSentiment: {
            $sum: { $cond: [{ $eq: ['$aiAnalysis.sentiment', 'positive'] }, 1, 0] }
          },
          negativeSentiment: {
            $sum: { $cond: [{ $eq: ['$aiAnalysis.sentiment', 'negative'] }, 1, 0] }
          },
          followUpRequired: {
            $sum: { $cond: ['$aiAnalysis.followUpRequired', 1, 0] }
          }
        }
      }
    ]);

    const result = analytics[0] || {
      totalCalls: 0,
      successfulCalls: 0,
      averageDuration: 0,
      totalDuration: 0,
      positiveSentiment: 0,
      negativeSentiment: 0,
      followUpRequired: 0
    };

    result.successRate = result.totalCalls > 0 ? 
      (result.successfulCalls / result.totalCalls) * 100 : 0;

    res.json({ analytics: result });
  } catch (error) {
    console.error('Get call analytics error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Schedule AI calls
router.post('/schedule', async (req, res) => {
  try {
    const { clientIds, scriptId, scheduledTime, options = {} } = req.body;

    const scheduledCalls = [];

    for (const clientId of clientIds) {
      const client = await Client.findById(clientId);
      if (!client || !client.aiCallingEnabled) continue;

      const scheduledCall = await twilioService.scheduleCall(
        client.phone,
        'Scheduled AI call',
        new Date(scheduledTime),
        options
      );

      scheduledCalls.push({
        clientId,
        callSid: scheduledCall.callSid,
        scheduledTime: scheduledCall.scheduledTime
      });
    }

    res.json({
      message: 'Calls scheduled successfully',
      scheduledCalls
    });
  } catch (error) {
    console.error('Schedule calls error:', error);
    res.status(500).json({ message: 'Failed to schedule calls' });
  }
});

// Cancel scheduled call
router.delete('/cancel/:callSid', async (req, res) => {
  try {
    const { callSid } = req.params;

    const result = await twilioService.cancelCall(callSid);

    res.json({
      message: 'Call cancelled successfully',
      callSid: result.callSid,
      status: result.status
    });
  } catch (error) {
    console.error('Cancel call error:', error);
    res.status(500).json({ message: 'Failed to cancel call' });
  }
});

module.exports = router;
