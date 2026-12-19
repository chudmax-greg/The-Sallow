# The Sallow.exe

A small Windows program with the whole game inside it. It serves the game to Edge or Chrome
at http://127.0.0.1:47932/ (the same address every time, so saves stay put), opens it in a
window of its own, and quits about 25 seconds after that window closes.

To rebuild it after `node build.js` (needs Go 1.21 or newer):

    cp Fifty_Winters.html tools/launcher/game.html
    cd tools/launcher
    GOOS=windows GOARCH=amd64 CGO_ENABLED=0 go build -trimpath -ldflags "-s -w -H windowsgui" -o "../../The Sallow.exe" .
