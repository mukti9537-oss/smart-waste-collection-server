import mongoose from 'mongoose';

const db = () => mongoose.connection.db!;

const getAdminStats = async () => {
  const users = db().collection('user');
  const requests = db().collection('requests');
  const payments = db().collection('payments');
  const recycling = db().collection('recyclingrecords');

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
    requests.countDocuments({ status: 'REQUESTED' }),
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
  };
};

export const StatsService = { getAdminStats };