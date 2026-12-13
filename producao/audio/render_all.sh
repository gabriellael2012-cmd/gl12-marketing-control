cd /tmp/claude-0/s/815608901319/scratchpad/rem
for c in AdMalibu AdStudios AdConsult; do npx remotion render src/index.ts $c ../ad3/out/$c.mp4 --concurrency=4 --timeout=120000 --log=error > ../ad3/out/$c.log 2>&1; echo DONE_$c >> ../ad3/out/status.txt; done
