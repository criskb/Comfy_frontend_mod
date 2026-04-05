from .mkr_volume_slider_node import _clamp_unit


class MKRHorizontalVolumeSliderNode:
    CATEGORY = "MKRShift"
    RETURN_TYPES = ("FLOAT",)
    RETURN_NAMES = ("volume_out",)
    FUNCTION = "run"
    SEARCH_ALIASES = (
        "MKR Horizontal Volume Slider",
        "Horizontal Volume Fader",
        "MKR Horizontal Fader",
    )

    @classmethod
    def INPUT_TYPES(cls):
        return {
            "required": {
                "volume": (
                    "FLOAT",
                    {"default": 0.5, "min": 0.0, "max": 1.0, "step": 0.01},
                ),
            },
            "optional": {
                "volume_in": ("FLOAT",),
            },
            "hidden": {
                "unique_id": "UNIQUE_ID",
            },
        }

    def run(self, volume, volume_in=None, unique_id=None):
        _ = unique_id
        value = volume_in if volume_in is not None else volume
        return (_clamp_unit(value),)
