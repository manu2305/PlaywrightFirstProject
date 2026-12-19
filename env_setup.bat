
@echo off
echo =====================================
echo   Playwright Environment Setup
echo =====================================

echo.
echo Installing dotenv...
call npm install dotenv

echo.
echo Installing Faker...
call npm install @faker-js/faker

echo.
echo Installing Luxon...
call npm install luxon

echo.
echo Installing AJV, CSV Parse and XLSX...
call npm install ajv csv-parse xlsx

echo.
echo Installing Accessibility Testing...
call npm install @axe-core/playwright

echo.
echo Installing Allure Playwright...
call npm install allure-playwright

echo.
echo Installing Node Types...
call npm install -D @types/node

echo.
echo Installing Playwright Browsers...
call npx playwright install

echo.
echo Installing MySQL2...
call npm install mysql2

echo.
echo =====================================
echo   Environment Setup Completed!
echo =====================================

pause
