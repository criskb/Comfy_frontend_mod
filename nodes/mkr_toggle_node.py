from ._types import WILDCARD


class MKRToggleNode:
    CATEGORY = "MKRShift"
    RETURN_TYPES = (WILDCARD,)
    RETURN_NAMES = ("signal_out",)
    FUNCTION = "run"
    SEARCH_ALIASES = ("MKR Shift Toggle", "Custom Toggle", "Bypass Gate")

    @classmethod
    def INPUT_TYPES(cls):
        return {
            "required": {
                "enabled": ("BOOLEAN", {"default": False}),
                "signal_in": (WILDCARD,),
            },
            "hidden": {
                "unique_id": "UNIQUE_ID",
            },
        }

    def run(self, enabled, signal_in, unique_id=None):
        from comfy_execution.graph import ExecutionBlocker

        _ = unique_id
        if not enabled:
            return (ExecutionBlocker(None),)

        return (signal_in,)
