from ._scalar import float_input, resolve_scalar


class MKRXYPadNode:
    CATEGORY = "MKRShift"
    RETURN_TYPES = ("FLOAT", "FLOAT")
    RETURN_NAMES = ("x_out", "y_out")
    FUNCTION = "run"
    SEARCH_ALIASES = ("MKR XY Pad", "XY Controller", "Touch Pad")

    @classmethod
    def INPUT_TYPES(cls):
        return {
            "required": {
                "x": float_input(0.5),
                "y": float_input(0.5),
            },
            "optional": {
                "x_in": ("FLOAT",),
                "y_in": ("FLOAT",),
            },
            "hidden": {
                "unique_id": "UNIQUE_ID",
            },
        }

    def run(self, x, y, x_in=None, y_in=None, unique_id=None):
        _ = unique_id
        return (resolve_scalar(x, x_in), resolve_scalar(y, y_in))
