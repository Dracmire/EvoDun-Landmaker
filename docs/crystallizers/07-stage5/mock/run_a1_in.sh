#!/bin/bash
cd /tmp/mock25d
for r in 27 20 17 6 5; do OUTD=/tmp/mock25d/a1/ps2/r$r PS=2 python3 gen25d_a1.py $r > /tmp/mock25d/a1/log_$r.txt 2>&1 || echo "FAIL $r"; done
