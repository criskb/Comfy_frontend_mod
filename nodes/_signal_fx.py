from __future__ import annotations

import math

from ._scalar import clamp_unit


def shape_funky_signal(source, drive):
    source_value = clamp_unit(source)
    drive_value = clamp_unit(drive)

    centered = source_value * 2.0 - 1.0
    gain = 1.0 + drive_value * 5.5

    saturated = math.tanh(centered * gain)
    folded = math.sin((centered + drive_value * 0.18) * math.pi * (1.0 + drive_value * 2.4))
    sparkle = math.sin((centered * 0.5 + drive_value) * math.pi * 3.0) * drive_value * 0.16

    warped = saturated * (1.0 - drive_value * 0.38) + folded * (drive_value * 0.38) + sparkle
    warped = max(-1.0, min(1.0, warped))

    return clamp_unit(0.5 + warped * (0.56 + drive_value * 0.24))
