// The Sallow launcher: the whole game is inside this program. It serves it to your browser
// at the same address every time (so saves stay put) and shuts itself down after you close the window.
package main

import (
	_ "embed"
	"net"
	"net/http"
	"os"
	"os/exec"
	"path/filepath"
	"strings"
	"sync/atomic"
	"time"
)

//go:embed game.html
var game []byte

const addr = "127.0.0.1:47941"
const url = "http://" + addr + "/"

// the page tells us it is still open every few seconds
const ping = `<script>setInterval(()=>fetch('/alive').catch(()=>{}),3000);fetch('/alive').catch(()=>{})</script></body>`

func open() {
	// a window of its own if Edge or Chrome is there, otherwise the usual browser
	pf, pf86, la := os.Getenv("ProgramFiles"), os.Getenv("ProgramFiles(x86)"), os.Getenv("LocalAppData")
	for _, p := range []string{
		filepath.Join(pf86, `Microsoft\Edge\Application\msedge.exe`), filepath.Join(pf, `Microsoft\Edge\Application\msedge.exe`),
		filepath.Join(pf, `Google\Chrome\Application\chrome.exe`), filepath.Join(pf86, `Google\Chrome\Application\chrome.exe`), filepath.Join(la, `Google\Chrome\Application\chrome.exe`),
	} {
		if _, err := os.Stat(p); err == nil {
			if exec.Command(p, "--app="+url, "--window-size=1440,900", "--autoplay-policy=no-user-gesture-required").Start() == nil {
				return
			}
		}
	}
	exec.Command("rundll32", "url.dll,FileProtocolHandler", url).Start()
}

func main() {
	ln, err := net.Listen("tcp", addr)
	for i := 0; err != nil && i < 12; i++ { // an earlier copy is still running: ask it to stop and take its place
		if r, e := http.Get(url + "quit"); e == nil {
			r.Body.Close()
		}
		time.Sleep(250 * time.Millisecond)
		ln, err = net.Listen("tcp", addr)
	}
	if err != nil {
		open()
		return
	}
	page := []byte(strings.Replace(string(game), "</body>", ping, 1))
	var last atomic.Int64
	last.Store(time.Now().Unix() + 60)
	http.HandleFunc("/alive", func(w http.ResponseWriter, r *http.Request) { last.Store(time.Now().Unix()); w.WriteHeader(204) })
	http.HandleFunc("/quit", func(w http.ResponseWriter, r *http.Request) {
		w.WriteHeader(204)
		go func() { time.Sleep(100 * time.Millisecond); os.Exit(0) }()
	})
	http.HandleFunc("/", func(w http.ResponseWriter, r *http.Request) {
		if r.URL.Path != "/" {
			http.NotFound(w, r)
			return
		}
		w.Header().Set("Content-Type", "text/html; charset=utf-8")
		w.Header().Set("Cache-Control", "no-store")
		w.Write(page)
	})
	go func() {
		for range time.Tick(5 * time.Second) {
			if time.Now().Unix()-last.Load() > 25 {
				os.Exit(0)
			}
		}
	}()
	go func() { time.Sleep(150 * time.Millisecond); open() }()
	http.Serve(ln, nil)
}
