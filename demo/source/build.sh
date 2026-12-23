python3 - <<'PY'
import json
P=json.load(open('params.json'))
core=open('core.js',encoding='utf-8').read().split("if (typeof module !== 'undefined')")[0]
el=open('election.js',encoding='utf-8').read().split("if (typeof module !== 'undefined')")[0]
ui=open('ui.js',encoding='utf-8').read(); css=open('style.css',encoding='utf-8').read()
html=f'''<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Demonstrator: test election with end-to-end verification</title>
<meta name="claude:search" content="Teaching demonstrator of a polling station for voting with end-to-end verifiability: paper ballot, encryption by two devices, a key held by three key holders, a public log. You can find your code, verify the result at three levels and run teaching attacks. Similar to ElectionGuard and Helios.">
<style>{css}</style></head><body>
<header><h1>Test election with end-to-end verification</h1><span id="phase"></span><button id="orgToggle">Organiser mode</button></header>
<nav id="tabs"></nav><main id="main"></main><div id="toast"></div><div id="printArea"></div>
<script id="embedded-record" type="application/json">null</script>
<script>
'use strict';
// WitnessCount project. Teaching demonstrator of a polling station following the project specification and protocol DP-1b.
// One file, no server and no external libraries. Not for real elections.
const PARAMS = {json.dumps(P)};
{core}
{el}
{ui}
</script></body></html>'''
open('demo.html','w',encoding='utf-8').write(html)
PY
