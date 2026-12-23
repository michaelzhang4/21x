# Where this lives

The files are in `D:\21x-coach\coach`. `C:\Users\zhang\Documents\my_stuff\21x\coach` is only a link to them (a directory
junction), so that the app and the tools keep working with the paths they know. The D: drive has to be plugged in.

`D:\21x-coach` also has links back to the app's own folders (`js`, `vendor`, `model`, `tools`, `test`, `library`), because
some programs follow the link to the real place and look for them there.

## Deleting the course later

Remove the links first. Some programs follow a link when they delete a folder, and would empty the app's own folders.

1. In a Command Prompt (not PowerShell, where `rmdir` is a different command), remove each link. This leaves what it points to alone:

       rmdir "C:\Users\zhang\Documents\my_stuff\21x\coach"
       for %f in (js vendor model tools test library) do rmdir "D:\21x-coach\%f"

2. Check that `D:\21x-coach` now holds only `coach`, then delete `D:\21x-coach`.
