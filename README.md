# Student Management API

API quản lý học sinh trung tâm gia sư được xây dựng với NestJS, TypeScript, MongoDB.

## 🚀 Tính năng

- ✅ Authentication & Authorization (JWT + Role-based)
- ✅ Quản lý User (Admin, Teacher, Student)
- ✅ Quản lý học sinh (CRUD + enrollment)
- ✅ Quản lý môn học (CRUD + scheduling)
- ✅ Tìm kiếm và lọc dữ liệu
- ✅ Phân trang
- ✅ Validation toàn diện
- ✅ Error handling
- ✅ API Documentation với Swagger
- ✅ Database seeding

## 🛠️ Tech Stack

- **Backend**: NestJS với TypeScript
- **Database**: MongoDB với Mongoose
- **Authentication**: JWT + Passport
- **Validation**: class-validator, class-transformer
- **Documentation**: Swagger/OpenAPI

## 📋 Yêu cầu hệ thống

- Node.js (v16+)
- MongoDB (v4.4+)
- npm hoặc yarn

## 🔧 Cài đặt

1. **Clone repository**
```bash
git clone <repository-url>
cd demo-qlhs
```

2. **Cài đặt dependencies**
```bash
npm install
```

3. **Cấu hình environment**
```bash
cp .env.example .env
```

Cập nhật file `.env` với thông tin của bạn:
```env
NODE_ENV=development
PORT=3000
MONGODB_URI=mongodb://localhost:27017/student-management
JWT_SECRET=your-super-secret-jwt-key
JWT_REFRESH_SECRET=your-refresh-secret-key
```

4. **Khởi động MongoDB**
```bash
# Nếu sử dụng Docker
docker run -d -p 27017:27017 --name mongodb mongo:latest

# Hoặc khởi động MongoDB service đã cài đặt
sudo systemctl start mongod
```

5. **Seed dữ liệu mẫu**
```bash
npm run seed
```

6. **Khởi động ứng dụng**
```bash
# Development
npm run start:dev

# Production
npm run build
npm run start:prod
```

## 📖 API Documentation

Sau khi khởi động ứng dụng, truy cập Swagger documentation tại:
```
http://localhost:3000/api/docs
```

## 🔐 Authentication

### Tài khoản mặc định (sau khi seed)

**Administrator:**
- Username: `admin`
- Password: `admin123`
- Role: ADMIN

**Teacher:**
- Username: `teacher01`
- Password: `teacher123`
- Role: TEACHER

### Cách sử dụng API

1. **Đăng nhập**
```bash
curl -X POST http://localhost:3000/api/v1/auth/login 
  -H "Content-Type: application/json" 
  -d '{"username": "admin", "password": "admin123"}'
```

2. **Sử dụng token**
```bash
curl -X GET http://localhost:3000/api/v1/students 
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN"
```

## 📊 API Endpoints

### Authentication
- `POST /auth/login` - Đăng nhập
- `POST /auth/register` - Đăng ký
- `GET /auth/profile` - Lấy thông tin user
- `POST /auth/logout` - Đăng xuất
- `POST /auth/refresh` - Refresh token

### Students
- `GET /students` - Lấy danh sách học sinh (có phân trang & filter)
- `GET /students/:id` - Lấy thông tin học sinh
- `POST /students` - Tạo học sinh mới
- `PATCH /students/:id` - Cập nhật học sinh
- `DELETE /students/:id` - Xóa học sinh
- `POST /students/:id/enroll/:subjectId` - Đăng ký môn học
- `DELETE /students/:id/enroll/:subjectId` - Hủy đăng ký môn học
- `GET /students/statistics` - Thống kê học sinh

### Subjects
- `GET /subjects` - Lấy danh sách môn học
- `GET /subjects/:id` - Lấy thông tin môn học
- `POST /subjects` - Tạo môn học mới
- `PATCH /subjects/:id` - Cập nhật môn học
- `DELETE /subjects/:id` - Xóa môn học
- `GET /subjects/statistics` - Thống kê môn học

## 🔍 Query Parameters

### Students Filtering
```
GET /students?page=1&limit=10&grade=8&status=active&search=nguyen
```

- `page`: Trang (default: 1)
- `limit`: Số lượng/trang (default: 10, max: 100)
- `grade`: Lớp (6, 7, 8, 9)
- `status`: Trạng thái (active, inactive, graduated, suspended)
- `search`: Tìm kiếm theo tên hoặc email
- `subject`: Filter theo môn học
- `sortBy`: Sắp xếp theo field (default: createdAt)
- `sortOrder`: Thứ tự (asc, desc - default: desc)

## 🗄️ Database Schema

### User
```typescript
{
  username: string
  email: string
  password: string (hashed)
  fullName: string
  role: 'admin' | 'teacher' | 'student'
  isActive: boolean
  phoneNumber?: string
  address?: string
}
```

### Student
```typescript
{
  fullName: string
  email: string
  grade: 6 | 7 | 8 | 9
  phoneNumber: string
  dateOfBirth: Date
  address: string
  status: 'active' | 'inactive' | 'graduated' | 'suspended'
  parentName: string
  parentPhone: string
  enrolledSubjects: ObjectId[]
  enrollmentDate: Date
  // ... more fields
}
```

### Subject
```typescript
{
  name: string
  code: string
  description?: string
  availableForGrades: number[]
  feePerMonth: number
  isActive: boolean
  teacher?: ObjectId
  schedule: { dayOfWeek: number, startTime: string, endTime: string }[]
  maxStudents: number
  enrolledStudents: ObjectId[]
}
```

## 🧪 Testing

```bash
# Unit tests
npm run test

# E2E tests
npm run test:e2e

# Test coverage
npm run test:cov
```

## 📝 Development

### Project Structure
```
src/
├── config/              # Configuration files
├── common/              # Shared utilities
│   ├── constants/       # Application constants
│   ├── decorators/      # Custom decorators
│   ├── filters/         # Exception filters
│   ├── guards/          # Route guards
│   ├── interceptors/    # Request/Response interceptors
│   ├── pipes/           # Validation pipes
│   └── utils/           # Utility functions
├── modules/             # Feature modules
│   ├── auth/            # Authentication
│   ├── users/           # User management
│   ├── students/        # Student management
│   └── subjects/        # Subject management
├── database/            # Database related
│   └── seeds/           # Database seeders
└── types/               # TypeScript definitions
```

### Best Practices Implemented

1. **SOLID Principles**: Single responsibility, dependency injection
2. **Error Handling**: Global exception filters
3. **Validation**: DTO validation với class-validator
4. **Security**: JWT authentication, role-based authorization
5. **Documentation**: Swagger/OpenAPI
6. **Type Safety**: Full TypeScript support
7. **Database**: Proper indexing và relationships
8. **Testing**: Unit và E2E testing setup

## 🚀 Deployment

### Docker
```dockerfile
# Dockerfile example
FROM node:18-alpine
WORKDIR /app
COPY package*.json ./
RUN npm ci --only=production
COPY dist ./dist
EXPOSE 3000
CMD ["node", "dist/main"]
```

### Environment Variables for Production
```env
NODE_ENV=production
PORT=3000
MONGODB_URI=mongodb://your-production-mongodb
JWT_SECRET=your-strong-production-secret
JWT_REFRESH_SECRET=your-strong-refresh-secret
```

## 📞 Support

Nếu có vấn đề gì, vui lòng tạo issue trong repository hoặc liên hệ qua email.

## 📄 License

MIT License
  <!--[![Backers on Open Collective](https://opencollective.com/nest/backers/badge.svg)](https://opencollective.com/nest#backer)
  [![Sponsors on Open Collective](https://opencollective.com/nest/sponsors/badge.svg)](https://opencollective.com/nest#sponsor)-->

## Description

[Nest](https://github.com/nestjs/nest) framework TypeScript starter repository.

## Project setup

```bash
$ npm install
```

## Compile and run the project

```bash
# development
$ npm run start

# watch mode
$ npm run start:dev

# production mode
$ npm run start:prod
```

## Run tests

```bash
# unit tests
$ npm run test

# e2e tests
$ npm run test:e2e

# test coverage
$ npm run test:cov
```

## Deployment

When you're ready to deploy your NestJS application to production, there are some key steps you can take to ensure it runs as efficiently as possible. Check out the [deployment documentation](https://docs.nestjs.com/deployment) for more information.

If you are looking for a cloud-based platform to deploy your NestJS application, check out [Mau](https://mau.nestjs.com), our official platform for deploying NestJS applications on AWS. Mau makes deployment straightforward and fast, requiring just a few simple steps:

```bash
$ npm install -g @nestjs/mau
$ mau deploy
```

With Mau, you can deploy your application in just a few clicks, allowing you to focus on building features rather than managing infrastructure.

## Resources

Check out a few resources that may come in handy when working with NestJS:

- Visit the [NestJS Documentation](https://docs.nestjs.com) to learn more about the framework.
- For questions and support, please visit our [Discord channel](https://discord.gg/G7Qnnhy).
- To dive deeper and get more hands-on experience, check out our official video [courses](https://courses.nestjs.com/).
- Deploy your application to AWS with the help of [NestJS Mau](https://mau.nestjs.com) in just a few clicks.
- Visualize your application graph and interact with the NestJS application in real-time using [NestJS Devtools](https://devtools.nestjs.com).
- Need help with your project (part-time to full-time)? Check out our official [enterprise support](https://enterprise.nestjs.com).
- To stay in the loop and get updates, follow us on [X](https://x.com/nestframework) and [LinkedIn](https://linkedin.com/company/nestjs).
- Looking for a job, or have a job to offer? Check out our official [Jobs board](https://jobs.nestjs.com).

## Support

Nest is an MIT-licensed open source project. It can grow thanks to the sponsors and support by the amazing backers. If you'd like to join them, please [read more here](https://docs.nestjs.com/support).

## Stay in touch

- Author - [Kamil Myśliwiec](https://twitter.com/kammysliwiec)
- Website - [https://nestjs.com](https://nestjs.com/)
- Twitter - [@nestframework](https://twitter.com/nestframework)

## License

Nest is [MIT licensed](https://github.com/nestjs/nest/blob/master/LICENSE).
