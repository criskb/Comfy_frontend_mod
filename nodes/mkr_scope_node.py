from ._types import WILDCARD


class MKRScopeNode:
    CATEGORY = "MKRShift"
    RETURN_TYPES = ()
    FUNCTION = "run"
    SEARCH_ALIASES = ("MKR Scope", "Signal Scope", "Monitor Scope")

    @classmethod
    def INPUT_TYPES(cls):
        return {
            "required": {},
            "optional": {
                "signal_in": (WILDCARD,),
            },
            "hidden": {
                "unique_id": "UNIQUE_ID",
            },
        }

    def run(self, signal_in=None, unique_id=None):
        _ = (signal_in, unique_id)
        return ()
