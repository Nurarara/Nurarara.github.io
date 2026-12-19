# London Sky Symphony

[Listen live](https://nurarara.github.io/sky-symphony/) · [Play the recording](https://nurarara.github.io/sky-symphony/?replay)

Tap **Tap to listen** to enable sound. On iPhone, turn off silent mode. Select an aircraft to see its callsign, type, altitude, speed, vertical motion and pitch. Tap the status pill to switch between live and recorded traffic.

**For a Reel**, turn the phone upright, start audio, choose Calm or Pulse and tap the circular record icon. Start the phone’s screen recorder with device audio enabled. Tap the map or press Escape to restore the controls. The page hides its interface without capturing or uploading media. Fullscreen uses the browser API where available and falls back to the clean view.

## Music and motion

The radar covers 30 nautical miles around Charing Cross. Canvas draws all airborne positions in the circle and moves them using speed and track, easing toward each new observation. Prediction stops after 14 seconds without a fix. Trails show up to 90 seconds of local history. The sweep and expanding note rings turn off for reduced motion.

The nearest 24 aircraft play a D major pentatonic scale from D2 to D6. Altitude controls pitch, longitude controls stereo placement and distance controls gain. The 90 BPM clock rounds each speed-based interval to eighth notes. Calm doubles those intervals and raises the reverb. Pulse adds a kick on the first beat of each bar. Climbs above 500 ft/min use filtered triangles, descents below −500 use FM bells and level flights use soft plucks. Two detuned D tones sit underneath. All sound is synthesized locally.

## Data and limits

Flight data © [adsb.lol contributors](https://www.adsb.lol/), available under the [Open Database License 1.0](https://opendatacommons.org/licenses/odbl/1-0/). The reduced observation database in [sample.json](sample.json) is distributed under the same licence. Map © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright), via [OpenFreeMap](https://openfreemap.org/) and [OpenMapTiles](https://openmaptiles.org/). The local map contains roads and Thames geometry. Airport positions are approximate. This is an artwork and unsuitable for navigation.

The original airplanes.live endpoint required an API key in testing. The public adsb.lol API supplied real positions but disallowed direct cross-origin browser reads. The deployed [Cloudflare Worker](worker.js) accepts only GET for one London point, discards unrelated fields, caches for five seconds per warm isolate and permits cross-origin reads. The public upstream has a [500 requests per IP per day allowance](https://www.adsb.lol/docs/open-data/api). Shared egress, provider outages and quotas may trigger replay. For sustained traffic request a higher allowance and configure authentication server-side. Keep credentials out of static files.

Each open page requests a snapshot every 10 seconds. Failed attempts back off for 20 and 40 seconds. Three failures start replay. The replay loops 60 actual snapshots at ten-second playback intervals. Source UTC timestamps are preserved, so gaps can vary with receiver refreshes and network retries. Run `python3 capture.py` here to replace the recording. Let it finish before deploying. After a successful online visit and service worker installation, reload offline for replay. Clear site data if testing a first visit.

## Run or deploy

Serve the folder with `python3 -m http.server 8000` and open [localhost](http://localhost:8000/). No package installation or build step is needed. The published folder lives under sky-symphony in the Nurarara.github.io Pages repository. For a standalone repo, push this folder’s contents to main and select Settings → Pages → Deploy from a branch → main → / (root). The relay is separately hosted. To self-host, deploy worker.js as a Cloudflare Worker module and change the feed hostname in app.js. Bump cacheName in sw.js whenever changing cached files.

## Change the city

Edit LAT, LON, RADIUS and CITY at the top of app.js. Update the exact path and upstream in worker.js and the capture URL in capture.py, then redeploy the Worker and capture fresh data. Replace the heading and social tags in index.html and take a new og.png screenshot. Replace the London-only airport list and map guard in app.js with local landmarks and a north-up map centred at the new coordinates. The current background spans 84 nautical miles. Adjust the map size constant for a different footprint.
