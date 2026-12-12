# Merges research/system-design/videos/NN.json into subjects/sd/videos.json (block order).
import json, glob, os
here = os.path.dirname(os.path.abspath(__file__))
blocks = [json.load(open(f)) for f in sorted(glob.glob(os.path.join(here, '[0-9][0-9].json')))]
out = {"subject": "sd", "blocks": blocks}
dst = os.path.join(here, '..', '..', '..', 'subjects', 'sd', 'videos.json')
json.dump(out, open(dst, 'w'), indent=1, ensure_ascii=False); open(dst, 'a').write('\n')
print(len(blocks), 'blocks:', ' '.join(b['block'] for b in blocks))
