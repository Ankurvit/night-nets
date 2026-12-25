"""Turns finished clips into the packs the game loads: 4 bytes of length, a small index, then the mp3 clips."""
import json, struct, os, hashlib, collections

def write(jobs, clip, out):
    """jobs: the list from jobs.json. clip(job) -> mp3 bytes"""
    os.makedirs(out, exist_ok=True)
    packs = collections.defaultdict(list)
    for j in jobs:
        packs[j['id']].append(j)
    names = sorted(packs)
    at = {}
    digest = hashlib.sha256()
    for i, name in enumerate(names):
        index, body = {}, bytearray()
        for j in packs[name]:
            b = clip(j)
            if not b:
                continue
            index[j['k']] = [len(body), len(b)]
            body += b
            if not any(x in name for x in ('-n-', '-k-', '-num')):
                at.setdefault(j['k'], i)
        head = json.dumps(index, separators=(',', ':')).encode()
        data = struct.pack('<I', len(head)) + head + bytes(body)
        digest.update(data)
        with open(f'{out}/{name}.bin', 'wb') as f:
            f.write(data)
    with open(f'{out}/index.json', 'w') as f:
        json.dump({'v': digest.hexdigest()[:8], 'packs': names, 'at': at}, f, separators=(',', ':'))
