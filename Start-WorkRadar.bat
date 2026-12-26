@echo off
title WorkRadar Local Server
start "" "http://localhost:4173/"
powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0server.ps1" -Port 4173
