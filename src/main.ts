import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { SwaggerModule, DocumentBuilder } from '@nestjs/swagger';
import { ValidationPipe, VersioningType } from '@nestjs/common';
import { apiReference } from '@scalar/nestjs-api-reference';

async function bootstrap() {
  const app = await NestFactory.create(AppModule, {
    cors: true,
  });

  const config = new DocumentBuilder()
    .setTitle('Task Manager API')
    .setDescription('API Documentation for Task Manager')
    .setVersion('1.0.0')
    .build();

  app.enableVersioning({ type: VersioningType.URI });

  const documentFactory = () =>
    SwaggerModule.createDocument(app as any, config);
  SwaggerModule.setup('api', app as any, documentFactory);
  app.use(
    '/reference',
    apiReference({
      content: documentFactory,
    }),
  );

  app.useGlobalPipes(new ValidationPipe({ whitelist: true }));
  await app.listen(process.env.PORT ?? 3000);
}
bootstrap();
