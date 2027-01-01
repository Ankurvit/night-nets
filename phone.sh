adb shell cmd overlay enable com.android.internal.systemui.navbar.gestural; adb shell settings put system accelerometer_rotation 0; sleep 5
adb shell dumpsys package com.android.chrome | grep versionName | head -1
for v in live next; do (cd $v && python3 -m http.server 8123 >/dev/null 2>&1 & echo $! > /tmp/pid); sleep 2; timeout 900 python3 phone.py http://localhost:8123/index.html $v || echo "$v stopped"; adb exec-out screencap -p > shots/$v-last.png; kill $(cat /tmp/pid); pkill -f "http.server 8123"; sleep 2; done; true
