"""Train the two tiny digit classifiers used by the drawing demo.

Both have the same layers. One adds skip connections, the other does not, which
is the difference the ResNet18 and VGG13 study is about. Weights are written as
int8 with one scale per tensor.

    python digits.py <mnist dir> <output dir>
"""

import json

import numpy as np
import torch
import torch.nn.functional as F
from mnist import OUT, images, labels
from torch import nn

WIDTH, DEPTH = 56, 4
device = "mps" if torch.backends.mps.is_available() else "cpu"


class Net(nn.Module):
    def __init__(self, skip):
        super().__init__()
        self.skip = skip
        self.first = nn.Linear(784, WIDTH)
        self.hidden = nn.ModuleList(nn.Linear(WIDTH, WIDTH) for _ in range(DEPTH))
        self.last = nn.Linear(WIDTH, 10)

    def forward(self, x):
        x = F.relu(self.first(x))
        for layer in self.hidden:
            y = F.relu(layer(x))
            x = x + y if self.skip else y
        return self.last(x)


def augment(x):
    """Small turns, shifts and size changes, since visitors draw freely."""
    n = len(x)
    angle = (torch.rand(n, device=device) - 0.5) * 0.6
    scale = 1 + (torch.rand(n, device=device) - 0.5) * 0.4
    shift = (torch.rand(n, 2, device=device) - 0.5) * 0.24
    c, s = torch.cos(angle) * scale, torch.sin(angle) * scale
    theta = torch.stack(
        [torch.stack([c, -s, shift[:, 0]], 1), torch.stack([s, c, shift[:, 1]], 1)], 1
    )
    return F.grid_sample(x, F.affine_grid(theta, x.shape, align_corners=False), align_corners=False)


def tensor(name):
    return torch.tensor(images(name)).float().div(255).view(-1, 1, 28, 28).to(device)


train_x, test_x = tensor("train"), tensor("t10k")
train_y = torch.tensor(labels("train")).long().to(device)
test_y = torch.tensor(labels("t10k")).long().to(device)

blob, manifest = b"", {"width": WIDTH, "depth": DEPTH, "nets": []}
for name, skip in (("residual", True), ("sequential", False)):
    torch.manual_seed(3)
    net = Net(skip).to(device)
    epochs = 40
    opt = torch.optim.AdamW(net.parameters(), lr=2e-3, weight_decay=0.02)
    steps = epochs * (len(train_x) // 128 + 1)
    sched = torch.optim.lr_scheduler.OneCycleLR(opt, 4e-3, total_steps=steps)
    for epoch in range(epochs):
        order = torch.randperm(len(train_x), device=device)
        for start in range(0, len(order), 128):
            pick = order[start : start + 128]
            loss = F.cross_entropy(net(augment(train_x[pick]).flatten(1)), train_y[pick])
            opt.zero_grad()
            loss.backward()
            opt.step()
            sched.step()

    tensors = []
    with torch.no_grad():
        for param in net.parameters():
            scale = param.abs().max().item() / 127
            q = (param / scale).round().clamp(-127, 127)
            param.copy_(q * scale)
            data = q.cpu().numpy().astype(np.int8).tobytes()
            tensors.append({"offset": len(blob), "length": len(data), "scale": scale})
            blob += data
        accuracy = (net(test_x.flatten(1)).argmax(1) == test_y).float().mean().item()
    print(name, "test accuracy after quantising", accuracy, flush=True)
    manifest["nets"].append(
        {"name": name, "skip": skip, "accuracy": round(accuracy, 4), "tensors": tensors}
    )

(OUT / "digits.bin").write_bytes(blob)
(OUT / "digits.json").write_text(json.dumps(manifest))
