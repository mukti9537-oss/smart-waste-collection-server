import { Router } from 'express';
import { AreaRoutes } from '../modules/area/area.route';

const router = Router();
const moduleRoutes = [
  {
    path: '/areas',
    route: AreaRoutes,
  },
];
moduleRoutes.forEach((route) => {
  router.use(route.path, route.route);
});
export default router;