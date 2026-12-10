import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import cookieParser from 'cookie-parser';
import { ValidationPipe } from '@nestjs/common';
import { NestExpressApplication } from '@nestjs/platform-express';

async function bootstrap() {
  const app = await NestFactory.create<NestExpressApplication>(AppModule, { rawBody: true });
  app.set('trust proxy', 1);
  // app.useGlobalPipes(new ValidationPipe());
  app.useGlobalPipes(new ValidationPipe({ whitelist: true, transform: true }));

  // for cors to talk to frontend
  app.enableCors({
    origin: [
      'https://pay.sollnistechnologies.com',
      'https://sollnispay.vercel.app',
      // 'https://animated-space-computing-machine-vxpwprrgx69fxrg5-3000.app.github.dev',
      'https://ideal-waffle-5wv5vrr46qj34prw-3000.app.github.dev',
      'http://localhost:3000',
    ],
    methods: 'GET,HEAD,PUT,PATCH,POST,DELETE,OPTIONS',
    allowedHeaders: ['Content-Type', 'Authorization'],
    credentials: true,
  })
  app.use(cookieParser())

  // await app.listen(process.env.PORT ?? 5000);
  const port = Number(process.env.PORT) || 5000;
  await app.listen(port);
  console.log(`Server listening on port ${port}`);
}
bootstrap();
