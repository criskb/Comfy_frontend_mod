from ._scalar import float_input, resolve_scalar


class MKRLandscapeVolumeKnobNode:
    CATEGORY = "MKRShift"
    RETURN_TYPES = ("FLOAT",)
    RETURN_NAMES = ("level_out",)
    FUNCTION = "run"
    SEARCH_ALIASES = (
        "MKR Landscape Volume Knob",
        "Landscape Knob",
        "Horizontal Knob",
    )

    @classmethod
    def INPUT_TYPES(cls):
        return {
            "required": {
                "level": float_input(0.42),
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
        return (resolve_scalar(level, level_in),)
