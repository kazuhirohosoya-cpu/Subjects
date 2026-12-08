@echo off
setlocal enabledelayedexpansion

rem スクリプトがあるフォルダー（カレント）へ移動
cd /d "%~dp0"

rem スクリプト自身の拡張子を除いたファイル名を取得
set "BASE_NAME=%~n0"

rem 先頭に "backup_" が付いている場合は取り除いて対象ファイル名とする
if /i "!BASE_NAME:~0,7!"=="backup_" (
    set "BASE_NAME=!BASE_NAME:~7!"
)

set "BACKUP_DIR=%~dp0backup"

rem backupフォルダーが存在しない場合は作成
if not exist "%BACKUP_DIR%" (
    mkdir "%BACKUP_DIR%"
)

rem 対象ファイルを検索して処理（.bat ファイルは除外）
for %%F in ("!BASE_NAME!.*") do (
    if /i not "%%~xF"==".bat" (
        
        rem PowerShellを使って正確な更新日時（yyyyMMdd_HHmmss形式）を取得
        for /f "usebackq delims=" %%T in (`powershell -NoProfile -Command "(Get-Item -LiteralPath '%%~fF').LastWriteTime.ToString('yyyyMMdd_HHmmss')"`) do (
            set "TIMESTAMP=%%T"
        )
        
        set "DEST_FILE=%BACKUP_DIR%\%%~nF_!TIMESTAMP!%%~xF"
        
        rem すでに同名のバックアップが存在しない場合のみコピーを実行
        if not exist "!DEST_FILE!" (
            copy "%%~fF" "!DEST_FILE!" > nul
            echo [完了] %%~nxF -^> backup\%%~nF_!TIMESTAMP!%%~xF
        ) else (
            echo [スキップ] すでに存在します: backup\%%~nF_!TIMESTAMP!%%~xF
        )
    )
)

echo.
pause
