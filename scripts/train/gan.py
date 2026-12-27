"""Re-run of the public GAN notebook, saving its 5 x 5 sample grid as it trains.

Same networks and settings as the notebook: a 100-value noise vector, layers of
256/512/1024, Adam at 0.0002, BCE loss, batches of 100 and 100 epochs.

    python gan.py <mnist dir> <output dir>
"""

import json

import torch
from mnist import OUT, images
from PIL import Image
from torch import nn

FRAMES = [0, 1, 2, 3, 4, 5, 6, 8, 10, 12, 15, 20, 25, 30, 40, 50, 60, 70, 85, 100]
BATCH, NOISE = 100, 100
device = "mps" if torch.backends.mps.is_available() else "cpu"
torch.manual_seed(7)


def stack(sizes, last):
    layers = []
    for a, b in zip(sizes[:-2], sizes[1:-1]):
        layers += [nn.Linear(a, b), nn.LeakyReLU(0.2)]
    return nn.Sequential(*layers, nn.Linear(sizes[-2], sizes[-1]), last).to(device)


G = stack([NOISE, 256, 512, 1024, 784], nn.Tanh())
D = stack([784, 1024, 512, 256, 1], nn.Sigmoid())
g_opt = torch.optim.Adam(G.parameters(), lr=2e-4)
d_opt = torch.optim.Adam(D.parameters(), lr=2e-4)
bce = nn.BCELoss()
data = torch.tensor(images("train")).float().div(127.5).sub(1).view(-1, 784).to(device)
ones, zeros = torch.ones(BATCH, 1, device=device), torch.zeros(BATCH, 1, device=device)
fixed = torch.randn(25, NOISE, device=device)
sheet = Image.new("L", (140, 140 * len(FRAMES)))


def snapshot(epoch):
    if epoch not in FRAMES:
        return
    with torch.no_grad():
        grid = G(fixed).view(5, 5, 28, 28).permute(0, 2, 1, 3).reshape(140, 140)
    pixels = grid.add(1).mul(127.5).clamp(0, 255).byte().cpu().numpy()
    sheet.paste(Image.fromarray(pixels), (0, 140 * FRAMES.index(epoch)))
    sheet.save(OUT / "gan-epochs.webp", quality=72, method=6)


snapshot(0)
losses = []
for epoch in range(1, 101):
    order = torch.randperm(len(data), device=device)
    total_d = torch.zeros((), device=device)
    total_g = torch.zeros((), device=device)
    for start in range(0, len(data), BATCH):
        real = data[order[start : start + BATCH]]
        fake = G(torch.randn(BATCH, NOISE, device=device))
        d_loss = bce(D(real), ones) + bce(D(fake.detach()), zeros)
        d_opt.zero_grad()
        d_loss.backward()
        d_opt.step()
        g_loss = bce(D(fake), ones)
        g_opt.zero_grad()
        g_loss.backward()
        g_opt.step()
        total_d += d_loss.detach()
        total_g += g_loss.detach()
    steps = len(data) // BATCH
    losses.append([round((total_d / steps).item(), 3), round((total_g / steps).item(), 3)])
    print(epoch, losses[-1], flush=True)
    snapshot(epoch)
(OUT / "gan-epochs.json").write_text(json.dumps({"frames": FRAMES, "losses": losses}))
