import { registerAs } from '@nestjs/config';
import { DatabaseConfig } from '../types/config.types';

export default registerAs('database', (): DatabaseConfig => ({
  uri: process.env.MONGODB_URI || 'mongodb://localhost:27017/student-management',
  options: {
    useNewUrlParser: true,
    useUnifiedTopology: true,
  },
}));
