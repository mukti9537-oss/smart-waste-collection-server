import mongoose from 'mongoose';

const db = () => mongoose.connection.db!;

const getAdminStats = async () => {
  const users = db().collection('user');
  const requests = db().collection('requests');
  const payments = db().collection('payments');
  const recycling = db().collection('recyclingrecords');
  const areas = db().collection('areas');

  const [
    totalCustomers,
    totalOperators,
    totalRequests,
    pendingRequests,
    scheduledPickups,
    completedRequests,
  ] = await Promise.all([
    users.countDocuments({ role: 'CUSTOMER' }),
    users.countDocuments({ role: 'OPERATOR' }),
    requests.countDocuments(),
    requests.countDocuments({ status: { $in: ['REQUESTED', 'PENDING'] } }),
    requests.countDocuments({ status: 'SCHEDULED' }),
    requests.countDocuments({ status: 'COMPLETED' }),
  ]);

  const revenueAgg = await payments
    .aggregate([
      { $match: { status: 'PAID' } },
      { $group: { _id: null, total: { $sum: '$amount' } } },
    ])
    .toArray();

  const wasteAgg = await recycling
    .aggregate([
      {
        $group: {
          _id: null,
          collected: { $sum: '$actualCollected' },
          recycled: { $sum: '$recyclable' },
          nonRecycled: { $sum: '$nonRecyclable' },
        },
      },
    ])
    .toArray();

  const statusDistribution = await requests
    .aggregate([{ $group: { _id: '$status', count: { $sum: 1 } } }])
    .toArray();

  const categoryDistribution = await requests
    .aggregate([
      { $unwind: '$items' },
      {
        $group: {
          _id: '$items.categoryName',
          count: { $sum: 1 },
          weight: { $sum: '$items.estimatedWeight' },
        },
      },
    ])
    .toArray();

  const monthlyRequests = await requests
    .aggregate([
      {
        $group: {
          _id: { $dateToString: { format: '%Y-%m', date: '$createdAt' } },
          count: { $sum: 1 },
        },
      },
      { $sort: { _id: 1 } },
    ])
    .toArray();

  const monthlyRevenue = await payments
    .aggregate([
      { $match: { status: 'PAID' } },
      {
        $group: {
          _id: { $dateToString: { format: '%Y-%m', date: '$createdAt' } },
          total: { $sum: '$amount' },
        },
      },
      { $sort: { _id: 1 } },
    ])
    .toArray();

  // Challenge 3: total collected waste by category (actual weights)
  const collectedByCategory = await requests
    .aggregate([
      { $match: { status: { $in: ['COLLECTED', 'AWAITING_PAYMENT', 'PAID', 'COMPLETED'] } } },
      { $unwind: '$items' },
      {
        $group: {
          _id: '$items.categoryName',
          totalCollected: { $sum: { $ifNull: ['$items.actualWeight', 0] } },
          requests: { $sum: 1 },
        },
      },
      { $sort: { totalCollected: -1 } },
    ])
    .toArray();

  // Challenge 3: area-wise collection statistics
  const areaStats = await requests
    .aggregate([
      {
        $group: {
          _id: '$areaId',
          totalRequests: { $sum: 1 },
          completedRequests: {
            $sum: { $cond: [{ $eq: ['$status', 'COMPLETED'] }, 1, 0] },
          },
          totalRevenue: { $sum: { $ifNull: ['$finalFee', 0] } },
        },
      },
      {
        $lookup: {
          from: 'areas',
          localField: '_id',
          foreignField: '_id',
          as: 'area',
        },
      },
      { $unwind: { path: '$area', preserveNullAndEmptyArrays: true } },
      {
        $project: {
          _id: 0,
          areaName: { $ifNull: ['$area.name', 'Unknown Area'] },
          totalRequests: 1,
          completedRequests: 1,
          totalRevenue: 1,
        },
      },
      { $sort: { totalRequests: -1 } },
    ])
    .toArray();

  // Challenge 3: recycling center performance
  const recyclingCenterStats = await recycling
    .aggregate([
      {
        $group: {
          _id: '$recyclingCenter',
          totalRecords: { $sum: 1 },
          totalCollected: { $sum: '$actualCollected' },
          totalRecyclable: { $sum: '$recyclable' },
          totalNonRecyclable: { $sum: '$nonRecyclable' },
        },
      },
      { $sort: { totalCollected: -1 } },
    ])
    .toArray();

  // Challenge 3: monthly waste collection statistics
  const monthlyCollection = await recycling
    .aggregate([
      {
        $group: {
          _id: { $dateToString: { format: '%Y-%m', date: '$createdAt' } },
          totalCollected: { $sum: '$actualCollected' },
          totalRecyclable: { $sum: '$recyclable' },
          totalNonRecyclable: { $sum: '$nonRecyclable' },
        },
      },
      { $sort: { _id: 1 } },
    ])
    .toArray();

  void areas;

  return {
    totalCustomers,
    totalOperators,
    totalRequests,
    pendingRequests,
    scheduledPickups,
    completedRequests,
    totalWasteCollected: wasteAgg[0]?.collected ?? 0,
    totalRecycledWaste: wasteAgg[0]?.recycled ?? 0,
    totalNonRecycledWaste: wasteAgg[0]?.nonRecycled ?? 0,
    totalRevenue: revenueAgg[0]?.total ?? 0,
    statusDistribution,
    categoryDistribution,
    monthlyRequests,
    monthlyRevenue,
    collectedByCategory,
    areaStats,
    recyclingCenterStats,
    monthlyCollection,
  };
};

export const StatsService = { getAdminStats };