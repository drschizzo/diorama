#!/bin/sh
# Montage v2 (« Any subject. One sentence. ») → film/paper-dioramas-v2.mp4
#   0 s     Apollo 11 en contre-plongée (l'image forte d'abord)
#   1,8 s   cinq livres, 0,7 s chacun
#   5,3 s   la commande tapée en grand, puis un seul plan du Mont-Saint-Michel : il se construit,
#           le jour passe en accéléré, la marée monte au crépuscule (rampe de temps, sans coupe)
#   15,1 s  cinq livres avec leur commande en sous-titre (2,4 → 1,6 s)
#   25,1 s  l'étagère, puis le carton final
cd "$(dirname "$0")/rushes"
R="-r 30"
ffmpeg -y -loglevel error \
 -i v2-h1-apollo.mp4 -i b1-kheops.mp4 -i b4-berlin.mp4 -i b5-kiyomizu.mp4 -i d2-envol.mp4 -i v2-r5-machu.mp4 \
 -i c-invite.mp4 -i v2-m1-mont-continu.mp4 -i v2-m1-mont-continu.mp4 \
 -i v2-s1-expo.mp4 -i v2-s2-cassini.mp4 -i v2-s3-cellule.mp4 -i v2-s4-canyon.mp4 -i v2-s5-llm.mp4 \
 -loop 1 $R -i st-expo.png -loop 1 $R -i st-cassini.png -loop 1 $R -i st-cellule.png -loop 1 $R -i st-canyon.png -loop 1 $R -i st-llm.png \
 -i e1-etagere.mp4 -i c-fin.mp4 \
 -f lavfi -i anullsrc=r=48000:cl=stereo \
 -filter_complex "
  [0]trim=0:1.8,setpts=PTS-STARTPTS[a];
  [1]trim=0.3:1.0,setpts=PTS-STARTPTS[r1]; [2]trim=0.3:1.0,setpts=PTS-STARTPTS[r2]; [3]trim=0.3:1.0,setpts=PTS-STARTPTS[r3];
  [4]trim=1.0:1.7,setpts=PTS-STARTPTS[r4]; [5]trim=0.15:0.85,setpts=PTS-STARTPTS[r5];
  [6]trim=0:1.8,setpts=PTS-STARTPTS[inv]; [7]trim=0:8.0,setpts=PTS-STARTPTS[m1];
  [14]format=rgba,trim=0:2.4,fade=t=in:st=0.1:d=0.2:alpha=1,setpts=PTS-STARTPTS[t1]; [9]trim=0:2.4,setpts=PTS-STARTPTS[v1]; [v1][t1]overlay=format=auto[s1];
  [15]format=rgba,trim=0:2.2,fade=t=in:st=0.1:d=0.2:alpha=1,setpts=PTS-STARTPTS[t2]; [10]trim=0:2.2,setpts=PTS-STARTPTS[v2]; [v2][t2]overlay=format=auto[s2];
  [16]format=rgba,trim=0:2.0,fade=t=in:st=0.1:d=0.2:alpha=1,setpts=PTS-STARTPTS[t3]; [11]trim=0:2.0,setpts=PTS-STARTPTS[v3]; [v3][t3]overlay=format=auto[s3];
  [17]format=rgba,trim=0:1.8,fade=t=in:st=0.1:d=0.2:alpha=1,setpts=PTS-STARTPTS[t4]; [12]trim=0:1.8,setpts=PTS-STARTPTS[v4]; [v4][t4]overlay=format=auto[s4];
  [18]format=rgba,trim=0:1.6,fade=t=in:st=0.1:d=0.2:alpha=1,setpts=PTS-STARTPTS[t5]; [13]trim=0:1.6,setpts=PTS-STARTPTS[v5]; [v5][t5]overlay=format=auto[s5];
  [19]setpts=(PTS-STARTPTS)/2.4,fps=30,trim=0:1.58,setpts=PTS-STARTPTS[et];
  [a][r1][r2][r3][r4][r5][inv][m1][s1][s2][s3][s4][s5]concat=n=13:v=1:a=0,fps=30,format=yuv420p,settb=1/30[tete];
  [et]format=yuv420p,settb=1/30,split[etA][etB0];
  [etA]trim=0:1.18,setpts=PTS-STARTPTS[EA];
  [etB0]trim=1.18:1.58,setpts=PTS-STARTPTS[EB];
  [20]format=yuva420p,settb=1/30,split[F0][F1];
  [F0]trim=0:0.4,setpts=PTS-STARTPTS,fade=t=in:st=0:d=0.4:alpha=1[FB];
  [F1]trim=0.4:2.4,setpts=PTS-STARTPTS,format=yuv420p[FC];
  [EB][FB]overlay=format=yuv420:shortest=1[X];
  [tete][EA][X][FC]concat=n=4:v=1:a=0,format=yuv420p[v]" \
 -map "[v]" -map 21:a -shortest -c:v libx264 -preset slow -crf 19 -profile:v high -pix_fmt yuv420p -c:a aac -b:a 128k -movflags +faststart ../paper-dioramas-v2.mp4
ffprobe -v error -show_entries format=duration -of csv=p=0 ../paper-dioramas-v2.mp4
