export interface DatabaseConfig {
  uri: string;
  options?: {
    useNewUrlParser: boolean;
    useUnifiedTopology: boolean;
  };
}

export interface JwtConfig {
  secret: string;
  expiresIn: string;
  refreshSecret: string;
  refreshExpiresIn: string;
}

export interface AppConfig {
  port: number;
  environment: 'development' | 'production' | 'test';
  apiPrefix: string;
  corsOrigins: string[];
}

export interface ConfigSchema {
  app: AppConfig;
  database: DatabaseConfig;
  jwt: JwtConfig;
}
