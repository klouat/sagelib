import os
import time
from PIL import Image

FOLDER_PATH = r"D:\nextjsproject\rhclass\public\skill"

MAX_SIZE = 10240
MIN_SIZE = 100
MAX_WIDTH = 70

deleted = []
skipped = []

for filename in os.listdir(FOLDER_PATH):
    if not filename.lower().endswith(".png"):
        continue

    path = os.path.join(FOLDER_PATH, filename)

    try:
        size = os.path.getsize(path)

        # Size rule
        if size > MAX_SIZE or size < MIN_SIZE:
            for _ in range(3):  # retry delete
                try:
                    os.remove(path)
                    deleted.append((filename, "size"))
                    break
                except PermissionError:
                    time.sleep(0.2)
            continue

        # Dimension rule
        with Image.open(path) as img:
            width, _ = img.size

        if width > MAX_WIDTH:
            for _ in range(3):
                try:
                    os.remove(path)
                    deleted.append((filename, "width"))
                    break
                except PermissionError:
                    time.sleep(0.2)

    except PermissionError:
        skipped.append(filename)
    except Exception as e:
        print(f"Error processing {filename}: {e}")

print("\n=== DELETED ===")
for f, r in deleted:
    print(f"{f} ({r})")

print("\n=== SKIPPED (locked files) ===")
for f in skipped:
    print(f)

print(f"\nTotal deleted: {len(deleted)}")
print(f"Total skipped: {len(skipped)}")
