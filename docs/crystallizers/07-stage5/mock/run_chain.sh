#!/bin/bash
cd /tmp/mock25d
for ps in 2 1; do
  for r in 27 20 17 6 5; do
    mkdir -p chain/ps$ps/r$r
    s=$(date +%s)
    OUTD=/tmp/mock25d/chain/ps$ps/r$r PS=$ps python3 gen25d_chain.py $r > chain/ps$ps/r$r/log.txt 2>&1
    echo "ps=$ps room=$r exit=$? secs=$(( $(date +%s)-s ))" >> chain/run.log
  done
done
echo DONE >> chain/run.log
