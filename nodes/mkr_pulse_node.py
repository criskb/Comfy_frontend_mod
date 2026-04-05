from ._scalar import float_input
from ._waveforms import pulse_unit, resolve_phase


class MKRPulseNode:
    CATEGORY = "MKRShift"
    RETURN_TYPES = ("FLOAT",)
    RETURN_NAMES = ("pulse_out",)
    FUNCTION = "run"
    SEARCH_ALIASES = ("MKR Pulse Node", "Pulse Generator", "Beat Control")

    @classmethod
    def INPUT_TYPES(cls):
        return {
            "required": {
                "pulse": float_input(0.58),
            },
            "optional": {
                "pulse_in": ("FLOAT",),
            },
            "hidden": {
                "unique_id": "UNIQUE_ID",
            },
        }

    def run(self, pulse, pulse_in=None, unique_id=None):
        _ = unique_id
        return (pulse_unit(resolve_phase(pulse, pulse_in)),)
