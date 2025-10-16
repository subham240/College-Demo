const express = require('express');
const Client = require('../models/Client');
const Interaction = require('../models/Interaction');
const User = require('../models/User');
const { authorize } = require('../middleware/auth');

const router = express.Router();

// Get dashboard analytics
router.get('/dashboard', async (req, res) => {
  try {
    const { startDate, endDate, userId } = req.query;

    const matchQuery = {};
    if (startDate && endDate) {
      matchQuery.createdAt = {
        $gte: new Date(startDate),
        $lte: new Date(endDate)
      };
    }
    if (userId) {
      matchQuery.user = userId;
    }

    // Get basic statistics
    const [
      totalClients,
      totalInteractions,
      totalCalls,
      totalUsers,
      recentInteractions,
      clientStatusStats,
      interactionTypeStats,
      sentimentStats
    ] = await Promise.all([
      Client.countDocuments({ isActive: true }),
      Interaction.countDocuments(matchQuery),
      Interaction.countDocuments({ ...matchQuery, type: { $in: ['call', 'ai_call'] } }),
      User.countDocuments({ isActive: true }),
      Interaction.find(matchQuery)
        .populate('client', 'firstName lastName')
        .populate('user', 'name')
        .sort({ createdAt: -1 })
        .limit(10)
        .exec(),
      Client.aggregate([
        { $match: { isActive: true } },
        { $group: { _id: '$status', count: { $sum: 1 } } }
      ]),
      Interaction.aggregate([
        { $match: matchQuery },
        { $group: { _id: '$type', count: { $sum: 1 } } }
      ]),
      Interaction.aggregate([
        { $match: { ...matchQuery, 'aiAnalysis.sentiment': { $exists: true } } },
        { $group: { _id: '$aiAnalysis.sentiment', count: { $sum: 1 } } }
      ])
    ]);

    res.json({
      overview: {
        totalClients,
        totalInteractions,
        totalCalls,
        totalUsers
      },
      recentInteractions,
      clientStatusStats,
      interactionTypeStats,
      sentimentStats
    });
  } catch (error) {
    console.error('Get dashboard analytics error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get call analytics
router.get('/calls', async (req, res) => {
  try {
    const { startDate, endDate, userId } = req.query;

    const matchQuery = { type: { $in: ['call', 'ai_call'] } };
    if (startDate && endDate) {
      matchQuery.createdAt = {
        $gte: new Date(startDate),
        $lte: new Date(endDate)
      };
    }
    if (userId) {
      matchQuery.user = userId;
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
          aiCalls: {
            $sum: { $cond: [{ $eq: ['$type', 'ai_call'] }, 1, 0] }
          },
          manualCalls: {
            $sum: { $cond: [{ $eq: ['$type', 'call'] }, 1, 0] }
          }
        }
      }
    ]);

    const result = analytics[0] || {
      totalCalls: 0,
      successfulCalls: 0,
      averageDuration: 0,
      totalDuration: 0,
      aiCalls: 0,
      manualCalls: 0
    };

    result.successRate = result.totalCalls > 0 ? 
      (result.successfulCalls / result.totalCalls) * 100 : 0;

    // Get daily call trends
    const dailyTrends = await Interaction.aggregate([
      { $match: matchQuery },
      {
        $group: {
          _id: {
            year: { $year: '$createdAt' },
            month: { $month: '$createdAt' },
            day: { $dayOfMonth: '$createdAt' }
          },
          calls: { $sum: 1 },
          successfulCalls: {
            $sum: { $cond: [{ $eq: ['$callDetails.status', 'completed'] }, 1, 0] }
          }
        }
      },
      { $sort: { '_id.year': 1, '_id.month': 1, '_id.day': 1 } }
    ]);

    res.json({
      analytics: result,
      dailyTrends
    });
  } catch (error) {
    console.error('Get call analytics error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get client analytics
router.get('/clients', async (req, res) => {
  try {
    const { startDate, endDate } = req.query;

    const matchQuery = { isActive: true };
    if (startDate && endDate) {
      matchQuery.createdAt = {
        $gte: new Date(startDate),
        $lte: new Date(endDate)
      };
    }

    const analytics = await Client.aggregate([
      { $match: matchQuery },
      {
        $group: {
          _id: null,
          totalClients: { $sum: 1 },
          newClients: {
            $sum: { $cond: [{ $gte: ['$createdAt', new Date(Date.now() - 30 * 24 * 60 * 60 * 1000)] }, 1, 0] }
          },
          students: {
            $sum: { $cond: [{ $eq: ['$status', 'student'] }, 1, 0] }
          },
          leads: {
            $sum: { $cond: [{ $eq: ['$status', 'lead'] }, 1, 0] }
          },
          prospects: {
            $sum: { $cond: [{ $eq: ['$status', 'prospect'] }, 1, 0] }
          },
          alumni: {
            $sum: { $cond: [{ $eq: ['$status', 'alumni'] }, 1, 0] }
          }
        }
      }
    ]);

    const result = analytics[0] || {
      totalClients: 0,
      newClients: 0,
      students: 0,
      leads: 0,
      prospects: 0,
      alumni: 0
    };

    // Get client source distribution
    const sourceStats = await Client.aggregate([
      { $match: matchQuery },
      { $group: { _id: '$source', count: { $sum: 1 } } }
    ]);

    // Get client priority distribution
    const priorityStats = await Client.aggregate([
      { $match: matchQuery },
      { $group: { _id: '$priority', count: { $sum: 1 } } }
    ]);

    res.json({
      analytics: result,
      sourceStats,
      priorityStats
    });
  } catch (error) {
    console.error('Get client analytics error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get user performance analytics
router.get('/users', async (req, res) => {
  try {
    const { startDate, endDate } = req.query;

    const matchQuery = {};
    if (startDate && endDate) {
      matchQuery.createdAt = {
        $gte: new Date(startDate),
        $lte: new Date(endDate)
      };
    }

    const userStats = await Interaction.aggregate([
      { $match: matchQuery },
      {
        $group: {
          _id: '$user',
          totalInteractions: { $sum: 1 },
          totalCalls: {
            $sum: { $cond: [{ $in: ['$type', ['call', 'ai_call']] }, 1, 0] }
          },
          successfulCalls: {
            $sum: { $cond: [{ $and: [
              { $in: ['$type', ['call', 'ai_call']] },
              { $eq: ['$callDetails.status', 'completed'] }
            ]}, 1, 0] }
          },
          averageSentiment: { $avg: '$aiAnalysis.sentimentScore' }
        }
      },
      {
        $lookup: {
          from: 'users',
          localField: '_id',
          foreignField: '_id',
          as: 'user'
        }
      },
      { $unwind: '$user' },
      {
        $project: {
          userId: '$_id',
          userName: '$user.name',
          userEmail: '$user.email',
          userRole: '$user.role',
          totalInteractions: 1,
          totalCalls: 1,
          successfulCalls: 1,
          averageSentiment: 1,
          successRate: {
            $cond: [
              { $gt: ['$totalCalls', 0] },
              { $multiply: [{ $divide: ['$successfulCalls', '$totalCalls'] }, 100] },
              0
            ]
          }
        }
      },
      { $sort: { totalInteractions: -1 } }
    ]);

    res.json({ userStats });
  } catch (error) {
    console.error('Get user analytics error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get sentiment analysis
router.get('/sentiment', async (req, res) => {
  try {
    const { startDate, endDate, userId } = req.query;

    const matchQuery = { 'aiAnalysis.sentiment': { $exists: true } };
    if (startDate && endDate) {
      matchQuery.createdAt = {
        $gte: new Date(startDate),
        $lte: new Date(endDate)
      };
    }
    if (userId) {
      matchQuery.user = userId;
    }

    const sentimentStats = await Interaction.aggregate([
      { $match: matchQuery },
      {
        $group: {
          _id: '$aiAnalysis.sentiment',
          count: { $sum: 1 },
          averageScore: { $avg: '$aiAnalysis.sentimentScore' }
        }
      }
    ]);

    // Get sentiment trends over time
    const sentimentTrends = await Interaction.aggregate([
      { $match: matchQuery },
      {
        $group: {
          _id: {
            year: { $year: '$createdAt' },
            month: { $month: '$createdAt' },
            day: { $dayOfMonth: '$createdAt' },
            sentiment: '$aiAnalysis.sentiment'
          },
          count: { $sum: 1 }
        }
      },
      { $sort: { '_id.year': 1, '_id.month': 1, '_id.day': 1 } }
    ]);

    res.json({
      sentimentStats,
      sentimentTrends
    });
  } catch (error) {
    console.error('Get sentiment analytics error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get conversion funnel analytics
router.get('/conversion', async (req, res) => {
  try {
    const { startDate, endDate } = req.query;

    const matchQuery = {};
    if (startDate && endDate) {
      matchQuery.createdAt = {
        $gte: new Date(startDate),
        $lte: new Date(endDate)
      };
    }

    // Get conversion funnel data
    const funnelData = await Client.aggregate([
      { $match: { isActive: true } },
      {
        $group: {
          _id: '$status',
          count: { $sum: 1 }
        }
      }
    ]);

    // Get conversion rates
    const totalLeads = funnelData.find(item => item._id === 'lead')?.count || 0;
    const totalProspects = funnelData.find(item => item._id === 'prospect')?.count || 0;
    const totalStudents = funnelData.find(item => item._id === 'student')?.count || 0;
    const totalAlumni = funnelData.find(item => item._id === 'alumni')?.count || 0;

    const conversionRates = {
      leadToProspect: totalLeads > 0 ? (totalProspects / totalLeads) * 100 : 0,
      prospectToStudent: totalProspects > 0 ? (totalStudents / totalProspects) * 100 : 0,
      studentToAlumni: totalStudents > 0 ? (totalAlumni / totalStudents) * 100 : 0,
      overallConversion: totalLeads > 0 ? (totalAlumni / totalLeads) * 100 : 0
    };

    res.json({
      funnelData,
      conversionRates
    });
  } catch (error) {
    console.error('Get conversion analytics error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Export analytics data
router.get('/export', authorize('admin', 'manager'), async (req, res) => {
  try {
    const { type, startDate, endDate, format = 'json' } = req.query;

    const matchQuery = {};
    if (startDate && endDate) {
      matchQuery.createdAt = {
        $gte: new Date(startDate),
        $lte: new Date(endDate)
      };
    }

    let data;
    switch (type) {
      case 'clients':
        data = await Client.find(matchQuery).populate('assignedTo', 'name email');
        break;
      case 'interactions':
        data = await Interaction.find(matchQuery)
          .populate('client', 'firstName lastName email')
          .populate('user', 'name email');
        break;
      case 'calls':
        data = await Interaction.find({ ...matchQuery, type: { $in: ['call', 'ai_call'] } })
          .populate('client', 'firstName lastName phone')
          .populate('user', 'name email');
        break;
      default:
        return res.status(400).json({ message: 'Invalid export type' });
    }

    if (format === 'csv') {
      // Convert to CSV format
      const csv = convertToCSV(data);
      res.setHeader('Content-Type', 'text/csv');
      res.setHeader('Content-Disposition', `attachment; filename="${type}-export.csv"`);
      res.send(csv);
    } else {
      res.json({ data });
    }
  } catch (error) {
    console.error('Export analytics error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Helper function to convert data to CSV
function convertToCSV(data) {
  if (!data || data.length === 0) return '';

  const headers = Object.keys(data[0].toObject ? data[0].toObject() : data[0]);
  const csvContent = [
    headers.join(','),
    ...data.map(row => {
      const obj = row.toObject ? row.toObject() : row;
      return headers.map(header => {
        const value = obj[header];
        return typeof value === 'string' && value.includes(',') ? `"${value}"` : value;
      }).join(',');
    })
  ].join('\n');

  return csvContent;
}

module.exports = router;
