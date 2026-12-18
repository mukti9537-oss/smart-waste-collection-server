import express, { Application, NextFunction, Request, Response } from 'express';
import cors from 'cors';
import router from './routes';

const app: Application = express();
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use("/api/v1", router)


app.get('/', (req:Request, res: Response) => {
  res.status(200).json({
    success: true,
    message: 'Express TypeScript API is running',
  });
});
app.use((err: any, req:Request , res: Response, next: NextFunction)=>{
  res.status(500).json({
    success: false,
    message: err.message || 'Internal Server Error',
  });
})

export default app;