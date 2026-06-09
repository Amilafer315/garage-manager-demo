# ================================================================
# Asanka Motors — Local PostgreSQL Database Setup Script
# Run once to create the database, user, schema and seed data
#
# Usage:
#   .\setup-db.ps1 -PgSuperPassword "your_postgres_superuser_password"
#
# DB credentials are read from .env — copy .env.example to .env first.
# ================================================================

param(
    [Parameter(Mandatory=$true)]
    [string]$PgSuperPassword,
    [string]$PgSuperUser = "postgres",
    [string]$PgHost      = "127.0.0.1",
    [string]$PgPort      = "5432"
)

$PSQL    = "C:\Program Files\PostgreSQL\17\bin\psql.exe"
$SQL_DIR = "$PSScriptRoot\src\db"
$ENV_FILE = "$PSScriptRoot\.env"

# Read DB credentials from .env
if (-not (Test-Path $ENV_FILE)) {
    Write-Error ".env file not found at $ENV_FILE — copy .env.example to .env and fill in credentials."
    exit 1
}

$DB_NAME = "asankamotors"
$DB_USER = "asanka"
$DB_PASS = ""

Get-Content $ENV_FILE | ForEach-Object {
    if ($_ -match '^DB_NAME=(.+)$') { $DB_NAME = $Matches[1] }
    if ($_ -match '^DB_USER=(.+)$') { $DB_USER = $Matches[1] }
    if ($_ -match '^DB_PASSWORD=(.+)$') { $DB_PASS = $Matches[1] }
}

if (-not $DB_PASS) {
    Write-Error "DB_PASSWORD not found in .env"
    exit 1
}

Write-Host ""
Write-Host "======================================" -ForegroundColor Yellow
Write-Host "  Asanka Motors — Database Setup" -ForegroundColor Yellow
Write-Host "======================================" -ForegroundColor Yellow
Write-Host ""

# Step 1: Create user
Write-Host "[1/5] Creating database user '$DB_USER'..." -ForegroundColor Green
$env:PGPASSWORD = $PgSuperPassword
& $PSQL -h $PgHost -p $PgPort -U $PgSuperUser -d postgres -c "DO `$`$ BEGIN IF NOT EXISTS (SELECT FROM pg_catalog.pg_roles WHERE rolname = '$DB_USER') THEN CREATE USER $DB_USER WITH PASSWORD '$DB_PASS'; END IF; END `$`$;"

# Step 2: Create database
Write-Host "[2/5] Creating database '$DB_NAME'..." -ForegroundColor Green
& $PSQL -h $PgHost -p $PgPort -U $PgSuperUser -d postgres -c "SELECT 'CREATE DATABASE $DB_NAME OWNER $DB_USER' WHERE NOT EXISTS (SELECT FROM pg_database WHERE datname = '$DB_NAME')`gexec"

# Step 3: Grant privileges
Write-Host "[3/5] Granting privileges..." -ForegroundColor Green
& $PSQL -h $PgHost -p $PgPort -U $PgSuperUser -d postgres -c "GRANT ALL PRIVILEGES ON DATABASE $DB_NAME TO $DB_USER;"
Remove-Item Env:\PGPASSWORD -ErrorAction SilentlyContinue

# Step 4: Run schema
Write-Host "[4/5] Creating schema and tables..." -ForegroundColor Green
$env:PGPASSWORD = $DB_PASS
& $PSQL -h $PgHost -p $PgPort -U $DB_USER -d $DB_NAME -f "$SQL_DIR\schema.sql"
& $PSQL -h $PgHost -p $PgPort -U $DB_USER -d $DB_NAME -f "$SQL_DIR\schema_additions.sql"

# Step 5: Seed data
Write-Host "[5/5] Seeding data..." -ForegroundColor Green
& $PSQL -h $PgHost -p $PgPort -U $DB_USER -d $DB_NAME -f "$SQL_DIR\seed.sql"
& $PSQL -h $PgHost -p $PgPort -U $DB_USER -d $DB_NAME -f "$SQL_DIR\seed_parts.sql"
Remove-Item Env:\PGPASSWORD -ErrorAction SilentlyContinue

Write-Host ""
Write-Host "======================================" -ForegroundColor Green
Write-Host "  Database setup complete!" -ForegroundColor Green
Write-Host "  DB:   $DB_NAME" -ForegroundColor Green
Write-Host "  User: $DB_USER" -ForegroundColor Green
Write-Host "  Host: ${PgHost}:${PgPort}" -ForegroundColor Green
Write-Host "======================================" -ForegroundColor Green
Write-Host ""
Write-Host "Next steps:" -ForegroundColor Yellow
Write-Host "  cd server && npm run dev   # start backend" -ForegroundColor White
Write-Host "  npm run dev                # start frontend (new terminal)" -ForegroundColor White
Write-Host ""
