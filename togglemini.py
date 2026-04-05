class MKRShiftToggleMini:
    @classmethod
    def INPUT_TYPES(cls):
        return {
            "required": {
                "enabled": ("BOOLEAN", {"default": False}),
            },
            "optional": {
                "trigger_in": ("BOOLEAN",),
            },
            "hidden": {
                "unique_id": "UNIQUE_ID",
            },
        }

    RETURN_TYPES = ("BOOLEAN",)
    RETURN_NAMES = ("enabled_out",)
    FUNCTION = "execute"
    CATEGORY = "MKRShift"

    def execute(self, enabled, trigger_in=None, unique_id=None):
        # Keep logic simple for the first renderer test.
        # If trigger_in is connected, the node still exposes a real top input.
        return (bool(enabled),)