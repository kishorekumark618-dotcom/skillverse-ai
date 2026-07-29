@echo off
echo ===================================================
echo   SkillForge AI LMS - Production Local Launcher
echo ===================================================

set "JAVA_HOME=C:\Users\Noor\.antigravity-ide\extensions\redhat.java-1.55.0-win32-x64\jre\21.0.11-win32-x86_64"

echo Starting Backend Service (Port 8080)...
start "SkillForge Backend" /D "%~dp0skillforge-backend" "%JAVA_HOME%\bin\java.exe" -jar "skillforge-bootstrap\target\skillforge-bootstrap-0.0.1-SNAPSHOT.jar"

echo Starting Frontend Production Server (Port 3000)...
cd /d "%~dp0skillforge-frontend"
npm run start

