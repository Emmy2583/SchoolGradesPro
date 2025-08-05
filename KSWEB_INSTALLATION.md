# EduManage - Install on Android Phone with KSWEB

## Step 1: Download KSWEB on Your Phone

1. Open Google Play Store on your Android phone
2. Search for "KSWEB" and install it
3. Open KSWEB app after installation

## Step 2: Download the App Files

You have two options to get the app files on your phone:

### Option A: Download from GitHub (Recommended)
1. On your phone's browser, go to this project's GitHub repository
2. Click the green "Code" button
3. Select "Download ZIP"
4. Extract the ZIP file to your phone's storage

### Option B: Transfer from Computer
1. Download all the project files from this Replit to your computer
2. Connect your phone to computer via USB
3. Copy the entire project folder to your phone

## Step 3: Set Up KSWEB

1. Open KSWEB app on your phone
2. Tap the "Start" button to start the web server
3. Go to Settings (gear icon) and configure:
   - **Web Server**: Enable Apache/Nginx
   - **PHP**: Enable PHP 8.x
   - **MySQL**: Enable MySQL/MariaDB
   - **Port**: Use default port 8080

## Step 4: Upload App Files

1. In KSWEB, tap "File Manager"
2. Navigate to the web directory (usually `/htdocs/`)
3. Upload or copy your EduManage project files here
4. Make sure all files are in the correct structure

## Step 5: Set Up the Database

1. In KSWEB, tap "MySQL" or "Database"
2. Create a new database called `edumanage`
3. Import the `setup.sql` file from your project
4. This will create all tables and sample data

## Step 6: Configure Environment Variables

Create a `.env` file in your project root with these settings:

```
DB_HOST=localhost
DB_PORT=3306
DB_USER=root
DB_PASSWORD=
DB_NAME=edumanage
NODE_ENV=production
```

## Step 7: Install Dependencies

1. Open KSWEB terminal (if available) or use a terminal app
2. Navigate to your project directory
3. Run: `npm install`
4. Run: `npm run build` (if needed)

## Step 8: Start the Application

1. In KSWEB, make sure the web server is running
2. Open your phone's browser
3. Go to: `http://localhost:8080`
4. You should see the EduManage login page

## Default Login Credentials

- **Principal**: principal@school.edu
- **Teachers**: 
  - math.teacher@school.edu
  - english.teacher@school.edu  
  - science.teacher@school.edu

## Troubleshooting

### App Won't Start
- Check if all KSWEB services are running (Apache, PHP, MySQL)
- Verify database connection in the `.env` file
- Check file permissions in KSWEB file manager

### Database Errors
- Make sure MySQL is running in KSWEB
- Import the `setup.sql` file again
- Check database name matches `.env` file

### Can't Access from Other Devices
- In KSWEB settings, enable "External Access"
- Use your phone's IP address instead of localhost
- Example: `http://192.168.1.100:8080`

## Using the App

1. **Principal Login**: Manage students, terms, and view all data
2. **Teacher Login**: Enter grades for your subjects
3. **Parent Access**: Search for students by ID (STU001, STU002, etc.)

## Sample Data Included

- 3 Teachers (Math, English, Science)
- 3 Students (STU001, STU002, STU003)
- 1 Active Term (Fall 2024)
- Sample grades for demonstration

## Need Help?

- Check KSWEB documentation for server setup
- Verify all services are running in KSWEB
- Make sure database is properly configured
- Check browser console for any JavaScript errors