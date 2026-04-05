def _clamp_unit(value):
    return max(0.0, min(1.0, float(value)))


class MKRVolumeKnobNode:
    CATEGORY = "MKRShift"
    RETURN_TYPES = ("FLOAT",)
    RETURN_NAMES = ("level_out",)
    FUNCTION = "run"
    SEARCH_ALIASES = ("MKR Volume Knob", "Volume Dial", "MKR Knob")

    @classmethod
    def INPUT_TYPES(cls):
        return {
            "required": {
                "level": (
                    "FLOAT",
                    {"default": 0.48, "min": 0.0, "max": 1.0, "step": 0.01},
                ),
            },
            "optional": {
                "level_in": ("FLOAT",),
            },
            "hidden": {
                "unique_id": "UNIQUE_ID",
            },
        }

    def run(self, level, level_in=None, unique_id=None):
        _ = unique_id
        value = level_in if level_in is not None else level
        return (_clamp_unit(value),)
