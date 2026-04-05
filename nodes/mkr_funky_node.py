from ._signal_fx import shape_funky_signal


class MKRFunkyNode:
    CATEGORY = "MKRShift"
    RETURN_TYPES = ("FLOAT",)
    RETURN_NAMES = ("signal_out",)
    FUNCTION = "run"
    SEARCH_ALIASES = ("MKR Funky Node", "MKR Warp", "Signal Shape")

    @classmethod
    def INPUT_TYPES(cls):
        return {
            "required": {
                "drive": (
                    "FLOAT",
                    {"default": 0.64, "min": 0.0, "max": 1.0, "step": 0.01},
                ),
            },
            "optional": {
                "signal_in": ("FLOAT",),
            },
            "hidden": {
                "unique_id": "UNIQUE_ID",
            },
        }

    def run(self, drive, signal_in=None, unique_id=None):
        _ = unique_id
        source = signal_in if signal_in is not None else drive
        warped = shape_funky_signal(source, drive)
        return (warped,)
