# Gabungkan foto jadi satu lembar 3 kolom, supaya diperiksa sekali lihat: bash uji/lembar.sh keluar.png foto1.png foto2.png ...
o=$1; shift; n=$#; i=0; in=(); f=""; v=""; l=""
for x in "$@"; do in+=(-i "$x"); f+="[$i]scale=640:360[v$i];"; v+="[v$i]"; l+="$((i%3*640))_$((i/3*360))|"; i=$((i+1)); done
ffmpeg -loglevel error -y "${in[@]}" -filter_complex "$f${v}xstack=inputs=$n:layout=${l%|}:fill=black" "$o"
