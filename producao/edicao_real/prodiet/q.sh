rm -rf $1/q; mkdir $1/q; V=$1 node r.mjs q $2 && ffmpeg -v error -y -framerate 1 -i $1/q/%02d.jpg -vf "scale=$3:-1,tile=$4" -frames:v 1 $1/q.jpg
