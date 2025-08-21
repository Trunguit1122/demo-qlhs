import { NestFactory } from '@nestjs/core';
import { ConfigModule } from '@nestjs/config';
import { MongooseModule } from '@nestjs/mongoose';
import { Module } from '@nestjs/common';
import { SeedModule } from './seed.module';
import { SeedService } from './seed.service';
import { appConfig, databaseConfig, jwtConfig, validationSchema } from '../../config';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      load: [appConfig, databaseConfig, jwtConfig],
      validationSchema,
    }),
    MongooseModule.forRoot(process.env.MONGODB_URI || 'mongodb://localhost:27017/student-management'),
    SeedModule,
  ],
})
class SeedingModule {}

async function bootstrap() {
  const app = await NestFactory.createApplicationContext(SeedingModule);
  const seedService = app.get(SeedService);
  
  try {
    await seedService.seedAll();
    console.log('Seeding completed successfully');
  } catch (error) {
    console.error('Seeding failed:', error);
  } finally {
    await app.close();
  }
}

bootstrap();
