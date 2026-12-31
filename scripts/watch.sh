#!/bin/sh
# Watches a program that draws 60 frames a second, from outside: `watch.sh SECONDS COMMAND...`.
# macOS counts GPU time for every process, so any renderer can be measured the same way. Children count too.
set -eu
span=$1; shift
"$@" >/dev/null 2>&1 &
root=$!
trap 'kill $root 2>/dev/null || true' EXIT
sleep 5
pids=$(ps -axo pid=,ppid= | awk -v root="$root" '{up[$1]=$2} END {for (p in up) {q=p; while (q && q!=root) q=up[q]; if (q==root) printf "%s ", p}}')
gpu() { ioreg -c AGXDeviceUserClient -r -l -w0 | awk -v pids="$pids" '
  BEGIN {n=split(pids, a, " "); for (i=1;i<=n;i++) mine[a[i]]=1}
  /"AppUsage"/ {use=0; s=$0; while (match(s, /"accumulatedGPUTime"=[0-9]+/)) {use+=substr(s, RSTART+21, RLENGTH-21); s=substr(s, RSTART+RLENGTH)}}
  /"IOUserClientCreator"/ {match($0, /pid [0-9]+/); if (substr($0, RSTART+4, RLENGTH-4) in mine) sum+=use; use=0}
  END {printf "%.0f", sum}'; }
cpu() { ps -o time= -p "$(echo $pids | tr ' ' ,)" | awk -F: '{s=0; for (i=1;i<=NF;i++) s=s*60+$i; sum+=s} END {printf "%.2f", sum}'; }
memory() { for p in $pids; do /usr/bin/footprint -p "$p" 2>/dev/null | grep -m1 'Footprint:' || true; done | awk '{for (i=1;i<=NF;i++) if ($i=="Footprint:") {k=$(i+2)=="KB" ? 1/1024 : $(i+2)=="GB" ? 1024 : 1; sum+=$(i+1)*k}} END {printf "%.0f", sum}'; }
g=$(gpu); c=$(cpu)
sleep "$span"
awk -v a="$g" -v b="$(gpu)" -v c="$c" -v d="$(cpu)" -v s="$span" -v m="$(memory)" 'BEGIN {printf "{\"gpu_ms_a_frame\":%.2f,\"cpu_ms_a_frame\":%.2f,\"memory_mb\":%d}\n", (b-a)/1e6/s/60, (d-c)*1000/s/60, m}'
