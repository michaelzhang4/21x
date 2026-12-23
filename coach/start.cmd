@echo off
rem Opens the chess course in your browser. Only this PC can see it. Close this window to stop it.
cd /d "C:\Users\zhang\Documents\my_stuff\21x"
start "" "http://localhost:8000/coach/"
python -m http.server 8000 --bind 127.0.0.1
pause
