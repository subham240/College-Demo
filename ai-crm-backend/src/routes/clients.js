const express = require('express');
const mongoose = require('mongoose');
const Client = require('../models/Client');
const Interaction = require('../models/Interaction');
const { authorize } = require('../middleware/auth');

const router = express.Router();

// Get all clients with pagination and filtering
router.get('/', async (req, res) => {
  try {
    const {
      page = 1,
      limit = 10,
      search,
      status,
      assignedTo,
      source,
      priority,
      sortBy = 'createdAt',
      sortOrder = 'desc'
    } = req.query;

    const query = { isActive: true };

    // Search functionality
    if (search) {
      query.$or = [
        { firstName: { $regex: search, $options: 'i' } },
        { lastName: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } },
        { phone: { $regex: search, $options: 'i' } },
        { studentId: { $regex: search, $options: 'i' } }
      ];
    }

    // Filter by status
    if (status) {
      query.status = status;
    }

    // Filter by assigned user
    if (assignedTo) {
      query.assignedTo = assignedTo;
    }

    // Filter by source
    if (source) {
      query.source = source;
    }

    // Filter by priority
    if (priority) {
      query.priority = priority;
    }

    // Sort options
    const sort = {};
    sort[sortBy] = sortOrder === 'desc' ? -1 : 1;

    const clients = await Client.find(query)
      .populate('assignedTo', 'name email')
      .sort(sort)
      .limit(limit * 1)
      .skip((page - 1) * limit)
      .exec();

    const total = await Client.countDocuments(query);

    res.json({
      clients,
      totalPages: Math.ceil(total / limit),
      currentPage: page,
      total
    });
  } catch (error) {
    console.error('Get clients error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get client by ID
router.get('/:id', async (req, res) => {
  try {
    const client = await Client.findById(req.params.id)
      .populate('assignedTo', 'name email phone')
      .exec();

    if (!client) {
      return res.status(404).json({ message: 'Client not found' });
    }

    // Get recent interactions
    const interactions = await Interaction.find({ client: client._id })
      .populate('user', 'name email')
      .sort({ createdAt: -1 })
      .limit(10)
      .exec();

    res.json({
      client,
      recentInteractions: interactions
    });
  } catch (error) {
    console.error('Get client error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Create new client
router.post('/', async (req, res) => {
  try {
    const clientData = {
      ...req.body,
      assignedTo: req.body.assignedTo || req.user._id
    };

    const client = new Client(clientData);
    await client.save();

    await client.populate('assignedTo', 'name email');

    res.status(201).json({
      message: 'Client created successfully',
      client
    });
  } catch (error) {
    console.error('Create client error:', error);
    if (error.code === 11000) {
      res.status(400).json({ message: 'Client with this email already exists' });
    } else {
      res.status(500).json({ message: 'Server error' });
    }
  }
});

// Update client
router.put('/:id', async (req, res) => {
  try {
    const client = await Client.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    ).populate('assignedTo', 'name email');

    if (!client) {
      return res.status(404).json({ message: 'Client not found' });
    }

    res.json({
      message: 'Client updated successfully',
      client
    });
  } catch (error) {
    console.error('Update client error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Delete client (soft delete)
router.delete('/:id', async (req, res) => {
  try {
    const client = await Client.findByIdAndUpdate(
      req.params.id,
      { isActive: false },
      { new: true }
    );

    if (!client) {
      return res.status(404).json({ message: 'Client not found' });
    }

    res.json({ message: 'Client deleted successfully' });
  } catch (error) {
    console.error('Delete client error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get client interactions
router.get('/:id/interactions', async (req, res) => {
  try {
    const { page = 1, limit = 10, type } = req.query;

    const query = { client: req.params.id };
    if (type) {
      query.type = type;
    }

    const interactions = await Interaction.find(query)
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
    console.error('Get client interactions error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Add interaction to client
router.post('/:id/interactions', async (req, res) => {
  try {
    const interactionData = {
      ...req.body,
      client: req.params.id,
      user: req.user._id
    };

    const interaction = new Interaction(interactionData);
    await interaction.save();

    await interaction.populate('user', 'name email');

    // Update client's last contact date and total interactions
    await Client.findByIdAndUpdate(req.params.id, {
      lastContactDate: new Date(),
      $inc: { totalInteractions: 1 }
    });

    res.status(201).json({
      message: 'Interaction added successfully',
      interaction
    });
  } catch (error) {
    console.error('Add interaction error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get client statistics
router.get('/:id/stats', async (req, res) => {
  try {
    const clientId = req.params.id;

    const stats = await Interaction.aggregate([
      { $match: { client: mongoose.Types.ObjectId(clientId) } },
      {
        $group: {
          _id: null,
          totalInteractions: { $sum: 1 },
          callCount: {
            $sum: { $cond: [{ $in: ['$type', ['call', 'ai_call']] }, 1, 0] }
          },
          emailCount: {
            $sum: { $cond: [{ $eq: ['$type', 'email'] }, 1, 0] }
          },
          smsCount: {
            $sum: { $cond: [{ $eq: ['$type', 'sms'] }, 1, 0] }
          },
          lastInteraction: { $max: '$createdAt' },
          avgSentiment: { $avg: '$aiAnalysis.sentimentScore' }
        }
      }
    ]);

    res.json({
      stats: stats[0] || {
        totalInteractions: 0,
        callCount: 0,
        emailCount: 0,
        smsCount: 0,
        lastInteraction: null,
        avgSentiment: 0
      }
    });
  } catch (error) {
    console.error('Get client stats error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Bulk operations
router.post('/bulk', authorize('admin', 'manager'), async (req, res) => {
  try {
    const { operation, clientIds, data } = req.body;

    let result;
    switch (operation) {
      case 'assign':
        result = await Client.updateMany(
          { _id: { $in: clientIds } },
          { assignedTo: data.assignedTo }
        );
        break;
      case 'updateStatus':
        result = await Client.updateMany(
          { _id: { $in: clientIds } },
          { status: data.status }
        );
        break;
      case 'addTags':
        result = await Client.updateMany(
          { _id: { $in: clientIds } },
          { $addToSet: { tags: { $each: data.tags } } }
        );
        break;
      default:
        return res.status(400).json({ message: 'Invalid operation' });
    }

    res.json({
      message: 'Bulk operation completed successfully',
      modifiedCount: result.modifiedCount
    });
  } catch (error) {
    console.error('Bulk operation error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
