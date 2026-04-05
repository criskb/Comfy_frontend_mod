from ._scalar import float_input
from ._waveforms import resolve_phase, sine_unit


class MKRSineCurveNode:
    CATEGORY = "MKRShift"
    RETURN_TYPES = ("FLOAT",)
    RETURN_NAMES = ("curve_out",)
    FUNCTION = "run"
    SEARCH_ALIASES = ("MKR Sine Curve", "Sinus Curve", "Sine LFO")

    @classmethod
    def INPUT_TYPES(cls):
        return {
            "required": {
                "phase": float_input(0.25),
            },
            "optional": {
                "phase_in": ("FLOAT",),
            },
            "hidden": {
                "unique_id": "UNIQUE_ID",
            },
        }

    def run(self, phase, phase_in=None, unique_id=None):
        _ = unique_id
        return (sine_unit(resolve_phase(phase, phase_in)),)
