from __future__ import annotations

import math

import torch
import torch.nn.functional as F

from ._scalar import clamp_unit

PRESET_PROFILES = {
    "neutral": {
        "exposure": 0.50,
        "contrast": 0.50,
        "saturation": 0.50,
        "warmth": 0.50,
        "softness": 0.00,
        "vignette": 0.00,
    },
    "cinema": {
        "exposure": 0.56,
        "contrast": 0.68,
        "saturation": 0.58,
        "warmth": 0.58,
        "softness": 0.12,
        "vignette": 0.36,
    },
    "neon": {
        "exposure": 0.62,
        "contrast": 0.78,
        "saturation": 0.82,
        "warmth": 0.36,
        "softness": 0.04,
        "vignette": 0.24,
    },
    "dream": {
        "exposure": 0.64,
        "contrast": 0.42,
        "saturation": 0.63,
        "warmth": 0.60,
        "softness": 0.38,
        "vignette": 0.20,
    },
    "mono": {
        "exposure": 0.52,
        "contrast": 0.74,
        "saturation": 0.00,
        "warmth": 0.50,
        "softness": 0.08,
        "vignette": 0.42,
    },
    "heat": {
        "exposure": 0.60,
        "contrast": 0.70,
        "saturation": 0.72,
        "warmth": 0.82,
        "softness": 0.06,
        "vignette": 0.34,
    },
    "ice": {
        "exposure": 0.54,
        "contrast": 0.66,
        "saturation": 0.46,
        "warmth": 0.18,
        "softness": 0.10,
        "vignette": 0.28,
    },
}

PRESET_OPTIONS = tuple(PRESET_PROFILES.keys())


def _clamp_centered_mix(value, preset_value, mix):
    return clamp_unit(
        0.5 + (clamp_unit(preset_value) - 0.5) * clamp_unit(mix) + (clamp_unit(value) - 0.5)
    )


def _clamp_positive_mix(value, preset_value, mix):
    return clamp_unit(clamp_unit(value) + clamp_unit(preset_value) * clamp_unit(mix))


def resolve_effect_settings(
    preset,
    mix,
    exposure,
    contrast,
    saturation,
    warmth,
    softness,
    vignette,
):
    profile = PRESET_PROFILES.get(str(preset or "").lower(), PRESET_PROFILES["neutral"])

    return {
        "exposure": _clamp_centered_mix(exposure, profile["exposure"], mix),
        "contrast": _clamp_centered_mix(contrast, profile["contrast"], mix),
        "saturation": _clamp_centered_mix(saturation, profile["saturation"], mix),
        "warmth": _clamp_centered_mix(warmth, profile["warmth"], mix),
        "softness": _clamp_positive_mix(softness, profile["softness"], mix),
        "vignette": _clamp_positive_mix(vignette, profile["vignette"], mix),
    }


def _apply_softness(image, amount):
    if amount <= 1e-4:
        return image

    nchw = image.movedim(-1, 1)
    kernel_size = 3 if amount < 0.35 else 5 if amount < 0.7 else 7
    blurred = F.avg_pool2d(nchw, kernel_size=kernel_size, stride=1, padding=kernel_size // 2)

    if amount > 0.82:
        blurred = F.avg_pool2d(blurred, kernel_size=3, stride=1, padding=1)

    return torch.lerp(nchw, blurred, amount * 0.82).movedim(1, -1)


def _apply_vignette(image, amount):
    if amount <= 1e-4:
        return image

    _, height, width, _ = image.shape
    device = image.device
    dtype = image.dtype

    y = torch.linspace(-1.0, 1.0, height, device=device, dtype=dtype).view(1, height, 1, 1)
    x = torch.linspace(-1.0, 1.0, width, device=device, dtype=dtype).view(1, 1, width, 1)
    radius = torch.sqrt(x * x + y * y) / math.sqrt(2.0)
    radius = radius.clamp(0.0, 1.0).pow(1.75)
    vignette_mask = 1.0 - radius * (amount * 0.78)

    return image * vignette_mask


def apply_mkr_realtime_image_fx(
    image,
    preset,
    mix,
    exposure,
    contrast,
    saturation,
    warmth,
    softness,
    vignette,
):
    if not isinstance(image, torch.Tensor):
        return image

    settings = resolve_effect_settings(
        preset=preset,
        mix=mix,
        exposure=exposure,
        contrast=contrast,
        saturation=saturation,
        warmth=warmth,
        softness=softness,
        vignette=vignette,
    )

    output = image.to(dtype=torch.float32).clamp(0.0, 1.0)

    exposure_scale = 2.0 ** ((settings["exposure"] - 0.5) * 2.4)
    output = output * exposure_scale

    contrast_factor = max(0.0, 1.0 + (settings["contrast"] - 0.5) * 1.8)
    output = (output - 0.5) * contrast_factor + 0.5

    luma_weights = output.new_tensor((0.2126, 0.7152, 0.0722)).view(1, 1, 1, 3)
    luminance = (output * luma_weights).sum(dim=-1, keepdim=True)
    saturation_factor = max(0.0, 1.0 + (settings["saturation"] - 0.5) * 2.2)
    output = luminance + (output - luminance) * saturation_factor

    warmth_shift = (settings["warmth"] - 0.5) * 0.34
    output[..., 0] = output[..., 0] + warmth_shift
    output[..., 1] = output[..., 1] + warmth_shift * 0.08
    output[..., 2] = output[..., 2] - warmth_shift

    output = _apply_softness(output.clamp(0.0, 1.0), settings["softness"])
    output = _apply_vignette(output.clamp(0.0, 1.0), settings["vignette"])

    return output.clamp(0.0, 1.0)
