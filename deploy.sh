#!/bin/bash

echo "========================================"
echo " Adaptive Exam System - Railway Deploy"
echo "========================================"
echo

echo "Step 1: Building application..."
cd backend
mvn clean package -DskipTests

if [ $? -ne 0 ]; then
    echo "Build failed!"
    exit 1
fi

echo "Build successful!"
echo

echo "Step 2: Please follow these steps:"
echo "1. Go to https://railway.app and create account"
echo "2. Click 'New Project' -> 'Deploy from GitHub repo'"
echo "3. Connect your GitHub repository"
echo "4. Add MySQL database in Railway dashboard"
echo "5. Set environment variables:"
echo "   DATABASE_URL=your_mysql_url"
echo "   DB_USERNAME=your_username"
echo "   DB_PASSWORD=your_password"
echo

echo "Step 3: Your app will be live at the URL Railway provides!"
echo