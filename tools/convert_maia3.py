"""Convert a Maia-3 PyTorch checkpoint into the weights file the app loads, split into parts.

    python tools/convert_maia3.py maia3-79m.pt model/maia3-79m [--parts 4] [--group 0]

writes model/maia3-79m.0.bin, model/maia3-79m.1.bin, ... (concatenated, they form one file) and
prints the lines to paste into js/config.js. The checkpoint is read with
torch.load(weights_only=True), so no pickled code runs. Checkpoints:
https://huggingface.co/UofTCSSLab/Maia3-79M (also Maia3-23M, Maia3-5M).

File layout (all little-endian):
    0   4 bytes   magic "MA3W"
    4   uint32    length N of the JSON header
    8   N bytes   JSON header (UTF-8, space-padded so the data starts 16-byte aligned)
    8+N ...       tensor data; each tensor starts 16-byte aligned, at header offset + data start

The big weight matrices are stored as int8 ("q8"): one float scale per output row (or per group
of `group` inputs within a row), value = int8 * scale, rounded to nearest. Their 16 output rows
at a time are interleaved, the layout the engine's kernels read (see js/kernels.js):
    int8 for W[o][i] at   offset + ((o // 16) * IN + i) * 16 + o % 16
    scale for W[o][i] at  scale_offset + 4 * (((o // 16) * (IN // group) + i // group) * 16 + o % 16)
Everything else (biases, norms, Elo embeddings, the input projection, the small output layers)
stays float32. The time-prediction ("ponder") head is dropped because the app doesn't use it.
"""
import argparse
import hashlib
import json
import struct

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
    "Maia3-79M": dict(history=8, dim_emb=128, num_blocks=8, dim_vit=1024, head_hid_dim=1024,
                      num_heads=32, gab_gen_size=128, gab_per_square_dim=32, gab_intermediate_dim=128,
                      mlp_ratio=2.0),
}
KEEP_F32 = ("token_projection.weight", "elo_embedding_low.weight", "elo_embedding_high.weight",
            "promo_bias_proj.weight", "fc_value.weight")
ALIGN = 16


def detect_config(sd):
    dim = sd["token_projection.weight"].shape[0]
    for name, cfg in CONFIGS.items():
        if cfg["dim_vit"] == dim:
            return name, cfg
    raise SystemExit(f"unknown Maia-3 size (dim_vit={dim})")


def is_q8(name, w):
    return w.ndim == 2 and w.shape[0] % 16 == 0 and w.size >= 4096 and name not in KEEP_F32


def quantize(w, group):
    """int8 values and float32 scales (rows x groups) with w ~= q * scale."""
    rows, cols = w.shape
    g = w.reshape(rows, cols // group, group)
    scale = (np.abs(g).max(axis=2) / 127.0).astype(np.float32)
    scale[scale == 0] = 1.0
    q = np.clip(np.round(g / scale[:, :, None]), -127, 127).astype(np.int8).reshape(rows, cols)
    return q, scale


def interleave16(a):
    """(rows, cols) -> bytes of (rows // 16, cols, 16): 16 rows at a time, column by column."""
    rows, cols = a.shape
    return np.ascontiguousarray(a.reshape(rows // 16, 16, cols).transpose(0, 2, 1)).tobytes()


def dequantize(q_bytes, s_bytes, rows, cols, group):
    q = np.frombuffer(q_bytes, dtype=np.int8).reshape(rows // 16, cols, 16).transpose(0, 2, 1).reshape(rows, cols)
    s = np.frombuffer(s_bytes, dtype="<f4").reshape(rows // 16, cols // group, 16).transpose(0, 2, 1).reshape(rows, cols // group)
    return q.astype(np.float32) * np.repeat(s, group, axis=1)


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("checkpoint")
    ap.add_argument("out_prefix", help="e.g. model/maia3-79m")
    ap.add_argument("--parts", type=int, default=4, help="number of files to split into")
    ap.add_argument("--group", type=int, default=0, help="inputs per int8 scale (0 = one per row)")
    args = ap.parse_args()

    raw = open(args.checkpoint, "rb").read()
    sha = hashlib.sha256(raw).hexdigest()
    ck = torch.load(args.checkpoint, map_location="cpu", weights_only=True)
    sd = ck["model_state_dict"] if "model_state_dict" in ck else ck
    sd = {k.replace("smolgen", "gab"): v for k, v in sd.items()}
    name, cfg = detect_config(sd)

    tensors, blobs, offset, kept = [], [], 0, []

    def put(data):
        nonlocal offset
        pad = (-offset) % ALIGN
        blobs.append(b"\0" * pad)
        offset += pad
        at = offset
        blobs.append(data)
        offset += len(data)
        return at

    for k, v in sd.items():
        if k.startswith("fc_ponder"):
            continue                                  # time-prediction head: unused
        if k.endswith("self_attn.gab_weight"):
            assert torch.equal(v, sd["gab_shared_weight"]), k
            continue                                  # per-layer alias of gab_shared_weight
        w = v.detach().float().contiguous().numpy()
        kept.append((k, w))
        if is_q8(k, w):
            rows, cols = w.shape
            group = args.group if args.group and cols % args.group == 0 else cols
            q, scale = quantize(w, group)
            qb, sb = interleave16(q), interleave16(scale)
            at = put(qb)
            s_at = put(sb)
            tensors.append({"name": k, "shape": [rows, cols], "dtype": "q8", "group": group,
                            "offset": at, "bytes": len(qb), "scale_offset": s_at})
        else:
            data = w.astype("<f4").tobytes()
            tensors.append({"name": k, "shape": list(w.shape), "dtype": "f32", "offset": put(data),
                            "bytes": len(data)})

    header = {
        "format": "maia3-weights/2",
        "model": name,
        "source": {"huggingface": f"UofTCSSLab/{name}",
                   "file": args.checkpoint.replace("\\", "/").split("/")[-1],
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
    buf = b"MA3W" + struct.pack("<I", len(hjson)) + hjson + b"".join(blobs)

    # Read it back: every tensor must decode to the original, to within int8 rounding.
    n = struct.unpack("<I", buf[4:8])[0]
    hdr = json.loads(buf[8:8 + n])
    base = 8 + n
    worst = 0.0
    for t, (k, w) in zip(hdr["tensors"], kept):
        assert t["name"] == k
        if t["dtype"] == "q8":
            rows, cols = t["shape"]
            back = dequantize(buf[base + t["offset"]:base + t["offset"] + rows * cols],
                              buf[base + t["scale_offset"]:base + t["scale_offset"] + rows * cols // t["group"] * 4],
                              rows, cols, t["group"])
            step = np.repeat(np.abs(w).reshape(rows, cols // t["group"], t["group"]).max(axis=2) / 127.0, t["group"], axis=1)
            err = np.abs(back - w)
            assert (err <= step * 0.5005 + 1e-9).all(), k
            worst = max(worst, float((err / np.maximum(step, 1e-30)).max()))
        else:
            back = np.frombuffer(buf, dtype="<f4", count=w.size, offset=base + t["offset"]).reshape(w.shape)
            assert np.array_equal(back, w), k

    parts = max(1, args.parts)
    size = -(-len(buf) // parts)
    files = []
    for i in range(parts):
        chunk = buf[i * size:(i + 1) * size]
        path = f"{args.out_prefix}.{i}.bin"
        with open(path, "wb") as f:
            f.write(chunk)
        files.append((path.replace("\\", "/"), len(chunk), hashlib.sha256(chunk).hexdigest()[:16]))
    version = hashlib.sha256(buf).hexdigest()[:12]
    params = sum(int(np.prod(t["shape"])) for t in hdr["tensors"])
    q8 = sum(int(np.prod(t["shape"])) for t in hdr["tensors"] if t["dtype"] == "q8")
    print(f"{name}: {len(hdr['tensors'])} tensors, {params:,} params ({q8:,} as int8), {len(buf):,} bytes "
          f"in {parts} parts; worst int8 rounding {worst:.3f} steps; source sha256 {sha}")
    print("For js/config.js (file paths relative to the site root):")
    print(f'export const MODEL_VERSION = "{version}"; // SHA-256 of the whole file, first 12 hex digits')
    print("export const MODEL_PARTS = [")
    for path, nbytes, digest in files:
        print(f'  {{ file: "{path}", bytes: {nbytes}, sha256: "{digest}" }},')
    print("];")


if __name__ == "__main__":
    main()
