from __future__ import annotations

import math

from ._scalar import clamp_unit

TAU = math.tau if hasattr(math, "tau") else math.pi * 2.0


def resolve_phase(value, linked_value=None):
    source = linked_value if linked_value is not None else value
    return clamp_unit(source)


def sine_unit(phase):
    resolved = resolve_phase(phase)
    return clamp_unit(0.5 + 0.5 * math.sin(resolved * TAU - math.pi / 2.0))


def triangle_unit(phase):
    resolved = resolve_phase(phase)
    return 1.0 - abs(resolved * 2.0 - 1.0)


def saw_unit(phase):
    return resolve_phase(phase)


def pulse_unit(phase):
    resolved = resolve_phase(phase)
    return clamp_unit(math.sin(resolved * math.pi) ** 4)
