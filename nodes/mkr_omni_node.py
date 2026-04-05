from ._scalar import resolve_scalar
from ._types import WILDCARD


class MKROmniNode:
    CATEGORY = "MKRShift"
    RETURN_TYPES = (WILDCARD, "FLOAT")
    RETURN_NAMES = ("signal_out", "spread_out")
    FUNCTION = "run"
    SEARCH_ALIASES = (
        "MKR Omni Node",
        "Omni Hub",
        "Signal Hub",
    )

    @classmethod
    def INPUT_TYPES(cls):
        return {
            "required": {
                "spread": (
                    "FLOAT",
                    {"default": 0.5, "min": 0.0, "max": 1.0, "step": 0.01},
                ),
            },
            "optional": {
                "signal_in": (WILDCARD,),
            },
            "hidden": {
                "unique_id": "UNIQUE_ID",
            },
        }

    def run(self, spread, signal_in=None, unique_id=None):
        _ = unique_id
        spread_value = resolve_scalar(spread)
        signal_value = signal_in if signal_in is not None else spread_value
        return (signal_value, spread_value)
