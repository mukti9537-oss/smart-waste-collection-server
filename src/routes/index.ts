import { Router, type Request, type Response } from 'express';
import { sendResponse } from '../utils/response';
import { AreaRoutes } from '../modules/area/area.route';
import { UserRoutes } from '../modules/user/user.route';
import { CategoryRoutes } from '../modules/category/category.route';
import { RequestRoutes } from '../modules/request/request.route';
import { PaymentRoutes } from '../modules/payment/payment.route';
import { RecyclingRoutes } from '../modules/recycling/recycling.route';
import { NotificationRoutes } from '../modules/notification/notification.route';
import { StatsRoutes } from '../modules/stats/stats.route';
import { AiRoutes } from '../modules/ai/ai.route';

const router = Router();

// Health check endpoint for uptime/load-balancer verification.
router.get('/health', (_req: Request, res: Response) => {
  sendResponse({
    res,
    statusCode: 200,
    message: 'Smart Waste API is healthy.',
    data: {
      status: 'ok',
      service: 'smart-waste-api',
      timestamp: new Date().toISOString(),
    },
  });
});

const moduleRoutes = [
  { path: '/users', route: UserRoutes },
  { path: '/categories', route: CategoryRoutes },
  { path: '/areas', route: AreaRoutes },
  { path: '/requests', route: RequestRoutes },
  { path: '/payments', route: PaymentRoutes },
  { path: '/recycling-records', route: RecyclingRoutes },
  { path: '/notifications', route: NotificationRoutes },
  { path: '/stats', route: StatsRoutes },
  { path: '/ai', route: AiRoutes },
];

moduleRoutes.forEach(({ path, route }) => {
  router.use(path, route);
});

export default router;