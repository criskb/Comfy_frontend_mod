from ._scalar import float_input, resolve_scalar


class MKROrbitNode:
    CATEGORY = "MKRShift"
    RETURN_TYPES = ("FLOAT",)
    RETURN_NAMES = ("orbit_out",)
    FUNCTION = "run"
    SEARCH_ALIASES = ("MKR Orbit Node", "Orbit Control", "Orbital Dial")

    @classmethod
    def INPUT_TYPES(cls):
        return {
            "required": {
                "orbit": float_input(0.37),
            },
            "optional": {
                "orbit_in": ("FLOAT",),
            },
            "hidden": {
                "unique_id": "UNIQUE_ID",
            },
        }

    def run(self, orbit, orbit_in=None, unique_id=None):
        _ = unique_id
        return (resolve_scalar(orbit, orbit_in),)
