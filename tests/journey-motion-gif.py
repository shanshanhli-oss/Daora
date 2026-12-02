"""Convert the browser recordings to compact GIF previews using FFmpeg and Pillow."""
import subprocess
import sys
from pathlib import Path
from tempfile import TemporaryDirectory

from PIL import Image

ffmpeg, directory = sys.argv[1:]
motion = Path(directory)
try:
    subprocess.run([ffmpeg, "-version"], check=True, capture_output=True)
except FileNotFoundError:
    sys.exit(0)

for video in sorted(motion.glob("*.webm")):
    with TemporaryDirectory(dir=motion) as workspace:
        pattern = str(Path(workspace) / "%03d.png")
        subprocess.run(
            [ffmpeg, "-hide_banner", "-loglevel", "error", "-i", str(video),
             "-t", "6", "-vf", "scale=480:-1", "-r", "10", "-f", "image2", pattern],
            check=True,
        )
        frames = []
        for file in sorted(Path(workspace).glob("*.png")):
            with Image.open(file) as frame:
                frames.append(frame.convert("P", palette=Image.Palette.ADAPTIVE, colors=128))
        frames[0].save(
            video.with_suffix(".gif"), save_all=True, append_images=frames[1:],
            duration=100, loop=0, optimize=True,
        )
