w=$1; o=/mnt/project-files/tech-news/$2; ffmpeg -y -v error -framerate 24 -i $w/$w-%04d.png -framerate 24 -i ov/o-%04d.png -i $w.wav -filter_complex "[0][1]overlay=format=auto,format=yuv420p" -c:v libx264 -preset slow -crf 16 -maxrate 20M -bufsize 40M -c:a aac -b:a 192k -movflags +faststart -t 10 fin-$w.mp4
ffprobe -v error -show_entries stream=codec_name,width,height,nb_frames:format=duration,size -of csv=p=0 fin-$w.mp4
ffmpeg -hide_banner -nostats -i fin-$w.mp4 -af ebur128 -vf blackdetect=d=0.05:pix_th=0.02 -f null - 2>&1 | grep -E "    I:|black_start"
ffmpeg -y -v error -i fin-$w.mp4 -vf "fps=2.4,scale=250:-1,tile=8x3" -frames:v 1 s-$w.png; cp fin-$w.mp4 $o
