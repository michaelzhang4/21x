"""Convert a Maia-3 PyTorch checkpoint into the compact weights file the app loads.

    python tools/convert_maia3.py maia3-5m.pt model/maia3-5m.bin

The checkpoint is read with torch.load(weights_only=True), so no pickled code runs.
Get it from https://huggingface.co/UofTCSSLab/Maia3-5M (file maia3-5m.pt).

File layout (all little-endian):
    0   4 bytes   magic "MA3W"
    4   uint32    length N of the JSON header
    8   N bytes   JSON header (UTF-8, space-padded so the data starts 16-byte aligned)
    8+N ...       tensor data; each tensor starts 16-byte aligned, at header offset + data start

Weight matrices are stored as float16 (top-move agreement with float32 is 99.97% on held-out
games); small tensors (biases, norms, Elo embeddings) stay float32. The time-prediction
("ponder") head is dropped because the app doesn't use it.
"""
import hashlib
import json
import struct
import sys

import numpy as np
import torch

CONFIGS = {
    # Architecture presets from CSSLab/maia3 maia3/model_registry.py.
    "Maia3-5M": dict(history=8, dim_emb=128, num_blocks=8, dim_vit=256, head_hid_dim=256,
                     num_heads=8, gab_gen_size=64, gab_per_square_dim=0, gab_intermediate_dim=64,
                     mlp_ratio=2.0),
    "Maia3-23M": dict(history=8, dim_emb=128, num_blocks=8, dim_vit=512, head_hid_dim=512,
                      num_heads=16, gab_gen_size=128, gab_per_square_dim=32, gab_intermediate_dim=128,
                      mlp_ratio=2.0),
}
F16_MIN_ELEMENTS = 4096
ALIGN = 16


def detect_config(sd):
    dim = sd["token_projection.weight"].shape[0]
    for name, cfg in CONFIGS.items():
        if cfg["dim_vit"] == dim:
            return name, cfg
    raise SystemExit(f"unknown Maia-3 size (dim_vit={dim})")


def main(src, dst):
    raw = open(src, "rb").read()
    sha = hashlib.sha256(raw).hexdigest()
    ck = torch.load(src, map_location="cpu", weights_only=True)
    sd = ck["model_state_dict"] if "model_state_dict" in ck else ck
    sd = {k.replace("smolgen", "gab"): v for k, v in sd.items()}
    name, cfg = detect_config(sd)

    keep = []
    for k, v in sd.items():
        if k.startswith("fc_ponder"):
            continue                                  # time-prediction head: unused
        if k.endswith("self_attn.gab_weight"):
            assert torch.equal(v, sd["gab_shared_weight"]), k
            continue                                  # per-layer alias of gab_shared_weight
        keep.append((k, v.detach().float().contiguous()))

    tensors, blobs, offset = [], [], 0
    for k, v in keep:
        arr = v.numpy()
        dtype = "f16" if arr.size >= F16_MIN_ELEMENTS else "f32"
        data = arr.astype("<f2" if dtype == "f16" else "<f4").tobytes()
        pad = (-offset) % ALIGN
        offset += pad
        blobs.append(b"\0" * pad)
        tensors.append({"name": k, "shape": list(arr.shape), "dtype": dtype, "offset": offset,
                        "bytes": len(data)})
        blobs.append(data)
        offset += len(data)

    header = {
        "format": "maia3-weights/1",
        "model": name,
        "source": {"huggingface": f"UofTCSSLab/{name}", "file": src.replace("\\", "/").split("/")[-1],
                   "sha256": sha, "code": "https://github.com/CSSLab/maia3"},
        "license": "AGPL-3.0 (Maia-3 by CSSLab, University of Toronto; see model/README.md)",
        "config": {**cfg,
                   "mlp_dim": int(cfg["dim_vit"] * cfg["mlp_ratio"]),
                   "elo_max": 5000,
                   "rms_norm_eps": float(np.finfo(np.float32).eps),
                   "layer_norm_eps": 1e-5,
                   "move_count": 4096 + 256},
        "tensors": tensors,
    }
    hjson = json.dumps(header, separators=(",", ":")).encode("utf-8")
    hjson += b" " * ((-(8 + len(hjson))) % ALIGN)
    with open(dst, "wb") as f:
        f.write(b"MA3W")
        f.write(struct.pack("<I", len(hjson)))
        f.write(hjson)
        for b in blobs:
            f.write(b)

    # Read the file back and check every tensor survived (to fp16 precision).
    buf = open(dst, "rb").read()
    n = struct.unpack("<I", buf[4:8])[0]
    hdr = json.loads(buf[8:8 + n])
    base = 8 + n
    worst = 0.0
    for t, (k, v) in zip(hdr["tensors"], keep):
        dt = "<f2" if t["dtype"] == "f16" else "<f4"
        back = np.frombuffer(buf, dtype=dt, count=int(np.prod(t["shape"])), offset=base + t["offset"])
        diff = np.abs(back.astype(np.float32).reshape(t["shape"]) - v.numpy())
        tol = 1e-3 * max(1.0, float(np.abs(v.numpy()).max()))
        assert diff.max() <= tol, (k, diff.max())
        worst = max(worst, float(diff.max()))
    params = sum(int(np.prod(t["shape"])) for t in hdr["tensors"])
    print(f"{name}: {len(hdr['tensors'])} tensors, {params:,} params -> {dst} ({len(buf):,} bytes); "
          f"max fp16 rounding error {worst:.2e}; source sha256 {sha}")


if __name__ == "__main__":
    if len(sys.argv) != 3:
        raise SystemExit(__doc__)
    main(sys.argv[1], sys.argv[2])
