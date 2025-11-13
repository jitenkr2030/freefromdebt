# Production Database Configuration for FreeFromDebt

## Database Options

### 1. PostgreSQL (Recommended for Production)
```env
DATABASE_URL="postgresql://username:password@localhost:5432/freefromdebt?schema=public"
```

### 2. MySQL
```env
DATABASE_URL="mysql://username:password@localhost:3306/freefromdebt"
```

### 3. SQLite (Development Only)
```env
DATABASE_URL="file:./dev.db"
```

## Setup Instructions

### PostgreSQL Setup

1. **Install PostgreSQL**
   ```bash
   # Ubuntu/Debian
   sudo apt-get install postgresql postgresql-contrib
   
   # macOS
   brew install postgresql
   
   # Windows
   # Download from https://www.postgresql.org/download/windows/
   ```

2. **Create Database and User**
   ```sql
   -- Connect to PostgreSQL
   sudo -u postgres psql
   
   -- Create database
   CREATE DATABASE freefromdebt;
   
   -- Create user
   CREATE USER freefromdebt_user WITH PASSWORD 'your_secure_password';
   
   -- Grant privileges
   GRANT ALL PRIVILEGES ON DATABASE freefromdebt TO freefromdebt_user;
   
   -- Exit
   \q
   ```

3. **Update Environment Variables**
   ```env
   DATABASE_URL="postgresql://freefromdebt_user:your_secure_password@localhost:5432/freefromdebt?schema=public"
   ```

### MySQL Setup

1. **Install MySQL**
   ```bash
   # Ubuntu/Debian
   sudo apt-get install mysql-server
   
   # macOS
   brew install mysql
   
   # Windows
   # Download from https://dev.mysql.com/downloads/mysql/
   ```

2. **Create Database and User**
   ```sql
   -- Connect to MySQL
   mysql -u root -p
   
   -- Create database
   CREATE DATABASE freefromdebt;
   
   -- Create user
   CREATE USER 'freefromdebt_user'@'localhost' IDENTIFIED BY 'your_secure_password';
   
   -- Grant privileges
   GRANT ALL PRIVILEGES ON freefromdebt.* TO 'freefromdebt_user'@'localhost';
   
   -- Exit
   EXIT;
   ```

3. **Update Environment Variables**
   ```env
   DATABASE_URL="mysql://freefromdebt_user:your_secure_password@localhost:3306/freefromdebt"
   ```

## Database Migrations

### For Production Deployment

1. **Generate Prisma Client**
   ```bash
   npx prisma generate
   ```

2. **Push Schema to Database**
   ```bash
   npx prisma db push
   ```

3. **Create Initial Migration (Recommended)**
   ```bash
   npx prisma migrate dev --name init
   ```

4. **Apply Migrations to Production**
   ```bash
   npx prisma migrate deploy
   ```

## Database Optimization

### Indexing
The following indexes are automatically created by Prisma:
- Primary keys on all tables
- Foreign key constraints
- Unique constraints

### Connection Pooling
Add connection pooling configuration to your environment variables:

```env
# Connection Pooling (PostgreSQL)
DATABASE_URL="postgresql://freefromdebt_user:your_secure_password@localhost:5432/freefromdebt?schema=public&connection_limit=10&pool_timeout=20"
```

### Backup Strategy

#### PostgreSQL Backup
```bash
# Create backup
pg_dump freefromdebt > freefromdebt_backup.sql

# Restore backup
psql freefromdebt < freefromdebt_backup.sql
```

#### MySQL Backup
```bash
# Create backup
mysqldump -u freefromdebt_user -p freefromdebt > freefromdebt_backup.sql

# Restore backup
mysql -u freefromdebt_user -p freefromdebt < freefromdebt_backup.sql
```

## Security Considerations

1. **Use Strong Passwords**: Always use strong, unique passwords for database users
2. **Limit Database Access**: Restrict database access to application servers only
3. **Use SSL**: Enable SSL for database connections in production
4. **Regular Backups**: Set up automated daily backups
5. **Monitor Performance**: Monitor database performance and optimize queries

## Environment-Specific Configurations

### Development
```env
DATABASE_URL="file:./dev.db"
NODE_ENV="development"
```

### Production
```env
DATABASE_URL="postgresql://freefromdebt_user:your_secure_password@localhost:5432/freefromdebt?schema=public"
NODE_ENV="production"
```

### Testing
```env
DATABASE_URL="file:./test.db"
NODE_ENV="test"
```

## Troubleshooting

### Common Issues

1. **Connection Refused**
   - Check if database server is running
   - Verify connection parameters
   - Check firewall settings

2. **Permission Denied**
   - Verify user has proper privileges
   - Check database and table permissions

3. **Migration Failures**
   - Ensure database schema is compatible
   - Check for conflicting migrations
   - Backup database before major changes

### Performance Tips

1. **Use Connection Pooling**: Reduces connection overhead
2. **Optimize Queries**: Use Prisma's query optimization features
3. **Monitor Slow Queries**: Identify and optimize slow queries
4. **Regular Maintenance**: Run VACUUM (PostgreSQL) or OPTIMIZE TABLE (MySQL)

## Cloud Database Options

### Amazon RDS
```env
DATABASE_URL="postgresql://username:password@your-rds-endpoint.rds.amazonaws.com:5432/freefromdebt"
```

### Google Cloud SQL
```env
DATABASE_URL="postgresql://username:password@your-cloudsql-instance:5432/freefromdebt"
```

### DigitalOcean Managed Databases
```env
DATABASE_URL="postgresql://username:password@your-digitalocean-db-do-user-123456-0.db.ondigitalocean.com:25060/freefromdebt"
```

Choose the database solution that best fits your deployment needs and budget.