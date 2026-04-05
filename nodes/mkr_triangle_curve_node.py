from ._scalar import float_input
from ._waveforms import resolve_phase, triangle_unit


class MKRTriangleCurveNode:
    CATEGORY = "MKRShift"
    RETURN_TYPES = ("FLOAT",)
    RETURN_NAMES = ("curve_out",)
    FUNCTION = "run"
    SEARCH_ALIASES = ("MKR Triangle Curve", "Triangle LFO", "Triangle Wave")

    @classmethod
    def INPUT_TYPES(cls):
        return {
            "required": {
                "phase": float_input(0.5),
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
        return (triangle_unit(resolve_phase(phase, phase_in)),)
