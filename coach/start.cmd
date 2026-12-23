@echo off
rem Opens the app at the course (its Learn tab) in your browser. Only this PC can see it. Close this window to stop it.
cd /d "C:\Users\zhang\Documents\my_stuff\21x"
start "" "http://localhost:8000/#/"
python -m http.server 8000 --bind 127.0.0.1
pause
