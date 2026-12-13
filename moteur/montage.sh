#!/bin/sh
# montage.sh <dossier> <sortie> [colonnes] : planche des PNG d'un dossier (640 px de large chacun)
n=$(ls "$1"/*.png | wc -l); c=${3:-3}; r=$(( (n + c - 1) / c ))
ffmpeg -loglevel error -y -pattern_type glob -i "$1/*.png" -vf "scale=640:-1,drawtext=text='%{metadata\:lavf.image2dec.source_basename}':x=8:y=8:fontcolor=white:fontsize=18:box=1:boxcolor=black@0.5,tile=${c}x${r}" -frames:v 1 "$2" 2>/dev/null || ffmpeg -loglevel error -y -pattern_type glob -i "$1/*.png" -vf "scale=640:-1,tile=${c}x${r}" -frames:v 1 "$2"
