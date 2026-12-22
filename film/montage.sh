#!/bin/sh
# Montage du film de présentation (30 s, 1920×1080, 30 i/s) à partir de film/rushes/.
#   sh film/montage.sh → film/paper-dioramas-30s.mp4
set -e
cd "$(dirname "$0")/rushes"
ffmpeg -y -loglevel error \
  -i a1-page-ciel.mp4 -i a2-mont-large.mp4 \
  -i b1-kheops.mp4 -i b2-apollo.mp4 -i b3-cassini.mp4 -i b4-berlin.mp4 -i b5-kiyomizu.mp4 -i b6-mont-nuit.mp4 \
  -i c-invite.mp4 -i d1-construction.mp4 -i d2-envol.mp4 -i e1-etagere.mp4 -i c-fin.mp4 \
  -f lavfi -t 30 -i anullsrc=r=48000:cl=stereo \
  -filter_complex "
    [0:v]trim=duration=1.6,setpts=PTS-STARTPTS[a1];
    [1:v]trim=duration=2.0,setpts=PTS-STARTPTS[a2];
    [2:v]trim=duration=1.3,setpts=PTS-STARTPTS[b1];
    [3:v]trim=duration=1.3,setpts=PTS-STARTPTS[b2];
    [4:v]trim=duration=1.3,setpts=PTS-STARTPTS[b3];
    [5:v]trim=duration=1.3,setpts=PTS-STARTPTS[b4];
    [6:v]trim=duration=1.3,setpts=PTS-STARTPTS[b5];
    [7:v]trim=duration=1.5,setpts=PTS-STARTPTS,fade=t=out:st=1.15:d=0.35[b6];
    [8:v]trim=duration=3.0,setpts=PTS-STARTPTS[c1];
    [9:v]trim=duration=5.0,setpts=PTS-STARTPTS[d1];
    [10:v]trim=duration=3.4,setpts=PTS-STARTPTS[d2];
    [11:v]trim=duration=3.8,setpts=PTS-STARTPTS[e1];
    [12:v]trim=duration=4.4,setpts=PTS-STARTPTS[f1];
    [a1][a2][b1][b2][b3][b4][b5][b6][c1][d1][d2]concat=n=11:v=1:a=0,settb=1/30,fps=30[tete];
    [tete]split[t1][t2];
    [t1]trim=0:22.4,setpts=PTS-STARTPTS[T];
    [t2]trim=22.4:23.0,setpts=PTS-STARTPTS,format=yuv420p[TA];
    [e1]split[e1a][e1b];
    [e1a]trim=0:0.6,setpts=PTS-STARTPTS,format=yuv420p[EB];
    [e1b]trim=0.6:3.8,setpts=PTS-STARTPTS,split[e2a][e2b];
    [e2a]trim=0:2.6,setpts=PTS-STARTPTS[E];
    [e2b]trim=2.6:3.2,setpts=PTS-STARTPTS,format=yuv420p[EA];
    [f1]split[f1a][f1b];
    [f1a]trim=0:0.6,setpts=PTS-STARTPTS,format=yuv420p[FB];
    [f1b]trim=0.6:4.4,setpts=PTS-STARTPTS[F];
    [EB]format=yuva420p,fade=t=in:st=0:d=0.6:alpha=1[EBa];
    [FB]format=yuva420p,fade=t=in:st=0:d=0.6:alpha=1[FBa];
    [TA][EBa]overlay=format=yuv420:shortest=1[X1];
    [EA][FBa]overlay=format=yuv420:shortest=1[X2];
    [T][X1][E][X2][F]concat=n=5:v=1:a=0,format=yuv420p[v]" \
  -map "[v]" -map 13:a -c:v libx264 -preset slow -crf 20 -profile:v high -pix_fmt yuv420p -r 30 \
  -c:a aac -b:a 128k -shortest -movflags +faststart ../paper-dioramas-30s.mp4
ffprobe -v error -show_entries format=duration:stream=codec_name,width,height -of compact=p=0:nk=1 ../paper-dioramas-30s.mp4
