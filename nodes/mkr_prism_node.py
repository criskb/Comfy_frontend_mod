from ._scalar import float_input, resolve_scalar


class MKRPrismNode:
    CATEGORY = "MKRShift"
    RETURN_TYPES = ("FLOAT",)
    RETURN_NAMES = ("prism_out",)
    FUNCTION = "run"
    SEARCH_ALIASES = ("MKR Prism Node", "Prism Control", "Light Prism")

    @classmethod
    def INPUT_TYPES(cls):
        return {
            "required": {
                "prism": float_input(0.35),
            },
            "optional": {
                "prism_in": ("FLOAT",),
            },
            "hidden": {
                "unique_id": "UNIQUE_ID",
            },
        }

    def run(self, prism, prism_in=None, unique_id=None):
        _ = unique_id
        return (resolve_scalar(prism, prism_in),)
