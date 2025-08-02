# OpenMusic API

OpenMusic adalah aplikasi pemutar musik terbuka yang menyediakan musik berlisensi gratis untuk semua orang. API ini dikembangkan menggunakan Node.js dengan Hapi Framework dan PostgreSQL sebagai database.

## 🚀 Fitur Utama

### Core Features

- **Manajemen Album**: CRUD operations untuk album musik
- **Manajemen Lagu**: CRUD operations untuk lagu dengan fitur pencarian
- **Autentikasi & Otorisasi**: JWT-based authentication system
- **Manajemen Playlist**: Playlist pribadi dengan fitur kolaborasi
- **Upload Cover Album**: Upload gambar sampul album
- **Like Album**: Sistem like/unlike untuk album
- **Ekspor Playlist**: Export playlist ke email menggunakan message queue
- **Server-side Caching**: Redis cache untuk optimasi performa
- **Activity Logging**: Tracking aktivitas playlist

### Advanced Features

- **Kolaborasi Playlist**: Berbagi playlist dengan pengguna lain
- **Message Queue**: RabbitMQ untuk background tasks
- **File Upload**: Support untuk upload cover album
- **Email Integration**: Nodemailer untuk ekspor playlist
- **Caching Strategy**: Redis untuk cache management

## 🛠 Tech Stack

- **Framework**: Hapi.js
- **Database**: PostgreSQL
- **Authentication**: JWT (JSON Web Token)
- **Caching**: Redis
- **Message Queue**: RabbitMQ
- **Email Service**: Nodemailer
- **File Storage**: Local/AWS S3
- **Migration**: node-pg-migrate
- **Validation**: Joi

## 📋 Prerequisites

- Node.js v22.x (LTS)
- PostgreSQL
- Redis
- RabbitMQ
- SMTP Server (email provider testing Mailtrap)

## 🔧 Installation

1. **Clone repository**

   ```bash
   git clone <repository-url>
   cd openmusic-api
   ```

2. **Install dependencies**

   ```bash
   npm install
   ```

3. **Input your environment variables**

   file `.env` di root directory openmusic-api:

   ```env
   # Server Configuration
   HOST=localhost
   PORT=5000

   # Database Configuration
   PGUSER=postgres
   PGPASSWORD=your_db_password
   PGDATABASE=openmusic
   PGHOST=localhost
   PGPORT=5432

   # JWT Configuration
   ACCESS_TOKEN_KEY=your_access_token_key
   REFRESH_TOKEN_KEY=your_refresh_token_key

   # Redis Configuration
   REDIS_SERVER=localhost:6379

   # RabbitMQ Configuration
   RABBITMQ_SERVER=amqp://localhost

   # SMTP Configuration
   SMTP_HOST=smtp.gmail.com
   SMTP_PORT=587
   SMTP_USER=your_email@gmail.com
   SMTP_PASSWORD=your_app_password

   # AWS S3 Configuration (Optional)
   AWS_ACCESS_KEY_ID=your_aws_access_key
   AWS_SECRET_ACCESS_KEY=your_aws_secret_key
   AWS_REGION=your_aws_region
   AWS_BUCKET_NAME=your_bucket_name
   ```

   file `.env` di root directory openmusic-queue-consumer:

   ```env
    # Database configuration
    PGUSER=postgres
    PGHOST=localhost
    PGPASSWORD=input your password db
    PGDATABASE=openmusic
    PGPORT=5432

    # Message Queue configuration
    RABBITMQ_SERVER=amqp://guest:guest@localhost:5672

    # SMTP Mail configuration
    SMTP_HOST=sandbox.smtp.mailtrap.io
    SMTP_PORT=2525
    SMTP_USER= input your username SMTP mailtrap
    SMTP_PASSWORD= input your password mailtrap SMTP

   ```

4. **Setup database**

   ```bash
   # Create database in terminal postgres
   createdb openmusic

   # Run migrations
   npm run migrate up
   ```

5. **Start the application**

   ```bash
   npm run start:dev
   ```

6. **Start consumer (for export feature)**
   ```bash
   cd consumer
   npm install
   npm start:dev
   ```

## 📁 Project Structure

```
openmusic-api/
├── migrations/              # Database migrations
├── src/
│   ├── modules/
│   │   ├── albums/         # Album routes & handlers
│   │   ├── songs/          # Song routes & handlers
│   │   ├── users/          # User routes & handlers
│   │   ├── authentications/# Auth routes & handlers
│   │   ├── playlists/      # Playlist routes & handlers
│   │   ├── collaborations/ # Collaboration routes & handlers
│   │   └── exports/        # Export routes & handlers
│   ├── services/           # Business logic
│   ├── validator/          # Request validation
│   ├── exceptions/         # Custom exceptions
│   └── server.js          # Server configuration
├── uploads/              # Local file storage
├── package.json
├── .env.example
└── README.md


openmusic-queue-consumer/
├── src/
│   ├── consumer.js
│   └── services/
│       ├── MailSender.js
│       └── Playlists/
│           └── PlaylistsService.js
├── package.json
└── README.md
```

## 🔄 Database Schema

### Tables

1. **albums**

   - id (VARCHAR, PRIMARY KEY)
   - name (VARCHAR, NOT NULL)
   - year (INTEGER, NOT NULL)
   - cover_url (VARCHAR)

2. **songs**

   - id (VARCHAR, PRIMARY KEY)
   - title (VARCHAR, NOT NULL)
   - year (INTEGER, NOT NULL)
   - genre (VARCHAR, NOT NULL)
   - performer (VARCHAR, NOT NULL)
   - duration (INTEGER)
   - album_id (VARCHAR, FOREIGN KEY)

3. **users**

   - id (VARCHAR, PRIMARY KEY)
   - username (VARCHAR, UNIQUE, NOT NULL)
   - password (VARCHAR, NOT NULL)
   - fullname (VARCHAR, NOT NULL)

4. **authentications**

   - token (VARCHAR, PRIMARY KEY)

5. **playlists**

   - id (VARCHAR, PRIMARY KEY)
   - name (VARCHAR, NOT NULL)
   - owner (VARCHAR, FOREIGN KEY, NOT NULL)

6. **playlist_songs**

   - id (VARCHAR, PRIMARY KEY)
   - playlist_id (VARCHAR, FOREIGN KEY)
   - song_id (VARCHAR, FOREIGN KEY)

7. **collaborations**

   - id (VARCHAR, PRIMARY KEY)
   - playlist_id (VARCHAR, FOREIGN KEY)
   - user_id (VARCHAR, FOREIGN KEY)

8. **playlist_song_activities**

   - id (VARCHAR, PRIMARY KEY)
   - playlist_id (VARCHAR, FOREIGN KEY)
   - song_id (VARCHAR, FOREIGN KEY)
   - user_id (VARCHAR, FOREIGN KEY)
   - action (VARCHAR, NOT NULL)
   - time (TIMESTAMP, DEFAULT NOW())

9. **user_album_likes**
   - id (VARCHAR, PRIMARY KEY)
   - user_id (VARCHAR, FOREIGN KEY)
   - album_id (VARCHAR, FOREIGN KEY)

## 📖 API Documentation

### Authentication Endpoints

| Method | Endpoint           | Description          |
| ------ | ------------------ | -------------------- |
| POST   | `/users`           | Register new user    |
| POST   | `/authentications` | Login user           |
| PUT    | `/authentications` | Refresh access token |
| DELETE | `/authentications` | Logout user          |

### Album Endpoints

| Method | Endpoint              | Description           |
| ------ | --------------------- | --------------------- |
| POST   | `/albums`             | Create new album      |
| GET    | `/albums/{id}`        | Get album by ID       |
| PUT    | `/albums/{id}`        | Update album          |
| DELETE | `/albums/{id}`        | Delete album          |
| POST   | `/albums/{id}/covers` | Upload album cover    |
| POST   | `/albums/{id}/likes`  | Like album            |
| DELETE | `/albums/{id}/likes`  | Unlike album          |
| GET    | `/albums/{id}/likes`  | Get album likes count |

### Song Endpoints

| Method | Endpoint      | Description                 |
| ------ | ------------- | --------------------------- |
| POST   | `/songs`      | Create new song             |
| GET    | `/songs`      | Get all songs (with search) |
| GET    | `/songs/{id}` | Get song by ID              |
| PUT    | `/songs/{id}` | Update song                 |
| DELETE | `/songs/{id}` | Delete song                 |

### Playlist Endpoints

| Method | Endpoint                     | Description               |
| ------ | ---------------------------- | ------------------------- |
| POST   | `/playlists`                 | Create new playlist       |
| GET    | `/playlists`                 | Get user playlists        |
| DELETE | `/playlists/{id}`            | Delete playlist           |
| POST   | `/playlists/{id}/songs`      | Add song to playlist      |
| GET    | `/playlists/{id}/songs`      | Get playlist songs        |
| DELETE | `/playlists/{id}/songs`      | Remove song from playlist |
| GET    | `/playlists/{id}/activities` | Get playlist activities   |

### Collaboration Endpoints

| Method | Endpoint          | Description         |
| ------ | ----------------- | ------------------- |
| POST   | `/collaborations` | Add collaborator    |
| DELETE | `/collaborations` | Remove collaborator |

### Export Endpoints

| Method | Endpoint                 | Description              |
| ------ | ------------------------ | ------------------------ |
| POST   | `/export/playlists/{id}` | Export playlist to email |

## 🔍 Query Parameters

### Songs Search

- `?title={search_term}` - Search by song title
- `?performer={search_term}` - Search by performer
- Combined search is supported

## 📝 Request/Response Examples

### Create Album

```http
POST /albums
Content-Type: application/json

{
  "name": "Viva la Vida",
  "year": 2008
}
```

Response:

```json
{
  "status": "success",
  "data": {
    "albumId": "album-Mk8AnmCp210PwT6B"
  }
}
```

### Get Album with Songs

```http
GET /albums/album-Mk8AnmCp210PwT6B
```

Response:

```json
{
  "status": "success",
  "data": {
    "album": {
      "id": "album-Mk8AnmCp210PwT6B",
      "name": "Viva la Vida",
      "year": 2008,
      "coverUrl": "http://localhost:5000/upload/images/cover-1234567890.jpg",
      "songs": [
        {
          "id": "song-Qbax5Oy7L8WKf74l",
          "title": "Life in Technicolor",
          "performer": "Coldplay"
        }
      ]
    }
  }
}
```

## 🔒 Authentication

API menggunakan JWT untuk autentikasi. Untuk endpoint yang memerlukan autentikasi, sertakan token di header:

```http
Authorization: Bearer <access_token>
```

## ⚡ Caching Strategy

- **Redis Cache**: Digunakan untuk cache jumlah likes album
- **Cache Duration**: 30 menit
- **Cache Headers**: Response dari cache memiliki header `X-Data-Source: cache`
- **Cache Invalidation**: Cache dihapus otomatis saat ada perubahan data

## 📧 Export Feature

Fitur ekspor playlist menggunakan:

- **Message Queue**: RabbitMQ untuk background processing
- **Email Service**: Nodemailer untuk pengiriman email
- **Export Format**: JSON file berisi data playlist dan lagu

## 🧪 Testing

API sudah dilengkapi dengan collection Postman untuk testing. Import file **Postman Collection** dan **Environment** ke Postman untuk testing semua endpoints.

### 📂 File Testing

- `OpenMusic API V3 Test.postman_collection.json`
- `OpenMusic API V3 Test Environment.postman_environment.json`

Keduanya ada di **root repository**.

### 🔗 Cara Import Collection & Environment

1. Buka **Postman** → Klik tombol **Import**.
2. Pilih kedua file JSON di atas, lalu klik **Open** → **Import**.
3. Pastikan environment **OpenMusic API V3 Test** muncul di daftar environment Postman.

### ⚙️ Konfigurasi Environment

1. Buka environment **OpenMusic API V3 Test** di Postman.
2. Edit variabel **`exportEmail`** dengan email kamu.
   > Digunakan untuk menguji fitur ekspor playlist agar email terkirim ke alamat kamu.

### 📁 Konfigurasi Working Directory untuk Upload File

1. Siapkan folder lokal berisi file untuk pengujian upload:
   - `picture.jpg` → Cover album valid
   - `picture-large.jpg` → File gambar besar
   - `text-small.txt` → File non-gambar
2. Di Postman buka **File → Settings → General**.
3. Scroll ke bawah bagian **Working Directory**, klik **Choose** dan pilih folder tempat kamu menyimpan file di atas.
4. Simpan pengaturan. Postman akan otomatis membaca file tersebut saat test dijalankan.

### ▶️ Menjalankan Test

1. Jalankan server `openmusic-api` dan `openmusic-queue-consumer`.
2. Di Postman, pilih environment **OpenMusic API V3 Test**.
3. Buka **OpenMusic API V3 Test Collection**.
4. Klik **Run Collection** untuk menjalankan seluruh pengujian otomatis.

## 🔧 Development

### Run in Development Mode

```bash
npm run start:dev
```

### Run Migrations

```bash
# Up
npm run migrate up

# Down
npm run migrate down
```

### Environment Setup

Copy `.env.example` to `.env` dan sesuaikan konfigurasi sesuai environment Anda.

## 📦 Dependencies

### Main Dependencies

- `@hapi/hapi` - Web framework
- `pg` - PostgreSQL client
- `node-pg-migrate` - Database migrations
- `joi` - Data validation
- `jsonwebtoken` - JWT implementation
- `bcrypt` - Password hashing
- `redis` - Redis client
- `amqplib` - RabbitMQ client
- `nodemailer` - Email service
- `dotenv` - Environment variables
- `@hapi/inert` - File upload support
- `aws-sdk` - AWS SDK

### Dev Dependencies

- `eslint` - Code linting
- `nodemon` - Development server

## 🚀 Deployment

1. Setup production environment variables
2. Run database migrations
3. Start Redis and RabbitMQ services
4. Deploy both API server and consumer
5. Configure reverse proxy (nginx/apache)
6. Setup SSL certificates

## 📋 Performance Optimization

- **Database Indexing**: Proper indexes on frequently queried columns
- **Connection Pooling**: PostgreSQL connection pooling
- **Caching**: Redis cache for expensive operations
- **File Storage**: AWS S3 for production file storage
- **Message Queue**: Background processing for heavy tasks

## 🤝 Contributing

1. Fork the repository
2. Create feature branch (`git checkout -b feature/music-feature`)
3. Commit changes (`git commit -m 'Add music feature'`)
4. Push to branch (`git push origin feature/music-feature`)
5. Open Pull Request

## 📞 Support

For support and questions:

- Create an issue in the repository
- Contact the development team
- Check the documentation

---

**OpenMusic API** - Making music accessible for everyone! 🎵
